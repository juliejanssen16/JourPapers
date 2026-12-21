(function(root,factory){
 const api=factory();
 if(typeof module==='object'&&module.exports)module.exports=api;
 else root.JPCloseout=api;
})(globalThis,function(){
 'use strict';
 const esc=s=>String(s??'').replace(/[<>&"']/g,k=>({'<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;',"'":'&#39;'}[k]));
 const cap=400, fieldLimit=120, qLimit=7;
 const validN=n=>Number.isSafeInteger(n)&&n>0;
 const norm=s=>String(s??'').trim().normalize('NFKC').replace(/\s+/gu,' ').toLowerCase();
 const groups=[
  ['Incident index & timeline','Start a new entry for this specific version, not for the first copy that reached intake.',[
   ['packet','Final dossier ID','Copy it with any -R2 or -R3 suffix.'],
   ['root','Original dossier ID','If this is the first and final version, enter the same ID again.'],
   ['receipt','Dispatch receipt number','Use the dispatch receipt, not the scanner number.'],
   ['department','Intake department','Copy the department shown on the final cover.'],
   ['sentDate','Sent date (UTC)','YYYY-MM-DD.'],
   ['sentTime','Sent time (UTC)','24-hour HH:MM to the minute.']]],
  ['Transmittal & custody','Reconcile what went through the scanner and where it went. Refer to your final dispatch receipt.',[
   ['scan','Scanner reference','Copy the full SCAN- number.'],
   ['pages','Outgoing page count','Use the number actually scanned.'],
   ['recipient','Receiving officer','Copy the fictional recipient’s name from the routing slip.'],
   ['receiving','Receiving department','Enter the destination team, not the intake department.'],
   ['building','Destination building or site','Copy the exact site that the packet went to.'],
   ['room','Destination room code','Copy the room code from the routing slip.'],
   ['mailbox','Internal mailbox ID','Copy the destination mailbox.'],
   ['network','Routing network','Copy the named network or queue that carried the dispatch.'],
   ['subject','Outgoing subject','Copy the complete subject / case reference.'],
   ['custody','Originals custody','Describe where the original is now, where it belongs, and any cross-reference still to file.','long']]],
  ['Review & action record','Write your own closing account rather than copying the whole dispatch memo.',[
   ['outcome','Final disposition','Use the accepted disposition on the final record.','outcome'],
   ['evidence','Evidence trail','Name specific sheets and lines and describe what they established.','long'],
   ['findings','Findings at closure','Separate verified findings from assumptions; note what changed or stayed the same across versions.','long'],
   ['actions','Actions taken','Describe checking, correction requests, scanning, or handover in order.','long'],
   ['advice','Advice sent','Summarize what the recipient or applicant was told to do, or why no correction was required.','long']]],
  ['Handover & attestation','Close the bureau task, even if the receiving desk still has follow-up to do.',[
   ['owner','Follow-up owner or desk','Enter a fictional desk or role, not a real name.'],
   ['follow','Follow-up instruction','Record the remaining action and deadline, or explain why no further action is needed.','long'],
   ['exceptions','Exceptions / loose ends','Record any risk, missing paper or limitation. If none, say what you checked.','long'],
   ['retention','Records retained','Say what you retained, where it goes, and which reference should be used to find it.','long'],
   ['attested','I checked this entry against the final dispatch and used only fictional information.','No clerk name or signature is collected here.','check']]]
 ];
 const fields=groups.flatMap(g=>g[2]);
 const registry={
  name:['r-name'],reference:['r-id'],eventDate:['r-from','r-to'],area:['r-area'],evidence:['r-proof'],qty:['r-qty'],
  total:['budgetQty','fee','extras','vat'],revision:['r-rev']
 };
 const when=x=>{
  try{const stamp=new Date(x).toISOString();return {sentDate:stamp.slice(0,10),sentTime:stamp.slice(11,16)}}catch{return {sentDate:'',sentTime:''}}
 };
 const entries=game=>game.closingLogbook??{};
 const outcomeLabel=x=>x==='release'?'Release for processing':'Return for corrections';
 const button=(action,n,label)=>'<button type="button" class="secondary" data-closeout-action="'+action+'" data-closeout-n="'+Number(n)+'">'+label+'</button>';
 function noteReview(d,a){
  if(!a||a.ok)return;
  const before=d.debriefReview??{},union=(x,y)=>[...new Set([...(Array.isArray(x)?x:[]),...(Array.isArray(y)?y:[])])].filter(k=>typeof k==='string'&&k.length<=80).slice(0,80);
  d.debriefReview={missed:union(before.missed,a.missed),extra:union(before.extra,a.extra),wrong:union(before.wrong,a.wrong),
   disposition:!!(before.disposition||!a.disposition),attempts:Math.min(999,(Number(before.attempts)||0)+1)};
 }
 function record(game,r,d,hasFollow){
  if(!validN(r?.n))return;
  r.closeoutStage=hasFollow?'interim':'final';
  if(d?.debriefReview)r.debriefReview=d.debriefReview;
  if(!hasFollow){game.closingLogbook??={};game.closingLogbook[r.n]??={values:{},completedAt:null};}
 }
 function available(r){return r?.closeoutStage==='final'}
 function receipt(r,hasFollow){
  return (hasFollow?'<p class="quiet jp-closeout-interim">The closing logbook unlocks after this dossier’s final dispatch.</p>':button('log',r.n,'Write closing logbook'))+button('debrief',r.n,'Open debrief envelope');
 }
 function archiveActions(r){
  return button('debrief',r.n,'Open debrief envelope')+(available(r)?button('log',r.n,'Open closing logbook'):'');
 }
 function archive(game){
  const list=game.history.filter(r=>available(r)&&!entries(game)[r.n]?.completedAt).reverse();
  const cite=r=>'<li><span><strong>'+esc(r.id)+'</strong><br>'+esc(r.event)+' · '+esc(r.receipt)+'</span>'+button('log',r.n,fields.some(([key])=>entries(game)[r.n]?.values?.[key])?'Resume entry':'Write entry')+'</li>';
  const all=list.slice(qLimit);
  return '<section class="jp-closeout-queue" aria-labelledby="jp-closeout-queue-title"><header><div><div class="eyebrow">END-OF-DOSSIER PAPERWORK</div><h3 id="jp-closeout-queue-title">Closing logbook</h3></div><span class="pill">'+list.length+' unfinished</span></header>'+
   (list.length?'<p>Final dispatches waiting for a closure entry. Drafts are kept when you close the form.</p><ul>'+list.slice(0,qLimit).map(cite).join('')+'</ul>'+
   (all.length?'<details><summary>Show '+all.length+' earlier unfinished entries</summary><ul>'+all.map(cite).join('')+'</ul></details>':''):'<p>No final dispatches are waiting for an entry. Finished entries stay with their receipts below.</p>')+'</section>';
 }
 function expectedValues(r,c){
  return {packet:r.id,root:c.revision?.rootId??r.id,receipt:r.receipt,department:c.cat.name,...when(r.sentAt),
   scan:r.scan?.id,pages:String(r.scan?.pages??''),recipient:r.route?.recipient,receiving:r.route?.team,building:r.route?.building,room:r.route?.room,mailbox:r.route?.mailbox,network:r.route?.channel,subject:r.route?.subject,outcome:r.memo?.outcome};
 }
 function validate(values,r,c){
  const expected=expectedValues(r,c),missing=[],wrong=[];
  for(const [k,, ,type] of fields){
   const entered=values[k];
   if(type==='check'?entered!==true:typeof entered!=='string'||!entered.trim()){missing.push(k);continue}
   if(Object.hasOwn(expected,k)&&norm(entered)!==norm(expected[k]))wrong.push(k);
  }
  return {ok:!missing.length&&!wrong.length,missing,wrong};
 }
 function referenceRow(k,v){return '<div><dt>'+esc(k)+'</dt><dd>'+esc(v||'Not recorded')+'</dd></div>'}
 function log(r,c,entry){
  const values=entry?.values??{}, locked=!!entry?.completedAt, expected=expectedValues(r,c), category=c.cat.name;
  const sources=[
   ['Final dossier',expected.packet],['Original dossier',expected.root],['Dispatch receipt',expected.receipt],['Intake department',category],
   ['Sent date (UTC)',expected.sentDate],['Sent time (UTC)',expected.sentTime],['Scanner',expected.scan],['Outgoing pages',expected.pages],
   ['Receiving officer',expected.recipient],['Receiving department',expected.receiving],['Destination building or site',expected.building],
   ['Room code',expected.room],['Mailbox',expected.mailbox],['Routing network',expected.network],['Subject',expected.subject],
   ['Accepted disposition',outcomeLabel(expected.outcome)]
  ];
  const source='<details class="jp-closeout-source"><summary>Open final dispatch receipt & original report</summary><dl>'+sources.map(([k,v])=>referenceRow(k,v)).join('')+'</dl><dl>'+
   [['Findings',r.memo?.findings],['Advice',r.memo?.advice],['Follow-up',r.memo?.follow],['Dispatch note',r.dispatch],...(r.memo?.linked?[['Linked-folder narrative',r.memo.linked]]:[]),...(r.memo?.policy?[[r.diagnostic?'Documentation completeness and handoff':'Applicable circular and effective date',r.memo.policy]]:[])].map(([k,v])=>referenceRow(k,v)).join('')+'</dl></details>';
  const rows=groups.map(([heading,sub,fs])=>'<fieldset class="jp-closeout-section"><legend>'+esc(heading)+'</legend><p class="quiet">'+esc(sub)+'</p><div class="jp-closeout-fields">'+fs.map(([k,label,hint,type])=>{
   const id='jp-closeout-'+k, meta=' id="'+id+'" data-closeout-field="'+k+'" data-closeout-n="'+r.n+'" aria-describedby="'+id+'-hint"', v=values[k];
   if(locked)return '<div class="jp-closeout-field'+(type==='long'||type==='check'?' jp-closeout-full':'')+'">'+referenceRow(label,type==='check'?'Confirmed':type==='outcome'?outcomeLabel(v):v)+'</div>';
   const hintHTML='<small id="'+id+'-hint">'+esc(hint)+'</small>';
   if(type==='check')return '<label class="jp-closeout-field jp-closeout-full jp-closeout-check"><input type="checkbox"'+meta+(v?' checked':'')+'><span>'+esc(label)+hintHTML+'</span></label>';
   let control='<input type="text" autocomplete="off" spellcheck="false" maxlength="'+fieldLimit+'"'+meta+' value="'+esc(v)+'">';
   if(type==='long')control='<textarea autocomplete="off" rows="3" maxlength="'+cap+'"'+meta+'>'+esc(v)+'</textarea>';
   if(type==='outcome')control='<select'+meta+'><option value="">Choose disposition</option>'+['release','corrections'].map(x=>'<option value="'+x+'"'+(v===x?' selected':'')+'>'+outcomeLabel(x)+'</option>').join('')+'</select>';
   return '<div class="jp-closeout-field'+(type==='long'?' jp-closeout-full':'')+'"><label for="'+id+'">'+esc(label)+'</label>'+hintHTML+control+'</div>';
  }).join('')+'</div></fieldset>').join('');
  return '<section class="jp-closeout-body"><div class="jp-closeout-heading"><div class="eyebrow">PETALBROOK BUREAU · FINAL RECORD</div><p><strong>'+esc(r.id)+' · '+esc(r.receipt)+'</strong><br>'+esc(r.event)+'</p><span class="pill">'+(locked?'Entered in the register':(fields.length-1)+' fields + attestation')+'</span></div>'+
   (locked?'<p>This entry was lodged and is now read-only.</p>':'<p>Complete this separate administrative record after dispatch. Copy the identifiers by hand and use your own words for the narrative fields. Use only fictional details.</p>')+source+rows+
   (locked?'':'<p id="jp-closeout-status" class="jp-closeout-status" role="status"></p><div class="stage-actions">'+button('complete',r.n,'Lodge final entry')+'<button type="button" class="text-btn" data-close>Leave as draft</button></div>')+'</section>';
 }
 function findLine(docs,k){
  for(const p of docs){const l=p.lines.find(x=>x.key===k);if(l)return {sheet:p.name,id:p.id,label:l.label,value:l.value};}
  return null;
 }
 function evidence(c,key){
  const check=c.checks?.find(x=>x.key===key),keys=registry[key]??(check?.inputs?.length?check.inputs:check?.ref?[check.ref,...(check.rule==='time-window'?[check.ref+'-end']:[])]:[]);
  const applicability=check?.group==='circulars'?['c-index-intake','c-index-class','c-new-effective']:[];
  const arithmetic=check?.ref==='@points'?['rose','leaf','star'].flatMap(x=>['dx-'+x,'dx-'+x+'-weight']):[];
  return [...new Set([...keys,...applicability,...arithmetic])].map(k=>findLine([...c.refs,...c.pages],k)).filter(Boolean);
 }
 const cite=(row)=>row?'<cite>'+esc(row.sheet)+' · '+esc(row.label)+'</cite>':'<cite>Filed source line</cite>';
 function debrief(r,c){
  const seen=r.debriefReview,missed=new Set(seen?.missed??[]),wrong=new Set(seen?.wrong??[]),extra=new Set(seen?.extra??[]);
  const issues=Object.entries(c.answers??{});
  const sorted=issues.slice().sort(([a],[b])=>Number(missed.has(b))-Number(missed.has(a)));
  const items=sorted.map(([k,a])=>{
   const row=findLine(c.pages,k), refs=evidence(c,k), tag=missed.has(k)?'Initially missed':wrong.has(k)?'Label revised':'Confirmed mark';
   return '<li><span class="pill">'+tag+'</span><h4>'+esc(row?.label??k)+'</h4><p><strong>Submitted:</strong> '+esc(row?.value??a.found)+'<br>'+cite(row)+'</p>'+
    '<p><strong>Expected:</strong> '+esc(a.want)+'</p><p>'+esc(a.reason)+'</p>'+
    (refs.length?'<ul class="jp-closeout-proof">'+refs.map(ref=>'<li>'+cite(ref)+' <span>'+esc(ref.value)+'</span></li>').join('')+'</ul>':'')+'</li>';
  }).join('');
  const quiet='<p>This is an optional, read-only review of this dispatched version. There is no score and it does not change your archive.</p>';
  const attempts=seen?.attempts?'<p>Earlier supervisor returns: '+esc(seen.attempts)+'. A missed or relabeled line below was fixed before acceptance.'+(seen.disposition?' The disposition also needed a second look.':'')+'</p>':
   '<p>No earlier supervisor returns were recorded for this version.</p>';
  const extras=extra.size?'<details><summary>Marks removed during review</summary><ul>'+[...extra].map(k=>{const row=findLine(c.pages,k);return '<li>'+cite(row)+' · '+esc(row?.value??k)+' (not a discrepancy)</li>'}).join('')+'</ul></details>':'';
  return '<section class="jp-closeout-body"><div class="jp-closeout-heading"><div class="eyebrow">SUPERVISOR REVIEW · OPTIONAL ENVELOPE</div><p><strong>'+esc(r.id)+' · '+esc(r.receipt)+'</strong><br>'+esc(r.event)+'</p><span class="pill">'+(r.closeoutStage==='interim'?'Interim dispatch':r.closeoutStage==='final'?'Final dispatch':'Archived dispatch')+'</span></div>'+
   quiet+attempts+(items?'<ul class="jp-closeout-debrief">'+items+'</ul>':'<p>No verified discrepancies remained in this version. The accepted report records the reasons for release.</p>')+extras+
   (available(r)?'<div class="stage-actions">'+button('log',r.n,'Open closing logbook')+'</div>':'')+'</section>';
 }
 function handle(e,{game,caseByN,openModal,save,render}){
  if(!['input','change','click'].includes(e.type))return false;
  const t=e.target, action=e.type==='click'?t.closest('button[data-closeout-action]'):t.closest('[data-closeout-field]');
  if(!action)return false;
  const n=Number(action.dataset.closeoutN), r=validN(n)?game.history.find(x=>x.n===n):null;
  if(!r)return true;
  const act=action.dataset.closeoutAction, c=caseByN(n), entry=entries(game)[n];
  if(act==='debrief'){openModal('Debrief envelope',debrief(r,c),'jp-closeout-dialog');return true}
  if(!available(r)||!entry)return true;
  if(act==='log'){openModal('Closing logbook',log(r,c,entry),'jp-closeout-dialog');return true}
  if(entry.completedAt)return true;
  if(act==='complete'){
   const result=validate(entry.values,r,c), status=document.querySelector('#jp-closeout-status');
   if(!result.ok){
    const labels=ks=>ks.map(x=>fields.find(f=>f[0]===x)[1]).join(', ');
    status.textContent=(result.missing.length?'Still needed: '+labels(result.missing)+'. ':'')+(result.wrong.length?'Recheck against the receipt: '+labels(result.wrong)+'.':'');
    for(const [k] of fields){const field=document.getElementById('jp-closeout-'+k);if(result.missing.includes(k)||result.wrong.includes(k))field?.setAttribute('aria-invalid','true');else field?.removeAttribute('aria-invalid');}
    document.getElementById('jp-closeout-'+(result.missing[0]??result.wrong[0]))?.focus();
    return true;
   }
   entry.completedAt=Date.now();save();render();openModal('Closing logbook',log(r,c,entry),'jp-closeout-dialog');
   return true;
  }
  const k=action.dataset.closeoutField,map=fields.find(f=>f[0]===k);
  if(map){
   const value=map[3]==='check'?action.checked:action.value.slice(0,map[3]==='long'?cap:fieldLimit);
   if(value!==entry.values[k]){entry.values[k]=value;save();}
   action.removeAttribute('aria-invalid');
  }
  return true;
 }
 return {noteReview,record,receipt,archive,archiveActions,handle,log,debrief,evidence,expectedValues,validate,fields};
});
