(function(root,factory){
 const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.JPArchiveRequests=api;
})(globalThis,function(){
 'use strict';
 const esc=s=>String(s??'').replace(/[<>&"']/g,k=>({'<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;',"'":'&#39;'}[k]));
 const norm=s=>String(s??'').trim().normalize('NFKC').replace(/\s+/gu,' ').toLowerCase();
 const positive=n=>Number.isSafeInteger(n)&&n>0;
 const known=['parks','post','library','market'];
 const catLabel={parks:'Parks & Gardens',post:'Post & Parcels',library:'Library & Records',market:'Markets & Events'};
 const department=r=>r?.psychology&&typeof r.categoryName==='string'&&r.categoryName.trim()?r.categoryName:catLabel[r.category];
 const requesters=[
  {name:'Ren Mercer',desk:'Register Reconciliation',mailbox:'AR-041',purpose:'Check whether the file version cited in our register is the right one.',copies:'Controlled desk copy'},
  {name:'Nia Brook',desk:'Handover Review',mailbox:'AR-063',purpose:'Reconstruct the moment custody changed hands without removing the original.',copies:'Reference copy only'},
  {name:'Elif Vale',desk:'Clerk Training Records',mailbox:'AR-077',purpose:'Locate the exact version for an internal training example. No public release.',copies:'Training reference copy'},
  {name:'Davi Quinn',desk:'Dispatch Cross-Index',mailbox:'AR-092',purpose:'Verify which dispatch should appear in the internal cross-index.',copies:'Controlled desk copy'}
 ];
 const openLogLength=40;
 const state=g=>g.archiveRequests??{next:1,active:null,ledger:[]};
 const mutate=g=>g.archiveRequests??=(state(g));
 const eligible=r=>positive(r?.n)&&known.includes(r.category)&&
    ['id','receipt','nm','event'].every(k=>typeof r[k]==='string'&&r[k].trim())&&typeof r.scan?.id==='string'&&positive(r.scan.pages)&&
    ['release','corrections'].includes(r.memo?.outcome)&&Number.isFinite(r.sentAt)&&Math.abs(r.sentAt)<=8640000000000000;
 const index=g=>(Array.isArray(g.history)?g.history:[]).filter(eligible);
 const ref=n=>'ARQ-'+String(n).padStart(5,'0');
 const clock=t=>new Date(t).toLocaleString(undefined,{dateStyle:'medium',timeStyle:'short'});
 const escapeId=n=>Number(n);
 const source=(g,r)=>r.id.replace(/-R[23]$/u,'');
 const variant=(g,r)=>String(g.revisions?.[r.n]?.revision??r.id.match(/-R([23])$/u)?.[1]??'1');
 const disposition=r=>r.memo.outcome==='release'?'Released for processing':'Returned for corrections';
 const chosen=(list,req)=>list.find(r=>r.n===req?.selected)??null;
 const destination=req=>requesters[(req.seq-1)%requesters.length];
 const usable=x=>positive(x?.seq)&&positive(x?.target);
 function start(g){
  const list=index(g),s=state(g);
  if(!list.length||usable(s.active))return false;
  const serial=positive(s.next)?s.next:1, prior=Array.isArray(s.ledger)?s.ledger:[];
  // Prefer paper originals and least-recently requested versions; fall back to their retained desk copies.
  const recency=new Map(prior.map((x,i)=>[x.target,i]));
  const filed=new Set(g.physicalFiling?.filed??[]);
  const requestOrder=list.slice().sort((a,b)=>(recency.get(a.n)??-1)-(recency.get(b.n)??-1)||
    Number(filed.has(b.n))-Number(filed.has(a.n))||a.n-b.n);
  const target=requestOrder[0].n;
  const via=filed.has(target)?'Cabinet original + retained desk copy':'Retained dispatch desk copy';
  const ns=mutate(g);ns.active={seq:serial,target,selected:null,via,values:{}};ns.next=serial+1;return true;
 }
 function select(g,n){
  const s=state(g);
  if(!usable(s.active)||!index(g).some(r=>r.n===n))return false;
  if(s.active.selected!==n){
   const keep=s.active.values??{};
   s.active.selected=n;s.active.values=Object.fromEntries(['request','requester','receivingDesk','mailbox','copyRule','custody'].filter(k=>Object.hasOwn(keep,k)).map(k=>[k,keep[k]]));
  }
  return true;
 }
 const specs=[
  ['Request jacket',[
   ['request','Request reference','Copy the ARQ reference printed on the incoming note.'],
   ['requester','Requesting clerk','Use the fictional clerk’s full name from the note.'],
   ['receivingDesk','Receiving desk','Copy the destination desk exactly.'],
   ['mailbox','Routing mailbox','Copy the internal AR mailbox from the note.']]],
  ['Retrieved record',[
   ['root','Original dossier reference','Use the case ID without its revision suffix.'],
   ['record','Retrieved version reference','Use the full ID on the archived dispatch.'],
   ['version','Version number','Enter 1 for the original, 2 or 3 for a returned revision.'],
   ['department','Home department','Use the department that holds the source record.'],
   ['applicant','Applicant on file','Copy the fictional name on the filed version.'],
   ['receipt','Original dispatch receipt','Enter the PB-R receipt, not the original case ID.'],
   ['scan','Scanner reference','Copy the SCAN identifier from Routing slip & scan receipt.'],
   ['pages','Scanned page count','Use the count sent in that exact dispatch.'],
   ['outcome','Recorded disposition','Released for processing or Returned for corrections.']]],
  ['Return instructions',[
   ['copyRule','Copy authorisation','Copy the authorisation printed in the request note.'],
   ['custody','Original custody','Record what should happen to the original.','select'],
   ['evidence','Evidence of the match','Cite two clues and the fields in the filed copy that confirm them.','long'],
   ['remarks','Handling and return note','Explain what you made available, what remains in storage, and any limits.','long']]]
 ];
 const fields=specs.flatMap(s=>s[1]);
 function expected(g,req,r){
  const d=destination(req);
  return {request:ref(req.seq),requester:d.name,receivingDesk:d.desk,mailbox:d.mailbox,root:source(g,r),record:r.id,version:variant(g,r),
   department:department(r),applicant:r.nm,receipt:r.receipt,scan:r.scan.id,pages:String(r.scan.pages),outcome:disposition(r),copyRule:d.copies,custody:'retain'};
 }
 function verify(g){
  const req=state(g).active;if(!usable(req))return {ok:false,notice:'Request a retrieval note first.'};
  const list=index(g),r=chosen(list,req),want=list.find(x=>x.n===req.target);
  if(!want)return {ok:false,notice:'This copy is no longer in the archive. Close the request without filing it.'};
  if(!r)return {ok:false,notice:'Choose a version from the dispatch archive first.'};
  if(r.n!==want.n)return {ok:false,notice:'That version does not match all of the request clues. Recheck the version, applicant, and dispatch receipt timing.',focus:'#jp-ar-note'};
  const x=expected(g,req,r),v=req.values??{},missing=[],wrong=[];
  for(const [k,l,,type] of fields){
   if(!norm(v[k])||(type==='long'&&norm(v[k]).length<18))missing.push(l);
   else if(Object.hasOwn(x,k)&&norm(v[k])!==norm(x[k]))wrong.push(l);
  }
  if(v.attest!==true)missing.push('Custody and privacy attestation');
  return missing.length||wrong.length?{ok:false,missing,wrong,notice:[missing.length?'Complete: '+missing.join(', ')+'.':'',wrong.length?'Recheck: '+wrong.join(', ')+'.':''].filter(Boolean).join(' ')}:{ok:true,r,req,x};
 }
 function finish(g,now=Date.now()){
  const out=verify(g);if(!out.ok)return out;
  const s=mutate(g),{r,req,x}=out;
  const prior=Array.isArray(s.ledger)?s.ledger:[];
  s.completedCount=Math.max(Number.isSafeInteger(s.completedCount)&&s.completedCount>=0?s.completedCount:0,new Set(prior.map(x=>x.seq).filter(positive)).size)+1;
  s.ledger=[...prior,{seq:req.seq,target:r.n,finished:now,record:r.id,receipt:r.receipt,requester:x.requester,desk:x.receivingDesk,
    mailbox:x.mailbox,via:req.via,scan:r.scan.id,pages:r.scan.pages,outcome:x.outcome,copyRule:x.copyRule,custody:x.custody,
    evidence:req.values.evidence,remarks:req.values.remarks}].slice(-openLogLength);
  s.active=null;return out;
 }
 function action(k,label,cls='secondary',n){
  return '<button type="button" class="'+cls+'" data-ar-action="'+k+'"'+(n?' data-ar-n="'+escapeId(n)+'"':'')+'>'+label+'</button>';
 }
 function archiveAction(g,r){
  const s=state(g);if(!usable(s.active)||!eligible(r))return '';
  return action('select',s.active.selected===r.n?'Version on retrieval mat':'Select this version for retrieval','secondary',r.n);
 }
 function slips(g,req,r){
  const v=req.values??{};
  return '<form class="jp-ar-form" id="jp-ar-slip" data-ar-form novalidate><h4>Retrieval and return slip</h4><p>Copy the jacket and record identifiers by hand. Your two notes stay with the internal retrieval ledger. Use only in-game details.</p>'+
    specs.map(([group,items])=>'<fieldset><legend>'+group+'</legend><div class="jp-ar-fields">'+items.map(([k,label,hint,kind])=>{
     if(r.psychology&&k==='applicant'){label='Client on file';hint='Copy the fictional client name printed on the filed version.';}
     const id='jp-ar-'+k,help=id+'-help',attr=' id="'+id+'" data-ar-field="'+k+'" aria-describedby="'+help+'"';
     const item=kind==='long'?'<textarea'+attr+' maxlength="350" rows="3">'+esc(v[k])+'</textarea>':
      kind==='select'?'<select'+attr+'>'+[['','Choose original handling'],['retain','Original remains in storage; route a copy'],['send','Route the paper original']].map(([value,label])=>'<option value="'+value+'"'+(v[k]===value?' selected':'')+'>'+label+'</option>').join('')+'</select>':
      '<input type="text"'+attr+' value="'+esc(v[k])+'" maxlength="100" autocomplete="off" spellcheck="false">';
     return '<div class="jp-ar-field'+(kind==='long'?' jp-ar-wide':'')+'"><label for="'+id+'">'+label+'</label><small id="'+help+'">'+hint+'</small>'+item+'</div>';
    }).join('')+'</div></fieldset>').join('')+
    '<label class="jp-ar-check"><input type="checkbox" data-ar-field="attest"'+(v.attest===true?' checked':'')+'> I kept the original in storage, used only fictional information, and prepared an internal copy.</label>'+
    '<div class="jp-ar-actions"><button type="submit" class="primary">File retrieval return</button>'+action('source','Open selected archived copy','secondary',r.n)+'</div></form>';
 }
 function ledger(g){
  const s=state(g),entries=Array.isArray(s.ledger)?s.ledger:[];
  return '<details class="jp-ar-log"><summary>Retrieval ledger ('+entries.length+')</summary>'+
   (entries.length?'<p>Most recent '+openLogLength+' entries. Original dossiers stay in the archive.</p><ol>'+entries.slice().reverse().map(x=>'<li><details><summary><strong>'+esc(ref(x.seq))+' · '+esc(x.record)+'</strong> <span class="pill">Returned</span></summary><dl>'+
   [['Desk',x.desk],['Requester',x.requester],['Mailbox',x.mailbox],['Source location',x.via],['Receipt',x.receipt],['Scan',x.scan+' · '+x.pages+' pages'],['Recorded disposition',x.outcome],['Copy authority',x.copyRule],['Original custody','Retained in storage'],['Match evidence',x.evidence],['Return notes',x.remarks]].map(([k,v])=>'<div><dt>'+esc(k)+'</dt><dd>'+esc(v)+'</dd></div>').join('')+'</dl></details></li>').join('')+'</ol>':'<p class="quiet">No retrieval slips filed yet.</p>')+'</details>';
 }
 function render(g){
  const s=state(g),list=index(g),req=s.active,r=chosen(list,req);
  const head='<section class="jp-ar panel" aria-labelledby="jp-ar-title"><header><div><div class="eyebrow">INTERNAL RECORDS DESK</div><h3 id="jp-ar-title" tabindex="-1">Archive Requests</h3></div><span class="pill">Optional · untimed</span></header>';
  const tail=ledger(g)+'</section>';
  const status='<p class="jp-ar-status" id="jp-ar-status" role="status" tabindex="-1"></p>';
  if(!usable(req))return head+'<p>Answer a fictional clerk’s retrieval request using work you’ve already dispatched. Pull the exact version, write the routing slip, and record its return. Nothing leaves the game.</p>'+
   (list.length?'<div class="jp-ar-actions">'+action('new','Open next retrieval request','primary')+'</div>':'<p class="quiet">No eligible archive copies yet. Dispatch and accept a dossier first; the retained copy will become available here.</p>')+status+tail;
  const target=list.find(x=>x.n===req.target);
  if(!target)return head+'<p>This archive copy is no longer available.</p>'+action('discard','Clear unavailable request')+status+tail;
  const d=destination(req),ver=variant(g,target);
  const note='<article class="jp-ar-note" id="jp-ar-note" tabindex="-1"><div class="eyebrow">INCOMING RETRIEVAL NOTE · '+ref(req.seq)+'</div><h4>'+d.desk+'</h4><p>'+d.purpose+'</p>'+
   '<dl><div><dt>Requested by</dt><dd>'+d.name+'</dd></div><div><dt>Route to</dt><dd>'+d.desk+' · '+d.mailbox+'</dd></div><div><dt>Copy authorisation</dt><dd>'+d.copies+'</dd></div><div><dt>Source location</dt><dd>'+esc(req.via)+'</dd></div></dl>'+
   '<div class="jp-ar-clues"><strong>Find this version:</strong><ol><li>The '+(target.psychology?'client':'applicant')+' is <strong>'+esc(target.nm)+'</strong> and the working title is <strong>'+esc(target.event)+'</strong>.</li>'+
   '<li>Look in <strong>'+esc(department(target))+'</strong>. The clerk needs '+(ver==='1'?'the original submission':'returned revision '+esc(ver))+' with the disposition <strong>'+esc(disposition(target))+'</strong>.</li>'+
   '<li>Match the dispatch time <strong>'+esc(clock(target.sentAt))+'</strong> in the archive. A matching title alone does not identify a version.</li></ol></div><p class="quiet">Use the Dispatch archive search below; open an archive entry to use “Select this version for retrieval.” Retain the original in storage.</p><div class="jp-ar-actions">'+action('search','Find in dispatch records')+'</div></article>';
  const selected=r?'<div class="jp-ar-selection"><strong>On retrieval mat: '+esc(r.id)+'</strong><span>'+esc(r.event)+' · '+esc(r.receipt)+'</span>'+action('source','Open selected archived copy','secondary',r.n)+'</div>'+slips(g,req,r):'<p class="quiet jp-ar-awaiting">No version on the mat yet. Search for the client or title, open a result, and select its version.</p>';
  return head+note+selected+status+tail;
 }
 function handle(event,ctx){
  const {game,save,render:refresh,announce,openRecord}=ctx;
  const t=event.target;
  const focus=id=>{if(typeof document!=='undefined')document.getElementById(id)?.focus()};
  const alert=(message,move=false)=>{const box=typeof document==='undefined'?null:document.getElementById('jp-ar-status');if(box)box.textContent=message;if(move)box?.focus();announce?.(message)};
  if(event.type==='click'){
   const b=t.closest?.('[data-ar-action]');if(!b)return false;
   const a=b.dataset.arAction,n=Number(b.dataset.arN);
   if(a==='source'){if(state(game).active?.selected===n)openRecord?.(n);return true;}
   if(a==='search'){focus('archiveSearch');return true;}
   if(a==='new'){if(start(game)){save();refresh();focus('jp-ar-note');}return true;}
   if(a==='discard'){
    if(usable(state(game).active)&&!index(game).some(r=>r.n===state(game).active.target)){mutate(game).active=null;save();refresh();}
    return true;
   }
   if(a==='select'&&select(game,n)){save();refresh();focus('jp-ar-note');announce?.('Version on the retrieval mat. Check it against the request note, then fill the slip.');}
   return true;
  }
  if(event.type==='input'||event.type==='change'){
   const key=t.dataset?.arField;if(!key)return false;
   const req=state(game).active;if(!usable(req)||!req.selected)return true;
   const field=fields.find(([k])=>k===key);
   if(field||key==='attest'){
    req.values??={};const value=key==='attest'?Boolean(t.checked):String(t.value??'').slice(0,field[3]==='long'?350:100);
    if(req.values[key]!==value){req.values[key]=value;save();}
   }
   return true;
  }
  if(event.type==='submit'&&t.matches?.('[data-ar-form]')){
   event.preventDefault();const out=finish(game);
   if(out.ok){save();refresh();alert('Retrieval slip filed. A controlled copy was returned; the original stayed in storage.',true);}
   else{alert(out.notice,!out.focus);if(out.focus)focus(out.focus.slice(1));}
   return true;
  }
  return false;
 }
 return {index,start,select,verify,finish,render,archiveAction,handle,expected};
});
