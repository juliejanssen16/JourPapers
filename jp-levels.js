/* Career access is derived from completed desk records. No achievement, currency,
   or account permissions are written by this module. */
(function(root,factory){const api=factory();if(typeof module==='object')module.exports=api;else root.JPLevels=api;})(globalThis,function(){
 'use strict';
 const levels=[
  [1,0,'Office Trainee','Orientation jacket','quiet','Start at the quiet desk with a smaller original packet.'],
  [2,30,'Reception Apprentice','Morning intake','quiet','Sort incoming paperwork, double-check the register and file a written review.'],
  [3,70,'Intake Clerk','Mixed intake review','surprise','Work through a varied case from the clinic’s ordinary incoming tray.'],
  [4,120,'Document Clerk','Extended audit','deep','Review a longer packet, including its operations and records controls.'],
  [5,180,'Registry Assistant','Registry rotation','surprise','Reconcile an unpredictable intake with the active clinic references.'],
  [6,250,'Audit Clerk','Full clearance review','deep','Check an expanded file, write the memo and prepare the final handoff.'],
  [7,330,'Records Reconciler','Cross-folder amendment','linked','Read two supporting folders and trace the signed amendment.'],
  [8,420,'Policy Clerk','Effective-date review','circulars','Choose the signed circular in force and calculate the correct review date.'],
  [9,520,'Senior Reviewer','Detailed quality audit','deep','Review a longer audit packet and classify each supported discrepancy.'],
  [10,630,'Assessment Records Trainee','Anxiety clinic study file','diagnostic','Read the fictional assessment record and complete the opinion and paperwork.','anxiety'],
  [11,750,'Cross-Folder Specialist','Linked records handoff','linked','Reconcile a linked file and preserve the original document trail.'],
  [12,880,'Policy Liaison','Circulars reconciliation','circulars','Investigate the governing dated instructions and compile the signed report.'],
  [13,1020,'Development Records Specialist','Attention and development study file','diagnostic','Review an invented developmental assessment case and its administrative evidence.','development'],
  [14,1170,'Learning Records Specialist','Reading and mathematics study file','diagnostic','Read an invented learning assessment file and document the reasoning.','learning'],
  [15,1330,'Office Coordinator','Cross-department audit','linked','Trace an authentic in-game amendment across the supporting registers.'],
  [16,1500,'Clinical Records Reviewer','Mood, dissociation and psychosis study file','diagnostic','Review the fictional case materials and separate the opinion from the dispatch decision.','presentations'],
  [17,1680,'Senior Policy Reviewer','Policy and controls desk','circulars','Review a longer, dated policy case and all its administrative checks.'],
  [18,1870,'Assessment Dossier Lead','Mixed assessment study file','diagnostic','Review any authored fictional case collection and its supporting records.','mixed'],
  [19,2070,'Bureau Auditor','Senior linked audit','linked','Complete the full cross-folder review, sign the packet and route it correctly.'],
  [20,2300,'Petalbrook Director','Director’s case review','diagnostic','Take a challenging fictional mixed dossier; the regular endless workflow continues.','mixed']
 ].map(([id,xp,title,assignment,profile,description,collection])=>Object.freeze({id,xp,title,assignment,profile,description,...(collection?{collection}:{})}));
 const catalog=Object.freeze(levels), max=catalog.length;
 const find=id=>catalog.find(l=>l.id===Number(id))??null;
 const esc=v=>String(v??'').replace(/[<>&"']/g,k=>({'<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;',"'":'&#39;'}[k]));
 const arr=v=>Array.isArray(v)?v:[];
 const obj=v=>v&&typeof v==='object'&&!Array.isArray(v)?v:{};
 const validN=n=>Number.isSafeInteger(n)&&n>0;
 const depts=new Set(['parks','post','library','market']);
 function accepted(g){
  const records=new Map();
  for(const r of arr(g?.history)){
   if(validN(r?.n)&&depts.has(r.category)&&/^PB-R\d+$/.test(r.receipt??'')&&!records.has(r.n))records.set(r.n,r);
  }
  return records;
 }
 function dispatchXP(r){
  if(r?.diagnostic)return 40;
  if(r?.profile==='linked'||r?.profile==='circulars')return 32;
  if(r?.profile==='deep')return 26;
  if(r?.profile==='quiet')return 16;
  return 20;
 }
 const countUnique=(list,key,allowZero=false)=>new Set(arr(list).map(v=>v?.[key]).filter(n=>Number.isSafeInteger(n)&&n>=(allowZero?0:1))).size;
 function metrics(g){
  const records=accepted(g), filed=new Set(arr(g?.physicalFiling?.filed).filter(n=>records.has(n))).size;
  const logs=Object.entries(obj(g?.closingLogbook)).filter(([n,v])=>records.has(Number(n))&&Number.isFinite(v?.completedAt)&&v.completedAt>0).length;
  const specialist=['reconcile','schedule','review'].reduce((sum,k)=>sum+countUnique(g?.specialistDesks?.[k]?.ledger,'n',true),0);
  // These two public-facing ledgers have retention limits; successful future
  // filings increment durable counters so XP cannot disappear as old rows roll off.
  const storedCount=v=>Number.isSafeInteger(v)&&v>=0?v:0;
  const retrieval=Math.max(countUnique(g?.archiveRequests?.ledger,'seq'),storedCount(g?.archiveRequests?.completedCount));
  const redaction=Math.max(countUnique(g?.redactionDesk?.history,'n'),storedCount(g?.redactionDesk?.completedCount));
  const dispatch=[...records.values()].reduce((sum,r)=>sum+dispatchXP(r),0);
  const rows=[
   ['Accepted dispatches',records.size,dispatch],
   ['Originals filed',filed,filed*5],
   ['Closing logbooks lodged',logs,logs*10],
   ['Specialist desk filings',specialist,specialist*15],
   ['Archive requests returned',retrieval,retrieval*10],
   ['Redacted copies issued',redaction,redaction*10]
  ];
  return {xp:rows.reduce((sum,r)=>sum+r[2],0),rows};
 }
 function snapshot(g,admin=false){
  const m=metrics(g);const earned=catalog.filter(l=>m.xp>=l.xp).at(-1)??catalog[0];
  const next=catalog[earned.id]??null;
  const remaining=next?Math.max(0,next.xp-m.xp):0;
  const percent=next?Math.min(99,Math.floor(100*(m.xp-earned.xp)/(next.xp-earned.xp))):100;
  const access=admin===true?max:earned.id;
  return {...m,earned,next,remaining,percent,access,admin:admin===true};
 }
 function mayAccess(g,id,admin=false){const l=find(id);return !!l&&l.id<=snapshot(g,admin).access;}
 // The career appointment is tracked by original dossier number, not by revision.
 function rootFor(g,n){const root=g?.revisions?.[n]?.rootN;return validN(root)?root:n;}
 function levelFor(g,n){return find(obj(g?.careerAssignments)[rootFor(g,n)])}
 function pending(g,id){
  const l=find(id);if(!l)return null;
  return arr(g?.queue).find(n=>levelFor(g,n)?.id===l.id)??null;
 }
 function completed(g){
  const roots=new Set(),counts=new Map();
  for(const r of accepted(g).values()){
   const l=find(r.careerLevel);
   if(!l||r.closeoutStage==='interim')continue;
   const root=validN(r.careerRoot)?r.careerRoot:r.n;
   if(roots.has(root))continue;
   roots.add(root);counts.set(l.id,(counts.get(l.id)??0)+1);
  }
  return counts;
 }
 function start(g,id,admin,Shift,confirmed=false){
  const l=find(id);if(!l||!mayAccess(g,l.id,admin))return {error:'This career assignment is locked. Earn the required XP to open it.'};
  const existing=pending(g,l.id);if(existing)return {n:existing,resumed:true,level:l};
  if(l.profile==='diagnostic'&&confirmed!==true)return {needsConsent:true,level:l};
  const n=Shift.queue(g,{profile:l.profile,confirmDiagnostic:l.profile==='diagnostic'&&confirmed===true,collection:l.collection});
  if(!validN(n))return {error:'The assignment could not be added.'};
  g.careerAssignments={...obj(g.careerAssignments),[n]:l.id};
  return {n,resumed:false,level:l};
 }
 function record(g,r,hasFollow){
  const l=levelFor(g,r.n);if(!l)return;
  r.careerLevel=l.id;r.careerRoot=rootFor(g,r.n);
  if(!hasFollow)delete g.careerAssignments[r.careerRoot];
 }
 function icon(n){return '<svg viewBox="0 0 48 48" aria-hidden="true" focusable="false"><rect x="7" y="6" width="34" height="36" rx="8" fill="currentColor" opacity=".1"/><path d="M12 14h24v22H12zM17 19h14m-14 5h14m-14 5h9" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><circle cx="36" cy="36" r="8" fill="white" stroke="currentColor"/><text x="36" y="39" text-anchor="middle" fill="currentColor" font-family="system-ui,sans-serif" font-size="8" font-weight="700">'+n+'</text></svg>'}
 function render(g,admin=false,filter='all'){
  const s=snapshot(g,admin),done=completed(g);
  const cards=catalog.filter(l=>filter==='all'||filter==='unlocked'&&l.id<=s.access||filter==='locked'&&l.id>s.access).map(l=>{
   const access=l.id<=s.access, earned=l.id<=s.earned.id, existing=pending(g,l.id), count=done.get(l.id)??0;
   const status=earned?'Earned rank':access?'Admin access':'Locked';
   return '<article class="jp-level-card '+(!access?'jp-level-locked':'')+'"><div class="jp-level-card-head">'+icon(l.id)+'<div><p class="eyebrow">LEVEL '+l.id+' · '+esc(status)+'</p><h3>'+esc(l.title)+'</h3></div></div><div class="jp-level-assignment"><strong>'+esc(l.assignment)+'</strong><p>'+esc(l.description)+'</p></div><div class="jp-level-meta"><span>'+l.xp.toLocaleString('en-GB')+' XP required</span><span>'+count+' completed</span></div><button type="button" class="'+(access?'primary':'secondary')+'" data-jp-career-level="'+l.id+'" '+(!access?'disabled':'')+'>'+(!access?'Locked · '+l.xp.toLocaleString('en-GB')+' XP':existing?'Resume assignment':'Accept assignment')+'</button></article>';
  });
  return '<section class="jp-levels" aria-labelledby="jp-level-title"><header class="jp-level-cover"><div><p class="eyebrow">PETALBROOK PSYCHOLOGY OFFICE · CAREER REGISTER</p><h2 id="jp-level-title">Your career path<span>.</span></h2><p>Earn experience with accepted work, unlock new career assignments and work your way through 20 ranks at your own pace.</p></div><div class="jp-level-current">'+icon(s.earned.id)+'<div><small>Earned level '+s.earned.id+' of '+max+'</small><strong>'+esc(s.earned.title)+'</strong><span>'+s.xp.toLocaleString('en-GB')+' XP</span></div></div></header>'+
   (s.admin?'<p class="jp-level-admin"><strong>Admin · all '+max+' levels unlocked</strong><br>Level access is granted by your signed-in account. Your earned XP, filed assignments, shop and achievement book remain separate and unchanged.</p>':'')+
   '<section class="jp-level-progress panel" aria-label="Career progress"><div><strong>'+(s.next?esc('Next level: '+s.next.title):'All career ranks earned')+'</strong><span>'+(s.next?s.remaining.toLocaleString('en-GB')+' XP to go':'Keep filing endless assignments')+'</span></div><progress max="100" value="'+s.percent+'" aria-label="Progress within current career level">'+s.percent+'%</progress><small>'+s.access+' / '+max+' assignment levels accessible · No timers or XP loss</small></section>'+
   '<details class="jp-level-xp"><summary>Experience ledger · How XP is earned</summary><p>Previous completed paperwork counts automatically. Every accepted dispatch earns 16–40 XP according to its case type; original filings earn 5, final logbooks 10, specialist filings 15, and archive requests or redacted releases 10. Unfinished drafts and signing in earn no XP.</p><dl>'+s.rows.map(([label,count,xp])=>'<div><dt>'+esc(label)+' · '+count+'</dt><dd>'+xp.toLocaleString('en-GB')+' XP</dd></div>').join('')+'</dl><p>Career ranks unlock optional replayable assignments, not achievements or existing desk tools. All ordinary dossier types remain playable from My desk.</p></details>'+
   '<div class="jp-level-filter"><h3>Career assignments</h3><div role="group" aria-label="Filter levels">'+[['all','All levels'],['unlocked','Unlocked'],['locked','Locked']].map(([k,label])=>'<button type="button" class="secondary" data-jp-level-filter="'+k+'" aria-pressed="'+(k===filter)+'">'+label+'</button>').join('')+'</div></div><div class="jp-level-grid">'+(cards.join('')||'<p class="quiet">No levels in this view.</p>')+'</div></section>';
 }
 return {catalog,max,find,dispatchXP,metrics,snapshot,mayAccess,rootFor,levelFor,pending,completed,start,record,render};
});
