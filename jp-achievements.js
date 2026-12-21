/* A private stamp book. All progress comes from local or explicitly cloud-saved desk records. */
(function(root,factory){
 const api=factory();
 if(typeof module==='object'&&module.exports)module.exports=api;else root.JPAchievements=api;
})(globalThis,function(){
 'use strict';
 const groups={
  dispatch:['Dispatch','rose','M3 9h6l2 3h10v7H3zM5 9V5h13v7m-10 3h7'],
  audit:['Audit','lilac','M5 4h11v10H5zM8 8l2 2 3-3m3 8 4 5m-4-10a3 3 0 1 1-3 3 3 3 0 0 1 3-3z'],
  specialty:['Specialist desks','mint','M12 3v18m-9-9h18M6 6l12 12M18 6 6 18m6-10v8'],
  desk:['Desk rituals','peach','M5 11h14v8H5zM4 8h16l-1 3H5zM9 14h6m-3-7V4m3 1 2-1M9 5 7 4']
 };
 const catalog=[
  ['first-file','dispatch','First Stamp','Send your first accepted dispatch.','sent',1],
  ['first-tray','dispatch','A Tidy Tray','Send 5 accepted dispatches.','sent',5],
  ['paper-trail','dispatch','Paper Trail','Send 15 accepted dispatches.','sent',15],
  ['pink-post','dispatch','Petalbrook Post','Send 30 accepted dispatches.','sent',30],
  ['receipt-roll','dispatch','The Long Receipt','Send 60 accepted dispatches.','sent',60],
  ['century','dispatch','A Hundred Little Folders','Send 100 accepted dispatches.','sent',100],
  ['rounds','dispatch','Office Rounds','Send an accepted dispatch to each of the 4 departments.','departments',4],
  ['clean-first','audit','Smooth as Paper','Release an accepted packet with no error marks.','clean',1],
  ['clean-five','audit','Five Clean Copies','Release 5 accepted packets with no error marks.','clean',5],
  ['little-clue','audit','The Little Discrepancy','Send an accepted dispatch with at least one correct error mark.','marks',1],
  ['rose-ink','audit','Rose Ink Reader','Log 25 correct marks across accepted dispatches.','marks',25],
  ['margin-notes','audit','Master of the Margins','Log 100 correct marks across accepted dispatches.','marks',100],
  ['second-draft','audit','Second Draft','Send an accepted revised packet.','revisions',1],
  ['second-look','audit','The Second Look','Send an accepted dispatch after fixing a supervisor review.','recovered',1],
  ['linked','specialty','Two Folders, One Thread','Send an accepted Linked Dossier.','linked',1],
  ['circular','specialty','Effective as of Today','Send an accepted Office Circular dossier.','circulars',1],
  ['opinion','specialty','A Considered Opinion','File an accepted in-game diagnostic opinion.','opinions',1],
  ['room-for-doubt','specialty','Room for Doubt','File an accepted fictional opinion that defers the diagnosis.','deferrals',1],
  ['all-specialties','specialty','Specialist Sampler','Send a Linked Dossier, an Office Circular and a fictional diagnostic opinion.','specialties',3],
  ['retrieval','specialty','Found in the Stacks','Return the exact requested version in Archive Requests.','retrieval',1],
  ['redaction','specialty','Behind the Blush','Issue a safe simulated copy from Redaction Desk.','redaction',1],
  ['filed','desk','Everything in Its Place','File an original in the Cabinet.','filed',1],
  ['filed-ten','desk','Cabinet Keeper','File 10 originals in the Cabinet.','filed',10],
  ['all-drawers','desk','All Four Drawers','File an original in each of the Cabinet’s 4 departments.','drawers',4],
  ['logbook','desk','Closing Entry','Lodge a completed Closing Logbook.','logs',1],
  ['logbook-five','desk','Pages After Hours','Lodge 5 completed Closing Logbooks.','logs',5],
  ['supply','desk','A Fresh Supply','Buy a shop item with fictional desk tokens.','supplies',1],
  ['shelf','desk','Five Desk Treats','Buy 5 distinct shop items with fictional desk tokens.','supplies',5],
  ['reset','desk','Fresh Desk Feeling','Finish all 4 stations of a Desk Reset in one run.','resets',1],
  ['reset-five','desk','A Little Ritual','Finish 5 full Desk Resets.','resets',5]
 ].map(([id,group,title,hint,metric,target])=>({id,group,title,hint,metric,target}));
 const departments=new Set(['parks','post','library','market']);
 const opinions=new Set(['rose','silver','loop','none','defer','dsm-panic','dsm-social','dsm-phobia','dsm-none','dsm-adhd','dsm-autism','dsm-reading','dsm-math','dsm-depression','dsm-did','dsm-schizophrenia']);
 const idOk=n=>Number.isSafeInteger(n)&&n>0;
 const num=x=>Number.isSafeInteger(x)&&x>=0?x:0;
 const object=x=>x&&typeof x==='object'&&!Array.isArray(x)?x:{};
 const array=x=>Array.isArray(x)?x:[];
 const esc=s=>String(s??'').replace(/[<>&"']/g,k=>({'<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;',"'":'&#39;'}[k]));
 const stamp=x=>Number.isFinite(x)&&x>=0&&x<=8640000000000000;
 const cache=new WeakMap();
 function receipts(history){
  const prior=cache.get(history);
  if(prior?.length===history.length&&prior.last===history.at(-1))return prior.stats;
  const stats={sent:0,departments:0,clean:0,marks:0,revisions:0,recovered:0,linked:0,circulars:0,opinions:0,deferrals:0,specialties:0,records:new Map()};
  const seen=new Set();
  for(const r of history){
   if(!idOk(r?.n)||stats.records.has(r.n)||!departments.has(r.category)||!/^PB-R\d+$/.test(r.receipt??''))continue;
   stats.records.set(r.n,r);seen.add(r.category);stats.sent++;
   const marks=Object.keys(object(r.pins)).length;
   if(r.memo?.outcome==='release'&&!marks)stats.clean++;
   stats.marks+=marks;
   if(/-R[23]$/.test(r.id??''))stats.revisions++;
   if(r.debriefReview)stats.recovered++;
   if(r.profile==='linked'||Object.hasOwn(r.memo??{},'linked'))stats.linked++;
   if(r.profile==='circulars'||(!r.diagnostic&&Boolean(r.memo?.policy)))stats.circulars++;
   if(r.diagnostic&&opinions.has(r.memo?.dxRuling)){
    stats.opinions++;if(r.memo.dxRuling==='defer')stats.deferrals++;
   }
  }
  stats.departments=seen.size;
  stats.specialties=[stats.linked,stats.circulars,stats.opinions].filter(Boolean).length;
  cache.set(history,{length:history.length,last:history.at(-1),stats});
  return stats;
 }
 function state(g){
  const saved=object(g?.achievementBook), earned=object(saved.earned);
  return {version:1,earned:Object.fromEntries(catalog.filter(x=>Object.hasOwn(earned,x.id)&&stamp(earned[x.id])).map(x=>[x.id,earned[x.id]])),
   resets:num(saved.resets),muted:saved.muted===true};
 }
 function metrics(g){
  const {records,...stats}=receipts(array(g?.history));
  const filed=new Set(array(g?.physicalFiling?.filed).filter(n=>records.has(n)));
  const unique=(values,get)=>new Set(array(values).map(get).filter(idOk)).size;
  return {...stats,filed:filed.size,drawers:new Set([...filed].map(n=>records.get(n).category)).size,
   logs:Object.entries(object(g?.closingLogbook)).filter(([n,v])=>records.has(Number(n))&&stamp(v?.completedAt)&&v.completedAt>0).length,
   retrieval:unique(g?.archiveRequests?.ledger,r=>r?.seq),redaction:unique(g?.redactionDesk?.history,r=>r?.n),
   supplies:Object.values(object(g?.shopPurchases)).filter(x=>idOk(x)&&x<=100).length,resets:num(g?.achievementBook?.resets)};
 }
 function snapshot(g,metric=metrics(g)){
  const {earned,muted}=state(g);
  return {muted,rows:catalog.map(x=>({...x,progress:Math.min(x.target,metric[x.metric]??0),earned:Object.hasOwn(earned,x.id),date:earned[x.id]}))};
 }
 function sync(g,now=Date.now(),silent=false){
  const initial=g.achievementBook?.version!==1,book=state(g),metric=metrics(g),fresh=[];
  for(const entry of catalog){
   if(!Object.hasOwn(book.earned,entry.id)&&metric[entry.metric]>=entry.target){
    book.earned[entry.id]=initial||silent||!stamp(now)?0:now;fresh.push(entry);
   }
  }
  if(initial||fresh.length)g.achievementBook=book;
  return initial||silent||book.muted?[]:fresh;
 }
 function resetCompleted(g){
  const book=state(g);if(book.resets<Number.MAX_SAFE_INTEGER)book.resets++;
  g.achievementBook=book;
 }
 function mute(g,muted){g.achievementBook={...state(g),muted:muted===true};}
 const filters=['all','earned','in-progress',...Object.keys(groups)];
 function shown(rows,filter){
  if(filter==='earned')return rows.filter(r=>r.earned);
  if(filter==='in-progress')return rows.filter(r=>!r.earned);
  return groups[filter]?.[0]?rows.filter(r=>r.group===filter):rows;
 }
 const mark=(group)=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+groups[group][2]+'"/></svg>';
 function render(g,filter='all'){
  const {rows,muted}=snapshot(g);const earned=rows.filter(r=>r.earned).length;
  const visible=shown(rows,filter);
  const fmt=new Intl.DateTimeFormat(undefined,{dateStyle:'medium'});
  return '<div class="jp-ach-book panel"><header class="jp-ach-cover"><div><p class="eyebrow">PETALBROOK · PERSONAL STAMP BOOK</p><h2 id="achievementTitle">Achievements</h2><p>Little milestones for the work you already do. Stamps never expire, and nothing here is required to play.</p></div><div class="jp-ach-summary"><strong>'+earned+' <span>/ '+rows.length+'</span></strong><label for="jp-ach-total">Stamps earned</label><progress id="jp-ach-total" max="'+rows.length+'" value="'+earned+'"></progress></div></header>'+
   '<div class="jp-ach-controls"><label for="jp-ach-filter">Show stamps</label><select id="jp-ach-filter">'+[['all','All stamps'],['earned','Earned'],['in-progress','Not yet earned'],...Object.entries(groups).map(([id,v])=>[id,v[0]])].map(([id,label])=>'<option value="'+id+'" '+(id===filter?'selected':'')+'>'+label+'</option>').join('')+'</select><label class="jp-ach-notice-pref"><input id="jp-ach-notice" type="checkbox" '+(!muted?'checked':'')+'> Show quiet unlock notices</label></div>'+
   (visible.length?'<ul class="jp-ach-list">'+visible.map(r=>'<li class="jp-ach-card jp-ach-'+groups[r.group][1]+(r.earned?' is-earned':'')+'"><div class="jp-ach-seal">'+mark(r.group)+'</div><div><p class="jp-ach-group">'+groups[r.group][0]+'</p><h3>'+esc(r.title)+'</h3><p>'+esc(r.hint)+'</p><div class="jp-ach-meta"><span>'+(r.earned?'Earned':'Not yet earned')+'</span>'+(r.earned?'<span>'+(r.date?esc(fmt.format(r.date)):'From existing progress')+'</span>':'<label for="jp-ach-'+r.id+'">'+r.progress+' / '+r.target+'<span class="sr"> '+esc(r.title)+' progress</span></label>')+'</div>'+
    (r.earned?'':'<progress id="jp-ach-'+r.id+'" max="'+r.target+'" value="'+r.progress+'"></progress>')+'</div></li>').join('')+'</ul>':'<p class="jp-ach-empty">'+(filter==='earned'?'No stamps yet. Your first accepted dispatch earns First Stamp.':'You’ve earned every stamp in this view.')+'</p>')+
   '<p class="jp-ach-note">Your stamp book uses the same optional browser or cloud save as your desk. This book follows the Psychology Office, not the separate Original Desk.</p></div>';
 }
 function notices(doc){
  const box=doc.querySelector('#jp-ach-toast');let pending=[],timer,context;
  const clear=()=>{clearTimeout(timer);pending=[];box.textContent='';box.classList.remove('is-visible');};
  function show(){
   if(!pending.length||doc.querySelector('dialog[open]'))return;
   clearTimeout(timer);
   const awards=pending;pending=[];
   const line='Stamp earned: '+awards[0].title+(awards.length>1?' + '+(awards.length-1)+' more':'');
   box.textContent=line;
   box.classList.add('is-visible');
   timer=setTimeout(()=>{box.classList.remove('is-visible');box.textContent='';},5200);
  }
  doc.addEventListener('close',()=>setTimeout(show,0),true);
  return {add(game,awards){if(context!==game){clear();context=game;}if(!awards.length)return;pending.push(...awards);setTimeout(show,0);},clear};
 }
 return {catalog,filters,metrics,state,snapshot,sync,resetCompleted,mute,shown,render,notices};
});
