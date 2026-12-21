const assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm');
const base=fs.existsSync(__dirname+'/../dist/jp-account.js')?'../dist':'..';
const G=require(base+'/prime-logic.js'),Core=require(base+'/jp-account-core.js');
const src=fs.readFileSync(require.resolve(base+'/jp-account.js'),'utf8');
(async()=>{
 const guest=G.defaults();guest.cabinet={label:'Guest drawer'};
 const rows=new Map(),storage=new Map([['jp-google-session-v1','mock-session']]);
 let auth=true, updateCount=0, confirm=true, offline=false, clockFlushes=0, clockSpans=null;
 const checkpoints=new Map();let nextTimer=0;
 const listeners={},docEvents={},elements={},events=[];
 for(const id of ['accountView','jp-account-status','navAccount','navDesk','saveMessage']) elements['#'+id]={textContent:'',innerHTML:'',click(){}};
 const id='test-owner-id';
 const nav=elements['#navAccount'],attributes=new Map();
 nav.dataset={}; nav.setAttribute=(k,v)=>attributes.set(k,v);
 const initials={hidden:true,textContent:''},badgeStatus={hidden:true},person={toggleAttribute(k,v){this.hidden=v;}};
 const avatar={children:[],append(el){this.children.push(el);el.remove=()=>{this.children=this.children.filter(x=>x!==el);};},querySelector(){return this.children[0]??null;}};
 for(const [suffix,node] of [['avatar',avatar],['initials',initials],['badge-status',badgeStatus],['person',person]])elements['#navAccount .jp-account-'+suffix]=node;
 const profile={id,app_metadata:{provider:'google'},user_metadata:{full_name:'Synthetic Clerk',picture:'https://lh3.googleusercontent.com/a/synthetic-avatar'}};
 function chain(action,p){
   const filters={};
   return {
     eq(k,v){filters[k]=v;return this;},
     select(){return this;},
     async single(){
      assert(auth);assert.equal(action,'insert');assert(!('user_id' in p));
      if(rows.has(id))return {error:{code:'23505'}};
      const data={version:1,payload:p.payload};rows.set(id,data);return {data};
     },
     async maybeSingle(){
      assert(auth);assert.equal(filters.user_id,id);
      const old=rows.get(id);
      if(action==='select')return {data:old??null};
      if(offline) return {error:{message:'Offline'}};
      if(old?.version!==filters.version)return {data:null};
      assert.equal(p.version,old.version+1);updateCount++;
      rows.set(id,p);return {data:p};
     },
   };
 }
 const client={auth:{onAuthStateChange(){},async getUser(){return {data:{user:auth?profile:null}}},async signOut(){auth=false;return {}},async signInWithOAuth(){return {}}},from(name){assert.equal(name,'jourpapers_cloud_saves');return {select:()=>chain('select'),update:p=>chain('update',p),insert:p=>chain('insert',p)}}};
 const window={confirm:()=>confirm,JPAccountCore:Core,JP_ACCOUNT_CONFIG:{url:'https://test-project.supabase.co',publishableKey:'sb_publishable_fake'},supabase:{createClient:()=>client},JPrime:G,
  JPPlayClock:{guestIntervals:()=>[[200,400]],flush(){clockFlushes++;if(clockSpans){window.JPAccount.changeTime(clockSpans);clockSpans=null;}}},addEventListener(n,f){listeners[n]=f},dispatchEvent(e){events.push(e);}};
 const document={querySelector:s=>elements[s]??null,querySelectorAll:()=>[],addEventListener(n,f){docEvents[n]=f},createElement(){return {events:{},addEventListener(key,fn){this.events[key]=fn;}}},head:{append(s){s.onload();}}};
 vm.runInNewContext(src,{window,document,sessionStorage:{getItem:k=>storage.get(k)},location:{href:'https://example.test/',search:''},URL,URLSearchParams,Blob,setTimeout:()=>111,clearTimeout(){},setInterval(f,ms){assert.equal(ms,60_000);const id=++nextTimer;checkpoints.set(id,f);return id;},clearInterval:id=>checkpoints.delete(id),queueMicrotask,CustomEvent:class{constructor(type,opt){this.type=type;this.detail=opt.detail}},confirm:()=>confirm});
 const idle=()=>new Promise(resolve=>setImmediate(resolve));
 function click(k){docEvents.click({target:{closest:()=>({dataset:{accountAction:k}})}});return idle();}
 window.JPAccount.bridge(()=>guest);
 docEvents.DOMContentLoaded();await idle();
 assert.match(elements['#accountView'].innerHTML,/Start a fresh cloud save/);
 assert.equal(nav.dataset.accountState,'signed-in');
 assert.equal(attributes.get('aria-label'),'Account, signed in');
 assert.equal(initials.textContent,'SC');
 assert.equal(initials.hidden,false);
 const photo=avatar.querySelector();
 assert.equal(photo.hidden,true);
 assert.equal(photo.src,profile.user_metadata.picture);
 assert.equal(photo.referrerPolicy,'no-referrer');
 photo.events.load();
 assert.equal(photo.hidden,false);
 photo.events.error();assert.equal(avatar.querySelector(),null);assert.equal(initials.hidden,false);
 assert.equal(badgeStatus.hidden,true);
 assert.equal(rows.size,0,'Google login alone must not upload startup data');
 assert.equal(checkpoints.size,0,'No periodic checkpoint outside cloud mode');
 confirm=false;await click('import');assert.equal(rows.size,0);
 confirm=true;await click('import');assert(window.JPAccount.isCloudMode(),elements["#jp-account-status"].textContent);
 assert.equal(nav.dataset.accountState,'cloud');
 assert.equal(badgeStatus.hidden,false);
 assert.equal(rows.get(id).payload.game.cabinet.label,'Guest drawer');
 assert.deepEqual(rows.get(id).payload.intervals,[[200,400]]);
 assert.equal(guest.cabinet.label,'Guest drawer');
 assert.equal(checkpoints.size,1,'Cloud mode starts exactly one minute timer');
 const tick=()=>{for(const f of checkpoints.values())f();return idle();};
 await tick();assert.equal(updateCount,0,'Unchanged cloud desk should not write');
 assert.equal(clockFlushes,1,'A checkpoint first collects playtime');
 window.JPAccount.changeGame({...guest,cabinet:{label:'Cloud drawer'}});
 window.JPAccount.changeTime([[300,700]]);
 await click('save');
 assert.equal(updateCount,1);
 assert.equal(rows.get(id).payload.game.cabinet.label,'Cloud drawer');
 assert.deepEqual(rows.get(id).payload.intervals,[[200,700]]);
 offline=true;
 window.JPAccount.changeGame({...guest,cabinet:{label:'Saved by checkpoint'}});
 clockSpans=[[650,950]];
 await tick();
 assert.equal(updateCount,1,'A failed write leaves progress pending');
 assert.match(elements['#jp-account-status'].textContent,/retry automatically/);
 offline=false;
 await tick();
 assert.equal(updateCount,2,'Next minute retries without further input');
 assert.equal(rows.get(id).payload.game.cabinet.label,'Saved by checkpoint');
 assert.deepEqual(rows.get(id).payload.intervals,[[200,950]]);
 window.JPAccount.changeGame({...guest,cabinet:{label:'Saved on hide'}});
 document.visibilityState='hidden';docEvents.visibilitychange();await idle();
 assert.equal(updateCount,3,'Switching away can checkpoint pending changes');
 assert.equal(rows.get(id).payload.game.cabinet.label,'Saved on hide');
 const original=rows.get(id);
 rows.set(id,{...original,version:original.version+1});
 window.JPAccount.changeGame({...guest,cabinet:{label:'Unsynced drawer'}});
 await click('save');
 assert.equal(updateCount,3);
 assert.match(elements['#jp-account-status'].textContent,/Another tab or device saved first/);
 const flushesAtConflict=clockFlushes;
 await tick();
 assert.equal(clockFlushes,flushesAtConflict,'A conflict blocks further checkpoint attempts');
 await click('load');
 assert.equal(events.at(-1).detail.game.cabinet.label,'Saved on hide');
 assert.equal(checkpoints.size,1,'Reloading a cloud save does not duplicate its timer');
 await click('leave');assert(!window.JPAccount.isCloudMode());assert.equal(guest.cabinet.label,'Guest drawer');
 assert.equal(checkpoints.size,0,'Leaving cloud mode stops the timer');
 assert.equal(nav.dataset.accountState,'signed-in');assert.equal(badgeStatus.hidden,true);
 await click('signout');assert.equal(nav.dataset.accountState,'guest');assert.equal(initials.textContent,'');assert.equal(person.hidden,false);assert.equal(avatar.querySelector(),null);
 console.log('Mock-provider login stays separate from guest, explicit import, CAS conflict, cloud intervals, and leave all passed.');
})().catch(err=>{process.exitCode=1;console.error(err)});
