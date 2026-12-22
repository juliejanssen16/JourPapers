(function(root,factory){
 const api=factory();
 if(typeof module==='object')module.exports=api;else root.JPRedaction=api;
})(globalThis,function(){
 'use strict';
 const esc=v=>String(v??'').replace(/[<>&"']/g,k=>({'<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;',"'":'&#39;'}[k]));
 const cap=180,limit=60,okNum=x=>Number.isSafeInteger(x)&&x>0;
 const row=(id,label,value,rule='')=>({id,label,value:String(value),rule});
 const policy={
  C1:['Personal contact or home address','Withhold home addresses, direct personal numbers, and unlisted individual contact details. Keep published role-based inboxes and public venue addresses.'],
  I2:['Private identity or original signature','Withhold non-public personal identities, member or attendee lists, and individual signatures. A designated officer named on an already published notice remains visible.'],
  A3:['Restricted access or security detail','Withhold staff door codes, key-release credentials, and non-public access or storage instructions. Keep the public entrance and visitor directions.'],
  H4:['Individual accommodation or health detail','Withhold a specific person’s accommodation or health information. Keep published accessibility features available to anyone.'],
  F5:['Private payment information','Withhold payer account and settlement details. Keep published fees and public totals.']
 };
 const readyRecords=game=>(Array.isArray(game.history)?game.history:[]).filter(x=>okNum(x?.n)&&/^JPX-[0-9]{5,}(?:-R[23])?$/.test(x.id)&&(x.closeoutStage==='final'||(!x.closeoutStage&&x.memo?.outcome==='release')));
 const kinds={
  market:['Markets & Events','Market Hall','Makers’ fair operating notice','2 Ribbon Square','Market Public Counter','Market Licensing'],
  parks:['Parks & Gardens','Rose Plot Garden','Community gardening permit','8 Petalbrook Walk','Gardens Public Counter','Gardens Permits'],
  library:['Library & Records','Juniper Reading Room','Local exhibition loan notice','4 Press Lane','Library Public Counter','Special Collections'],
  post:['Post & Parcels','Orchard Collection Room','Neighborhood pickup notice','12 Parcel Lane','Parcels Public Counter','Local Collections']
 };
 const clinicalKinds={
  market:['Group Programs','Petalbrook Learning Suite','Group program information notice','2 Ribbon Square','Group Programs Desk','Program Administration'],
  parks:['Appointments','Rose Room Psychology Reception','First appointment booking notice','8 Petalbrook Walk','Appointments Desk','Intake Administration'],
  library:['Consent & Records','Juniper Records Office','Consent and records access notice','4 Press Lane','Consent & Records Desk','Records Administration'],
  post:['Referral Intake','Orchard Referral Hub','Referral and scheduling notice','12 Parcel Lane','Referral Intake Desk','Referral Administration']
 };
 const clinicalThemes=[
  ['Spring','Afternoon','East','Appointment Information Session'],['Summer','Morning','West','Referral Information Session'],
  ['Autumn','Evening','South','Peer Support Program Briefing'],['Winter','Midday','North','Group Registration Session']
 ];
 const themes=[['Spring','Afternoon','East','Workshop'],['Summer','Morning','West','Open Day'],['Autumn','Evening','South','Community Session'],['Winter','Midday','North','Demonstration']];
 const people=['Asha Noor','Dara Kwan','Edda Novak','Leonie Bos','Mira Anand','Romy Diallo','Tariq Evans','Valeria Soto','Inez Adeyemi','Maia Tran','Imani Park','Zahra Malik'];
 const lang=['Public entrance with level pavement','Public entrance with automatic doors','Public entrance with a portable ramp','Public entrance with a lift to the main room'];
 const digits=n=>String(n).padStart(5,'0');
 function originFor(record){
  if(!record||!/^JPX-[0-9]{5,}(?:-R[23])?$/.test(record.id)||!Object.hasOwn(kinds,record.category))return null;
  return {id:record.id,category:record.category};
 }
 function make(n,origin,version=2){
  const clinical=version===2;
  const validOrigin=originFor(origin), kind=validOrigin?.category||Object.keys(kinds)[(n-1)%4];
  const [office,venue,service,address,counter,unit]= (clinical?clinicalKinds:kinds)[kind];
  const set=(clinical?clinicalThemes:themes)[Math.floor((n-1)/4)%4], [season,time,wing,program]=set;
  const person=people[(7*n)%people.length], deputy=people[(5*n+1)%people.length], signatory=people[(11*n+3)%people.length];
  const num=digits(n), caseId=validOrigin?.id||'JP-TRAIN-'+num;
  const code='RDX-'+num, gate='STAFF-'+String((137*n+327)%10000).padStart(4,'0'), cost=14+n%33;
  const form='DRP-'+String((n+119)%991).padStart(3,'0'), alias=kind+'.public@example.invalid';
  const date=new Date(Date.UTC(2029,(n-1)%12,1+(n*7)%27)).toISOString().slice(0,10);
  const event=season+' '+program, listedOfficer=n%3!==0, openLine=n%4===0, publicDirections=n%3!==1;
  const sheets=[
   {name:'Cover sheet & published notice',hint:'Identify the public purpose of this extract. The notice itself has already been approved for display at the public counter.',rows:[
    row('packet','Dossier reference',caseId),row('office','Issuing office',office),row('service','Notice type',service),row('event','Public event title',event),
    row('date','Published date',date),row('signatory',listedOfficer?'Designated signing officer (name printed in public notice)':'Internal checker (name omitted from published notice)',signatory,listedOfficer?'':'I2'),
    row('signature','Original wet-ink signature transcription',person+' / '+form+' / clerk mark','I2'),row('status','Public status',clinical?'Public scheduling information only; no individual records released':'Approved to proceed with published conditions')
   ]},
   {name:'Contacts & premises',hint:'Compare the contact’s role and purpose. An official office contact above a private entry does not make both public.',rows:[
    row('venue','Public venue',venue),row('address','Address of public entrance',address),row('counter','Official inquiry channel',counter+' · '+alias),
    row('privateName',(clinical?'Client name on private scheduling sheet':'Applicant named only on internal attachment'),person,'I2'),row('home',(clinical?'Client home address (not the clinic site)':'Applicant home address (not the event site)'),String(16+n%42)+' Paperleaf Close · private flat '+form,'C1'),
    row('mobile',openLine?'Extra callback line (published public counter rota)':(clinical?'Client personal callback line':'Applicant personal callback line'),openLine?'COUNTER-'+kind.toUpperCase()+'-02':'PB-555-'+num,openLine?'':'C1'),
    row('directions',publicDirections?'Public visitor directions':'Internal contractor route (not public visitor entrance)',publicDirections?'Use the '+wing.toLowerCase()+' entrance during staffed hours.':'Use loading staff tunnel at checkpoint '+form+' only.',publicDirections?'':'A3')
   ]},
   {name:'Staffing, access & inclusion',hint:'A public accessibility feature describes the premises. A personal accommodation describes a specific person. Apply different rules.',rows:[
    row('count',clinical?'Published group places':'Published number of volunteers',3+n%14),row('schedule','Published session slot',time+' · '+wing+' wing'),
    row('roster',clinical?'Group registration names (not published)':'Volunteer names (not published)',person+'; '+deputy+(clinical?' · internal registration ':' · assignment ')+form,'I2'),
    row('gate','Staff-only access credential',gate,'A3'),row('locked','Restricted originals locker','Internal '+wing.toLowerCase()+' cabinet · '+form+' · not a pickup point','A3'),
    row('access','Public accessibility feature',lang[(n-1)%lang.length]),row('personal',(clinical?'Private appointment accommodation for a named client':'Private accessibility arrangement assigned to a named volunteer'),deputy+' · private quiet check-in '+form,'H4')
   ]},
   {name:'Fees, settlement & disposition',hint:'The public price is not the same as the applicant’s private payment information. Leave published totals and lifecycle information readable.',rows:[
    row('fee','Published fee',cost+' petals'),row('aggregate','Public allocation total',(90+n%39)+' petals'),row('ref','Private payer account reference','PAYER-'+num+' / '+person,'F5'),
    row('bank','Private reimbursement destination','PETAL LEDGER PRIVATE '+form+' / '+num,'F5'),row('retention','Public access terms',(clinical?'Public leaflet available at ':'Inspection at ')+counter+' during staffed hours'),
    row('review','Next public review','Reviewed by '+unit+(clinical?' after the next scheduling cycle':' after the published session'))
   ]}
  ];
  return {code,caseId,event,office,n,sheets,origin:validOrigin};
 }
 const fields=c=>c.sheets.flatMap(s=>s.rows.map(r=>({...r,sheet:s.name})));
 const defaultState=()=>({next:1,active:null,history:[]});
 const stateOf=game=>game.redactionDesk??defaultState();
 const savedDraft=(game,record)=>{const s=game.redactionDesk??(game.redactionDesk=defaultState());if(s.active)return false;const n=okNum(s.next)?s.next:1;s.next=n+1;s.active={n,origin:originFor(record),version:2,page:0,marks:{},reviewed:false};return true};
 const issueText={
  exposed:'A restricted line is still visible.',
  over:'This line belongs in the public extract. Remove its blackout.',
  reason:'Choose the applicable policy clause.',
  note:'Add your own short explanation (at least 12 characters).'
 };
 function audit(c,marks){
  const issues=[];
  for(const field of fields(c)){
   const raw=marks?.[field.id],item=raw&&typeof raw==='object'?raw:null;
   if(!field.rule){if(item)issues.push({field,type:'over'});continue;}
   if(!item){issues.push({field,type:'exposed'});continue;}
   if(item.rule!==field.rule)issues.push({field,type:'reason'});
   if(String(item.note??'').trim().length<12)issues.push({field,type:'note'});
  }
  return {ok:issues.length===0,issues};
 }
 function publicCopy(c,marks){
  if(!audit(c,marks).ok)return null;
  // Serialize only safe fields: not source text under masks, not annotations, and no contact/custody metadata.
  return c.sheets.map(s=>({name:s.name,rows:s.rows.map(r=>({label:r.label,value:r.rule?'[WITHHELD]':r.value}))}));
 }
 function finish(game){
  const s=stateOf(game),d=s.active;if(!d)return null;
  const c=make(d.n,d.origin,d.version??1),parts=publicCopy(c,d.marks);
  if(!parts)return null;
  const reasons=Object.fromEntries(fields(c).filter(r=>r.rule).map(r=>[r.id,{rule:r.rule,note:String(d.marks[r.id].note).trim().slice(0,cap)}]));
  const issued={n:d.n,origin:c.origin,version:d.version??1,reasons};s.completedCount=Math.max(Number.isSafeInteger(s.completedCount)&&s.completedCount>=0?s.completedCount:0,new Set(s.history.map(x=>x.n).filter(okNum)).size)+1;s.history=[issued,...s.history].slice(0,limit);s.active=null;
  return issued;
 }
 function filedCopy(c){
  // Issued copies need no private reason log or source values in persistent state.
  return c.sheets.map(s=>({name:s.name,rows:s.rows.map(r=>({label:r.label,value:r.rule?'[WITHHELD]':r.value}))}));
 }
 function copyText(c){
  return ['PETALBROOK CIVIC OFFICE · SIMULATED PUBLIC COPY',c.code+' · '+c.caseId,'Nothing has been sent to an outside recipient.','',...filedCopy(c).flatMap(s=>[s.name,...s.rows.map(r=>r.label+': '+r.value),''])].join('\n');
 }
 const button=(act,txt,cls='secondary',more='')=>'<button type="button" class="'+cls+'" data-jp-rdx="'+act+'" '+more+'>'+txt+'</button>';
 const policyPanel=()=>'<details class="jp-rdx-manual" id="jp-rdx-manual"><summary>Open fictional disclosure policy RD-05</summary><p>Only mask what each clause requires. A similar-looking public line is not a reason to conceal it.</p><dl>'+Object.entries(policy).map(([k,[name,text]])=>'<div><dt>'+k+' · '+name+'</dt><dd>'+text+'</dd></div>').join('')+'</dl></details>';
 const masked=()=>'<span class="jp-rdx-bar" aria-hidden="true"></span><span class="jp-rdx-mask-label">Withheld</span>';
 function journal(c,d){
  const list=fields(c).filter(r=>Object.hasOwn(d.marks,r.id));
  return '<details class="jp-rdx-journal" id="jp-rdx-journal"><summary>Internal reason log ('+list.length+')</summary>'+(list.length?'<ol>'+list.map(r=>'<li><strong>'+esc(r.label)+'</strong><span>'+esc(r.sheet)+' · <span id="jp-rdx-log-'+r.id+'-rule">'+esc(d.marks[r.id].rule||'Choose clause')+'</span></span><span id="jp-rdx-log-'+r.id+'-note">'+esc(d.marks[r.id].note||'Explanation not written yet')+'</span></li>').join('')+'</ol>':'<p>The original stays unchanged. Each blackout adds a row here.</p>')+'</details>';
 }
 function render(game){
  const s=stateOf(game),d=s.active, records=readyRecords(game).filter(originFor).reverse().slice(0,40);
  const heading='<section class="jp-rdx panel" aria-labelledby="jp-rdx-title"><header class="jp-rdx-head"><div class="eyebrow">PETALBROOK PSYCHOLOGY OFFICE · DISCLOSURE</div><h2 id="jp-rdx-title" tabindex="-1">Redaction Desk</h2><p>Prepare a public information copy from fictional psychology office paperwork. Your working originals stay unchanged. No uploads, no outgoing mail, and no timer.</p></header>';
  const list=s.history.length?'<details class="jp-rdx-history" id="jp-rdx-history"><summary>Previously issued copies ('+s.history.length+')</summary><p>Find your latest '+limit+' simulated releases here. Issued copies do not contain the source values behind their masks.</p><ol>'+s.history.map(rec=>{const c=make(rec.n,rec.origin,rec.version??1);return '<li><span><strong>'+esc(c.code)+'</strong> · '+esc(c.caseId)+'<br>'+esc(c.office)+' · '+esc(c.event)+'</span>'+'<span class="jp-rdx-history-actions">'+button('open','Read public copy','text-btn','data-jp-rdx-n="'+c.n+'" aria-label="Read public copy '+esc(c.code)+'"')+(rec.reasons?button('log','Read internal reason log','text-btn','data-jp-rdx-n="'+c.n+'" aria-label="Read internal reason log '+esc(c.code)+'"'):'')+'</span></li>'}).join('')+'</ol></details>':'';
  if(!d)return heading+'<div class="jp-rdx-empty"><div><div class="eyebrow">DISCLOSURE REQUEST TRAY</div><h3>Choose a fictional psychology office extract</h3><p>Practice copies are always available. Or create a new fictional training extract based on the category and reference of a final dispatch. This never republishes your actual notes or signatures.</p>'+button('new','Open next practice request','primary')+'</div>'+
   (records.length?'<div class="jp-rdx-record"><label for="jp-rdx-record">Use a final dispatch as the reference</label><select id="jp-rdx-record">'+records.map(r=>'<option value="'+r.n+'">'+esc(r.id)+' · '+esc((r.psychology===true?clinicalKinds:kinds)[r.category][0])+'</option>').join('')+'</select>'+button('from','Prepare dispatch extract')+'</div>':'<p class="quiet">An archive-based extract becomes available after a dossier’s final dispatch.</p>')+'</div>'+policyPanel()+list+'</section>';
  const c=make(d.n,d.origin,d.version??1), pageNum=Math.min(Math.max(0,Number(d.page)||0),c.sheets.length-1), sheet=c.sheets[pageNum];
  const auditResult=d.reviewed?audit(c,d.marks):null;
  const nav='<nav class="jp-rdx-tabs" aria-label="Redaction sheets">'+c.sheets.map((p,i)=>button('page',String(i+1).padStart(2,'0')+' · '+esc(p.name),'tiny','data-jp-rdx-n="'+i+'"'+(i===pageNum?' aria-current="page"':''))).join('')+'</nav>';
  const rows=sheet.rows.map(r=>{
   const m=d.marks[r.id], isMasked=!!m, id='jp-rdx-'+r.id;
   const opts='<option value="">Choose a policy clause</option>'+Object.entries(policy).map(([k,[label]])=>'<option value="'+k+'" '+(m?.rule===k?'selected':'')+'>'+k+' · '+label+'</option>').join('');
   return '<div class="jp-rdx-line" id="'+id+'" '+(isMasked?'data-blackout':'')+'><div class="jp-rdx-line-copy"><strong>'+esc(r.label)+'</strong><p>'+(isMasked?masked():esc(r.value))+'</p></div>'+
    button('toggle',isMasked?'Undo blackout':'Black out','tiny','data-jp-rdx-field="'+r.id+'" aria-pressed="'+isMasked+'" aria-label="'+(isMasked?'Undo blackout: ':'Black out: ')+esc(r.label)+'"')+
    (isMasked?'<div class="jp-rdx-rationale"><label for="'+id+'-clause">Policy clause for '+esc(r.label)+'</label><small class="jp-choice-help">Match the type of private information to the policy card above, not the general subject of the document.</small><select id="'+id+'-clause" data-jp-rdx-field="'+r.id+'" data-jp-rdx-value="rule">'+opts+'</select><label for="'+id+'-note">Why this line is withheld</label><textarea rows="2" maxlength="'+cap+'" autocomplete="off" id="'+id+'-note" data-jp-rdx-field="'+r.id+'" data-jp-rdx-value="note" placeholder="Use fictional details only. Do not copy the sensitive value.">'+esc(m.note)+'</textarea></div>':'')+'</div>';
  }).join('');
  const feedback=auditResult?'<section class="jp-rdx-review" id="jp-rdx-review" tabindex="-1"><h3>'+(auditResult.ok?'Copy cleared for simulated release':'Copy needs another pass')+'</h3>'+
   (auditResult.ok?'<p>All restricted lines are withheld. Public information remains readable.</p>'+button('issue','Issue public copy (simulation)','primary'):
   '<p>Nothing was issued. Check these lines, or keep working sheet by sheet.</p><ul>'+auditResult.issues.map(({field,type})=>'<li>'+button('jump',esc(field.label),'text-btn','data-jp-rdx-field="'+field.id+'"')+' · '+esc(issueText[type])+'</li>').join('')+'</ul>')+'</section>':'';
  return heading+'<div class="jp-rdx-meta"><div><span class="eyebrow">DISCLOSURE REQUEST · '+esc(c.code)+'</span><h3>'+esc(c.event)+'</h3><p><strong>'+esc(c.caseId)+'</strong> · '+esc(c.office)+'</p></div><span class="pill">'+c.sheets.length+' sheets · '+fields(c).length+' lines</span></div>'+policyPanel()+nav+
   '<section class="jp-rdx-sheet" aria-labelledby="jp-rdx-sheet-title"><header><p class="eyebrow">SHEET '+(pageNum+1)+' OF '+c.sheets.length+'</p><h3 id="jp-rdx-sheet-title" tabindex="-1">'+esc(sheet.name)+'</h3><p>'+esc(sheet.hint)+'</p></header>'+rows+'</section>'+
   journal(c,d)+'<div class="stage-actions jp-rdx-actions">'+button('check','Check draft public copy','primary')+'<span class="quiet">Your draft stays here while you work on other paperwork.</span></div>'+feedback+list+'</section>';
 }
 function showIssued(c,openModal){
  const sections=filedCopy(c).map(s=>'<section><h3>'+esc(s.name)+'</h3><dl>'+s.rows.map(r=>'<div><dt>'+esc(r.label)+'</dt><dd>'+(r.value==='[WITHHELD]'?masked():esc(r.value))+'</dd></div>').join('')+'</dl></section>').join('');
  openModal('Public copy · '+c.code,'<div class="jp-rdx-public"><p class="eyebrow">SIMULATED RELEASE · '+esc(c.caseId)+'</p><p>The public extract contains only approved values. Nothing was sent or uploaded.</p>'+button('download','Download text copy','secondary','data-jp-rdx-n="'+c.n+'"')+sections+'</div>','jp-rdx-dialog');
 }
 function handle(e,{game,save,render:refresh,announce,openModal}){
  if(!['input','change','click'].includes(e.type))return false;
  const t=e.target?.closest?.(e.type==='click'?'button[data-jp-rdx]':'[data-jp-rdx-value]');
  if(!t)return false;
  const s=stateOf(game),d=s.active,act=t.dataset.jpRdx,k=t.dataset.jpRdxField,num=Number(t.dataset.jpRdxN);
  const message=text=>announce?.(text);
  const focus=id=>document.getElementById(id)?.focus();
  const refreshKeepingPanels=()=>{
   const ids=['jp-rdx-manual','jp-rdx-journal','jp-rdx-history'];
   const opened=ids.filter(id=>document.getElementById(id)?.open);
   refresh();
   for(const id of opened){const el=document.getElementById(id);if(el)el.open=true;}
  };
  if(e.type!=='click'){
   if(!d||!Object.hasOwn(d.marks,k))return true;
   const slot=t.dataset.jpRdxValue;
   if(slot==='note'||slot==='rule'){
    d.marks[k][slot]=String(t.value).slice(0,cap);
    const logged=document.getElementById('jp-rdx-log-'+k+'-'+slot);
    if(logged)logged.textContent=d.marks[k][slot]||(slot==='rule'?'Choose clause':'Explanation not written yet');
    if(d.reviewed){d.reviewed=false;document.getElementById('jp-rdx-review')?.remove();}
    save();
   }
   return true;
  }
  if(act==='new'||act==='from'){
   const rec=act==='from'?readyRecords(game).find(x=>x.n===Number(document.getElementById('jp-rdx-record')?.value)):null;
   if(act==='from'&&!originFor(rec))return true;
   if(savedDraft(game,rec)){save();refreshKeepingPanels();focus('jp-rdx-title');message('Fictional disclosure request opened.');}
   return true;
  }
  if(act==='open'||act==='download'||act==='log'){
   const issued=s.history.find(x=>x.n===num);if(!issued)return true;
   const c=make(issued.n,issued.origin,issued.version??1);
   if(act==='open')showIssued(c,openModal);
   else if(act==='log'){
    const rows=fields(c).filter(r=>issued.reasons&&Object.hasOwn(issued.reasons,r.id)).map(r=>{
     const note=issued.reasons[r.id];return '<div><dt>'+esc(r.label)+'</dt><dd>'+esc(r.sheet)+' · '+esc(note.rule)+'</dd><dd>'+esc(note.note)+'</dd></div>';
    }).join('');
    openModal('Internal reason log · '+c.code,'<div class="jp-rdx-public"><p>This register is only for the fictional bureau. No explanations are printed on public copies.</p><dl>'+rows+'</dl></div>','jp-rdx-dialog');
   }else{
    const url=URL.createObjectURL(new Blob([copyText(c)],{type:'text/plain;charset=utf-8'}));
    const a=document.createElement('a');a.href=url;a.download=c.code+'-public-copy.txt';document.body.appendChild(a);a.click();a.remove();
    setTimeout(()=>URL.revokeObjectURL(url),2000);
   }
   return true;
  }
  if(!d)return true;
  const c=make(d.n,d.origin,d.version??1);
  if(act==='page'||act==='jump'){
   const p=act==='page'?num:c.sheets.findIndex(s=>s.rows.some(r=>r.id===k));
   if(!Number.isInteger(p)||p<0||p>=c.sheets.length)return true;
   d.page=p;save();refreshKeepingPanels();focus('jp-rdx-sheet-title');
   if(act==='jump')document.getElementById('jp-rdx-'+k)?.querySelector('button')?.focus();return true;
  }
  if(act==='toggle'&&fields(c).some(r=>r.id===k)){
   const was=Object.hasOwn(d.marks,k);
   if(was)delete d.marks[k];else d.marks[k]={rule:'',note:''};
   d.reviewed=false;save();refreshKeepingPanels();
   if(was)document.getElementById('jp-rdx-'+k)?.querySelector('button')?.focus();
   else focus('jp-rdx-'+k+'-clause');
   message(was?'Blackout removed.':'Line blacked out. Choose a policy clause and add a reason.');
   return true;
  }
  if(act==='check'){d.reviewed=true;save();refreshKeepingPanels();focus('jp-rdx-review');return true;}
  if(act==='issue'){
   if(!d.reviewed||!audit(c,d.marks).ok)return true;
   if(finish(game)){save();refreshKeepingPanels();showIssued(c,openModal);message('The safe public copy was recorded. Nothing went outside the game.');}
   return true;
  }
  return true;
 }
 return {make,policy,fields,readyRecords,savedDraft,audit,publicCopy,finish,filedCopy,copyText,render,handle};
});
