(() => {
  'use strict';
  const core=window.JPAccountCore, cfg=window.JP_ACCOUNT_CONFIG;
  const on=core.configured(cfg), table='jourpapers_cloud_saves', tokenKey='jp-google-session-v1';
  const CHECKPOINT_MS=60_000;
  const $=s=>document.querySelector(s);
  let client, sdk, user=null, row=null, mode=false, version=0, game=null, clock=[], dirty=false, busy=false;
  let ready=false, conflict=false, generation=0, saving=null, queued=null, checkpointTimer=null, readGuest=null, notice='';
  let levelOverride=false, identityEpoch=0;
  const isLevelAdmin=()=>!!user&&levelOverride;
  function setLevelOverride(v){
    const value=v===true;
    if(levelOverride===value)return;
    levelOverride=value;
    window.dispatchEvent(new CustomEvent('jp-level-access',{detail:{active:isLevelAdmin()}}));
  }
  function clearIdentity(){
    identityEpoch++;
    user=null;setLevelOverride(false);
  }

  function bridge(read){readGuest=read}
  function emit(){
    window.dispatchEvent(new CustomEvent('jp-account-mode',{detail:{
      active:mode, game:mode?JSON.parse(JSON.stringify(game)):null, intervals:mode?core.mergeClock(clock):[]
    }}));
  }
  function status(msg){notice=msg;const l=$('#jp-account-status');if(l)l.textContent=msg;const f=$('#saveMessage');if(f&&mode)f.textContent=msg;}
  const canPlay=()=>mode&&!conflict;

  function cloudCheckpoint(){
    if(!canPlay()||!user)return;
    window.JPPlayClock?.flush?.();
    // flush() skips unchanged saves and shares a single in-flight write.
    return flush();
  }
  let displayedPhoto='';
  function header(){
    const button=$('#navAccount');
    const avatar=$('#navAccount .jp-account-avatar');
    if(!button||!avatar)return;
    const badge=core.profileBadge(user);
    button.dataset.accountState=mode?'cloud':user?'signed-in':'guest';
    button.setAttribute('aria-label',(mode?'Account, cloud save active':user?'Account, signed in':'Account')+(isLevelAdmin()?', level administrator':''));
    const flag=$('#navAccount .jp-account-badge-status');
    flag.hidden=!mode&&!isLevelAdmin();
    flag.textContent=isLevelAdmin()?'Admin':'Cloud on';
    const initials=$('#navAccount .jp-account-initials');
    initials.textContent=badge.initials;
    initials.hidden=!badge.initials;
    $('#navAccount .jp-account-person').toggleAttribute('hidden',!!badge.initials);
    if(badge.photo===displayedPhoto)return;
    displayedPhoto=badge.photo;
    avatar.querySelector('img')?.remove();
    if(!badge.photo)return;
    const img=document.createElement('img');
    img.alt='';img.width=28;img.height=28;img.referrerPolicy='no-referrer';img.decoding='async';img.hidden=true;
    img.addEventListener('load',()=>{img.hidden=false;},{once:true});
    img.addEventListener('error',()=>img.remove(),{once:true});
    avatar.append(img);
    img.src=badge.photo;
  }

  function render(){
    const root=$('#accountView');if(!root)return;
    const actions=!on?
      '<p class="jp-account-note">Google sign-in is not connected on this version yet. You can still use the guest desk.</p>':
      !user?
      '<button class="primary" data-account-action="signin">Continue with Google</button><button class="secondary" data-account-action="guest">Keep playing as guest</button>':
      mode?
      (conflict?'<button class="secondary" data-account-action="backup">Download this session as a backup</button><button class="primary" data-account-action="load">Reload saved cloud version…</button>':'<button class="primary" data-account-action="save">Save to cloud now</button><button class="secondary" data-account-action="leave">Return to guest desk</button>')+
      '<button class="text-btn" data-account-action="signout">Sign out</button>':
      !ready?'<button class="secondary" data-account-action="check">Check for a cloud save</button>':
      row?'<button class="primary" data-account-action="resume">Resume cloud save</button><button class="secondary" data-account-action="guest">Stay at guest desk</button><button class="text-btn" data-account-action="signout">Sign out</button>':
      '<button class="primary" data-account-action="start">Start a fresh cloud save</button><button class="secondary" data-account-action="import">Import my guest progress…</button><button class="text-btn" data-account-action="signout">Sign out</button>';
    root.innerHTML='<section class="panel jp-account-panel"><div class="rail-head"><div class="eyebrow">OPTIONAL DESK ACCOUNT</div><h2>Cloud saves</h2></div><div class="jp-account-body"><span class="pill">'+(mode?'Cloud desk active':user?'Signed in with Google':'Guest desk active')+'</span>'+(isLevelAdmin()?'<p class="jp-account-level-note"><strong>Admin · all '+(window.JPLevels?.max??20)+' career levels unlocked</strong><br>Only level access is overridden. Your earned XP and achievements are not changed.<br><button type="button" class="text-btn" id="accountOpenLevels">Open career levels</button></p>':'')+'<p>Keep playing as a guest or use Google to save your desk privately across devices. Signing in doesn’t upload a guest save.</p><p class="quiet">If you start or import a cloud save, JourPapers stores your cases, notes, settings, and playtime in your account. Drawn signatures and clerk names stay out of cloud saves. Use fictional details in case notes.</p>'+(mode?'<p class="quiet">'+(conflict?'Cloud autosave is paused until you resolve the save conflict.':'Cloud autosave is on. Changes save as you play, with a backup check about once a minute while the game is open.')+'</p>':'')+'<div class="stage-actions jp-account-actions">'+actions+'</div><p id="jp-account-status" role="status" class="quiet"></p><p class="quiet">Signing in uses a session saved in this tab, separate from the Browser saving option. The Original desk stays guest-only.</p></div></section>';
    status(notice);
    syncButtons();
  }
  function syncButtons(){for(const b of document.querySelectorAll('#accountView [data-account-action]')) if(b.dataset.accountAction!=='guest')b.disabled=busy;}
  function whenBusy(v){busy=v;syncButtons();}
  function startButton(){header();render();}
  const sdkUrl='https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.121.0/dist/umd/supabase.js';
  async function getClient(){
    if(!on)throw new Error('not configured');
    if(client)return client;
    if(!sdk)sdk=new Promise((resolve,reject)=>{
      const s=document.createElement('script');s.src=sdkUrl;s.integrity='sha384-8iyj9fdzaHyaEbnrpV+/XO7DfQDpyCLUCXjvf8ZUSCdo2V6Tl2aFEkgp+PKsaN+p';s.crossOrigin='anonymous';
      s.onload=()=>window.supabase?.createClient?resolve(window.supabase):reject(new Error('SDK unavailable'));
      s.onerror=()=>{s.remove();reject(new Error('SDK unavailable'));};
      document.head.append(s);
    }).catch(e=>{sdk=null;throw e;});
    const lib=await sdk;
    if(client)return client;
    sessionStorage.getItem(tokenKey);
    client=lib.createClient(cfg.url,cfg.publishableKey,{auth:{flowType:'pkce',storage:sessionStorage,storageKey:tokenKey,persistSession:true,autoRefreshToken:true,detectSessionInUrl:true}});
    client.auth.onAuthStateChange((event)=>{
      if(event==='SIGNED_OUT')queueMicrotask(()=>{
        clearIdentity();
        if(mode)leaveLocal();
        ready=false;row=null;status('Signed out. Your guest save is separate.');startButton();
      });
    });
    return client;
  }
  async function signin(){
    const x=await getClient(), redirect=new URL(location.href);
    redirect.search='';redirect.hash='';
    const {error}=await x.auth.signInWithOAuth({provider:'google',options:{redirectTo:redirect.href}});
    if(error)throw error;
  }
  async function readCloud(){
    const epoch=++identityEpoch;
    const x=await getClient(), u=await x.auth.getUser();
    if(epoch!==identityEpoch)return null;
    if(u.error||!u.data.user){ready=false;clearIdentity();header();status('Sign in with Google to check your cloud save.');return null;}
    const verified=u.data.user;
    if(user?.id!==verified.id||user?.email!==verified.email||user?.email_confirmed_at!==verified.email_confirmed_at)setLevelOverride(false);
    user=verified;
    const admin=await core.levelAdmin(verified);
    if(epoch!==identityEpoch||user!==verified)return null;
    setLevelOverride(admin);header();
    const {data,error}=await x.from(table).select('version,payload').eq('user_id',user.id).maybeSingle();
    if(epoch!==identityEpoch||user!==verified)return null;
    if(error)throw error;
    if(data&&!core.bundle(data.payload))throw new Error('Unknown save format');
    row=data;ready=true;return row;
  }
  function schedule(){
    if(!canPlay()||queued)return;
    queued=setTimeout(()=>{queued=null;void flush();},1800);
  }
  function changeGame(next){if(!mode)return;try{game=JSON.parse(JSON.stringify(next));dirty=true;schedule();}catch{status('This progress could not be prepared for cloud saving.');}}
  function changeTime(next){if(!mode)return;const m=core.mergeClock(clock,next);if(JSON.stringify(m)!==JSON.stringify(clock)){clock=m;dirty=true;schedule();}}
  function initCloud(data, v){
    game=data.game;clock=data.intervals;version=v;mode=true;dirty=false;conflict=false;generation++;
    if(checkpointTimer===null)checkpointTimer=setInterval(()=>void cloudCheckpoint(),CHECKPOINT_MS);
    status('Cloud save ready.');emit();startButton();
  }
  function leaveLocal(){
    if(queued!==null)clearTimeout(queued);queued=null;
    if(checkpointTimer!==null)clearInterval(checkpointTimer);checkpointTimer=null;
    mode=false;conflict=false;dirty=false;game=null;clock=[];generation++;emit();
  }
  async function initializeEmpty(importing){
    const x=await getClient();const previous=await readCloud();
    if(previous){status('A cloud save already exists. Resume it instead of replacing it.');return;}
    if(!user)return;
    let source=importing?readGuest?.():(window.JPCaseNames?.start(window.JPShift?.fresh(window.JPrime.defaults())??window.JPrime.defaults(),true)??(window.JPShift?.fresh(window.JPrime.defaults())??window.JPrime.defaults()));
    if(!importing&&window.JPPsychology)source=window.JPPsychology.start(source,true);
    const clockSource=importing?window.JPPlayClock?.guestIntervals?.()??[]:[];
    const payload=core.readySnapshot(source,clockSource);
    const {data,error}=await x.from(table).insert({payload}).select('version,payload').single();
    if(error){
      if(error.code==='23505'){await readCloud();status('A cloud save was created on another device. Resume that copy.');return;}
      throw error;
    }
    row=data;initCloud(core.bundle(data.payload),data.version);
  }
  async function flush(){
    if(saving)return saving;
    if(!mode||!user||conflict)return !conflict;
    if(!dirty)return true;
    const at=generation;
    saving=(async()=>{
      try{
        const x=await getClient();
        if(at!==generation||!mode||!user)return false;
        const payload=core.readySnapshot(game,clock), expected=version, owner=user.id;
        dirty=false;
        const {data,error}=await x.from(table).update({version:expected+1,payload}).eq('user_id',owner).eq('version',expected).select('version,payload').maybeSingle();
        if(at!==generation)return false;
        if(error)throw error;
        if(!data){
          dirty=true;conflict=true;
          status('Another tab or device saved first. Your work here has not been overwritten. Open Account to choose what to do.');startButton();return false;
        }
        version=data.version;row=data;
        status('Cloud save up to date.');if(dirty)schedule();return true;
      }catch(e){
        if(at===generation){dirty=true;status(e.message==='This desk is too large to save to the cloud.'?e.message:'Cloud save couldn’t connect. Keep this tab open; it will retry automatically. You can also choose Save to cloud now.');}
        return false;
      }
    })();
    try{return await saving;}finally{saving=null;}
  }
  async function syncBeforeLeaving(){
    if(!mode)return true;
    window.JPPlayClock?.flush?.();
    if(!await flush())return false;
    return !dirty||await flush()&&!dirty;
  }
  async function act(key){
    if(key==='guest'){$('#navDesk')?.click();return;}
    if(busy||!on)return;
    whenBusy(true);
    try{
      if(key==='signin')await signin();
      if(key==='check'){await readCloud();if(user)status(row?'Cloud save found.':'No cloud save yet.');}
      if(key==='resume'){const next=await readCloud();if(next)initCloud(core.bundle(next.payload),next.version);}
      if(key==='start')await initializeEmpty(false);
      if(key==='import'&&window.confirm('Copy your guest cases, reports, annotations, stationery, and playtime into this cloud account? Your browser save stays separate. Drawn signatures and clerk names are excluded.'))await initializeEmpty(true);
      if(key==='save')await cloudCheckpoint();
      if(key==='leave'&&await syncBeforeLeaving()){leaveLocal();status('Guest desk restored.');}
      if(key==='signout'&&await syncBeforeLeaving()){
        const x=await getClient(),result=await x.auth.signOut({scope:'local'});
        if(result.error)throw result.error;
        if(mode)leaveLocal();
        clearIdentity();row=null;ready=false;status('Signed out. Your guest save is separate.');
      }
      if(key==='load'&&window.confirm('Replace this tab’s unsynced session with the last cloud save? Download a backup first if you need to keep these changes.')){
        const next=await readCloud();
        if(next)initCloud(core.bundle(next.payload),next.version);
      }
      if(key==='backup'&&mode){
        const blob=new Blob([JSON.stringify(core.readySnapshot(game,clock),null,2)],{type:'application/json'});
        const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='JourPapers-unsynced-backup.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);
      }
    }catch{status('Could not complete the account step. Your guest save was not changed.');}
    finally{whenBusy(false);startButton();}
  }
  document.addEventListener('click',e=>{const b=e.target.closest('button[data-account-action]');if(b)void act(b.dataset.accountAction);});
  window.addEventListener('online',()=>{if(canPlay()&&dirty)schedule();});
  document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden')void cloudCheckpoint();});
  window.addEventListener('beforeunload',e=>{if(mode&&(dirty||saving)){e.preventDefault();e.returnValue='';}});
  window.JPAccount={isCloudMode:()=>mode,isLevelAdmin,bridge,render,changeGame,changeTime,mayEdit:()=>!conflict};
  async function boot(){
    if(!on)return;
    let pending=false;try{pending=!!sessionStorage.getItem(tokenKey)||!!sessionStorage.getItem(tokenKey+'-code-verifier')||new URLSearchParams(location.search).has('code');}catch{}
    if(!pending)return;
    try{await readCloud();if(user){status(row?'Signed in. Your cloud save is ready to resume.':'Signed in. Choose whether to start a cloud save.');$('#navAccount')?.click();}startButton();}
    catch{status('Google sign-in could not be confirmed. Your guest desk is unchanged.');startButton();}
  }
  document.addEventListener('DOMContentLoaded',()=>void boot(),{once:true});
})();
