/* Worked examples are generated from authored cases after filing. No network or AI grading. */
(function(root,factory){
 const api=factory();
 if(typeof module==='object'&&module.exports)module.exports=api;else root.JPWorkedReview=api;
})(globalThis,function(){
 'use strict';
 const esc=s=>String(s??'').replace(/[<>&"']/g,k=>({'<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;',"'":'&#39;'}[k]));
 const text=x=>x===true?'Confirmed':x===false?'Not confirmed':String(x??'').trim()||'Not recorded';
 const row=(id,label,yours,model,{hint='',free=false}={})=>({id,label,yours,model,hint,free});
 const section=(id,title,rows,description='')=>({id,title,rows,description});
 const keyOK=k=>/^(?:prime:[1-9]\d*|classic:\d+-\d+)$/.test(String(k));
 const rowOK=k=>/^[\w-]{1,100}$/.test(String(k));
 const grades=[['','Not graded'],['2','2 · Meets the goal'],['1','1 · Partly meets the goal'],['0','0 · Needs another pass']];
 const validGrade=v=>v==='0'||v==='1'||v==='2';
 const book=s=>s?.workedReviews&&typeof s.workedReviews==='object'&&!Array.isArray(s.workedReviews)?s.workedReviews:{};
 const stateFor=(g,key)=>keyOK(key)&&Object.hasOwn(book(g),key)?book(g)[key]??{}:{};
 function edit(g,key,id,mode,value){
  if(!keyOK(key)||!rowOK(id)||!['grade','note'].includes(mode))return false;
  if(mode==='grade'&&value!==''&&!validGrade(value))return false;
  const prev=stateFor(g,key), item=Object.hasOwn(prev,id)?prev[id]:{};
  const next=mode==='note'?String(value??'').slice(0,1200):value;
  if((item?.[mode]??'')===next)return false;
  const entries={...prev,[id]:{...item,[mode]:next}};
  if(!entries[id].note&&!validGrade(entries[id].grade))delete entries[id];
  const reviews={...book(g)};
  if(Object.keys(entries).length)reviews[key]=entries;else delete reviews[key];
  g.workedReviews=reviews;
  return true;
 }
 function total(model,g,key){
  const stored=stateFor(g,key);
  const items=model.flatMap(g=>g.rows).filter(x=>x.free);
  const graded=items.map(x=>stored[x.id]?.grade).filter(validGrade);
  const points=graded.reduce((a,x)=>a+Number(x),0);
  return {graded:graded.length,all:items.length,points,max:2*graded.length};
 }
 const status=(model,g,key)=>{
  const t=total(model,g,key);
  return t.graded?t.points+' / '+t.max+' points · '+t.graded+' of '+t.all+' written fields self-graded.':'No self-grades yet · '+t.all+' written fields available.';
 };
 function render(model,g,key,caption){
  if(!keyOK(key))return '';
  const stored=stateFor(g,key);
  return '<section class="jp-worked" data-worked-entry="'+esc(key)+'"><header class="jp-worked-head"><p class="eyebrow">OPTIONAL · YOUR PRIVATE REVIEW COPY</p><p><strong>'+esc(caption)+'</strong></p><p>Compare your filed work with one worked example. There isn’t one correct wording. Add notes or grade the written fields you want to review; this never edits the original, changes acceptance, or affects achievements.</p><p class="jp-worked-total" id="jp-worked-total" role="status">'+esc(status(model,g,key))+'</p></header>'+
   model.map(s=>'<details class="jp-worked-section" '+(s.id==='memo'?'open':'')+'><summary><strong>'+esc(s.title)+'</strong><span>'+s.rows.length+(s.rows.length===1?' item':' items')+'</span></summary>'+(s.description?'<p class="jp-worked-help">'+esc(s.description)+'</p>':'')+s.rows.map(r=>{
    const v=stored[r.id]??{},uid='jr-'+r.id;
    return '<article class="jp-worked-row" aria-labelledby="'+uid+'"><h3 id="'+uid+'">'+esc(r.label)+'</h3><div class="jp-worked-pair"><div><h4>Your filed work</h4><p>'+esc(text(r.yours))+'</p></div><div><h4>'+(r.free?'One worked answer':'Reference answer')+'</h4><p>'+esc(text(r.model))+'</p></div></div>'+
     (r.hint?'<p class="jp-worked-hint">'+(r.free?'<strong>What to look for:</strong> ':'')+esc(r.hint)+'</p>':'')+
     '<div class="jp-worked-controls"><label for="'+uid+'-note">My review note <span class="sr">for '+esc(r.label)+'</span></label><textarea rows="2" maxlength="1200" id="'+uid+'-note" data-worked-note="'+esc(r.id)+'" placeholder="What did I catch or miss?">'+esc(v.note??'')+'</textarea>'+
     (r.free?'<label for="'+uid+'-grade">My self-grade <span class="sr">for '+esc(r.label)+'</span></label><select data-worked-grade="'+esc(r.id)+'" id="'+uid+'-grade">'+grades.map(([k,l])=>'<option value="'+k+'" '+((v.grade??'')===k?'selected':'')+'>'+l+'</option>').join('')+'</select>':'')+'</div></article>';
   }).join('')+'</details>').join('')+'</section>';
 }
 const button=(key,label='Compare worked answers')=>keyOK(key)?'<button type="button" class="secondary" data-worked-open="'+esc(key)+'">'+esc(label)+'</button>':'';
 const quote=s=>'“'+text(s)+'”';
 const disposition=v=>v==='release'?'Release for processing':'Return for corrections';
 const severity={routine:'Routine',important:'Important',blocking:'Blocking'};
 const issue=(G,k)=>G.issueTypes[k]??k??'Not classified';
 const closeLabels={
  custody:'Describe where the original is now and where the permanent copy belongs.',
  evidence:'Cite documents or boxes and explain how they support the decision.',
  findings:'State the verified result and do not infer missing facts.',
  actions:'Write the work in chronological order.',
  advice:'Name the correction requested or why another correction was unnecessary.',
  owner:'Identify a role or receiving desk.',
  follow:'State the next action and reference, or say why there is no further action.',
  exceptions:'State a real limitation or name what was checked.',
  retention:'Say where the original stays and include its retrieval reference.'
 };
 function prime(c,r,g,{G,B,DX,Study,Close,fields,pairs,labels}){
  const memo=r.memo??{},pins=r.pins??{}, by=new Map(c.pages.flatMap(p=>p.lines.map(l=>[l.key,{line:l,p}]))), vals=B.values(c);
  const allPairs=new Map(pairs.map(p=>[p[0],p]));
  const discrepancies=Object.entries(c.answers).map(([k,a])=>{
   const p=by.get(k), pair=allPairs.get(k);
   return {id:k,x:a,title:pair?.[2]??p?.line.label??k,file:p?.p.name??'Applicant packet',ref:pair?.[6]??'Filed desk reference',found:a.found??pair?.[3],expected:a.want??a.correct??pair?.[4]};
  });
  const first=discrepancies[0], route=c.route, correct=discrepancies.length?'corrections':'release';
  const compact=discrepancies.slice(0,4).map(x=>x.title+': '+quote(x.found)+' should be '+quote(x.expected)).join('; ');
  const confirmed=pairs.filter(p=>p[5]).slice(0,2);
  const citation=first?first.file+' / '+first.title+' compared with '+first.ref+'. The packet shows '+quote(first.found)+'; the accepted reference is '+quote(first.expected)+'.':
   (confirmed.map(p=>p[2]+' matched the '+p[6]+' check ('+text(p[3])+').').join(' ')||'The submitted record matched the authoritative register; no mismatch was verified.');
  const sample={
   findings:first?'I verified '+discrepancies.length+' discrepanc'+(discrepancies.length===1?'y':'ies')+'. '+compact+'.'+(discrepancies.length>4?' The remaining items are listed individually in the error log.':''):
    'No discrepancy was verified against the desk records. '+citation,
   advice:first?'Return the packet for correction. Replace '+quote(first.found)+' with '+quote(first.expected)+' on '+first.file+' ('+first.title+'). '+first.x.reason+' Correct the other verified items listed in the error log before resubmitting.':
    'Release for processing. The submitted values and supporting paperwork match the verified desk records. No administrative correction is requested.',
   follow:first?'Ask '+route.team+' to send a corrected copy referencing '+c.id+'. Keep the original and the annotated review together, and verify any replacements against the signed references when they return.':
    'Send the clean packet to '+route.recipient+' at '+route.team+'. Retain the desk reference copies and file the original under '+c.cat.name+'.',
   linked:'For '+c.id+', reconcile the affected rows against the linked signed file. The approved location is '+text(vals.linkedVenue)+'. Use amendment '+text(vals.linkedAmendment)+', effective '+text(vals.linkedEffective)+'. '+citation,
   policy:c.diagnostic?'Check '+text(vals.dxConsent)+' and the authorized copy scope ('+text(vals.dxPermission)+'). Keep the signed evidence and countersignature '+text(vals.dxSignoff)+' at the desk. Restrict the transfer to '+route.team+' through '+text(vals.dxHold)+'. '+(first?'Request the documented corrections first.':'The administrative record is ready for its restricted handoff.'):
    'Apply '+text(vals.circularIssue)+', effective '+text(vals.circularEffective)+', to the intake date on the file. The signed issue and any permitted carry-over control this packet. Record the review deadline as '+text(vals.circularReviewBy)+'. '+citation
  };
  if(c.ruling){
   const story=c.clinicalStory,q=c.study??[], answer=k=>{const x=q.find(y=>y.id===k);return x?.choices[x.correct];};
   const s2=c.pages.find(p=>p.id==='dx-day-log'),s3=c.pages.find(p=>p.id==='dx-observation'),s4=c.pages.find(p=>p.id==='dx-control');
   const lines=p=>p?.lines.map(x=>x.label+': '+x.value).join('; ');
   sample.dxSupport=story?'F-2 records '+story.timing+' Daily impact: '+story.impact+' F-3 records '+story.observation+
    (answer('dxPrinciple')?' The relevant principle is '+answer('dxPrinciple')+'.':''):
    'F-2 records '+lines(s2)+'. F-3 records '+lines(s3)+'. I used both with the game’s manual rather than assuming a conclusion from the interview alone.';
   sample.dxDifferential=story?'F-4: '+story.comparison+' '+story.medical+(answer('dxContrast')?' The decisive comparison was: '+answer('dxContrast')+'.':''):
    'F-4 records '+lines(s4)+'. I checked whether the alternate explanation or the record’s limits changed what the signed observation could support.';
   sample.dxNext=c.ruling==='defer'?'Defer the fictional opinion and keep this record unresolved. Ask the assessment team to clarify the limits in F-4'+(story?' ('+story.verified.toLowerCase()+')':'')+' before accepting a conclusion.':
    ['none','dsm-none'].includes(c.ruling)?'Record that none of the listed choices is supported by this packet. Retain the reasons and limitations in the internal file; this does not rule out concerns outside the choices.':
    'File the in-game opinion ('+DX.rulingLabel(c.ruling)+') with F-2, F-3 and F-4 cited. Keep the report inside the restricted records handoff. This example does not recommend any treatment.';
  }
  const hints={
   findings:'Say what you found, where you found it, and which reference supports it.',
   advice:'State the corrections or why release is justified. Be specific enough for the next clerk to act.',
   follow:'Name who acts next, what they do, and what the desk retains.',
   linked:'Tie the result to the governing linked record and its date or amendment.',
   policy:c.diagnostic?'Keep the paperwork decision separate from the fictional diagnostic opinion.':'Identify the signed issue, effective date, and any exception or deadline.',
   dxSupport:'Cite at least two different evidence sheets and connect their observations to your decision.',
   dxDifferential:'Say which competing explanation you considered, and what supports or weakens it.',
   dxNext:'Record a fictional next step or what still needs clarifying. Don’t write real care instructions.'
  };
  const handwritten=Object.entries(sample).filter(([k])=>['findings','advice','follow'].includes(k)||
   (k==='linked'&&c.linked)||(k==='policy'&&(c.circulars||c.diagnostic))||(k.startsWith('dx')&&c.ruling));
  const memoRows=handwritten.map(([k,example])=>row('memo-'+k,labels(k),memo[k],example,{free:true,hint:hints[k]}));
  if(c.ruling)memoRows.push(row('memo-dxRuling','Fictional diagnostic conclusion',DX.rulingLabel(memo.dxRuling),DX.rulingLabel(c.ruling),{hint:'This answer belongs to the fictional case, not a screening or assessment result.'}));
  for(const q of c.study??[])memoRows.push(row('study-'+q.id,Study.label(q.id),Study.value(c,memo,q.id),q.choices[q.correct]));
  memoRows.push(row('memo-outcome','Paperwork disposition',memo.outcome?disposition(memo.outcome):null,disposition(correct)));
  const pages=c.pages.map((p,i)=>(i+1)+'. '+p.name);
  const junk=(c.packet??[]).filter(p=>p.kind!=='source');
  const inverted=(c.packet??[]).filter(p=>p.kind==='source'&&p.angle);
  const cleanup=[
   row('category','Folder category',r.categoryName??G.categories.find(x=>x.key===r.category)?.name,c.cat.name),
   row('discard','Recycle non-source sheets','No non-source sheets in the accepted scan',junk.length?junk.map(p=>p.kind==='blank'?'Blank separator':'Duplicate: '+(c.pages.find(x=>x.id===p.src)?.name??p.src)).join('\n'):'No non-source sheets in this version.'),
   row('rotate','Restore upright orientation','The scanner accepted every source sheet as upright',inverted.length?inverted.map(p=>c.pages.find(x=>x.id===p.src)?.name??p.src).join('\n'):'All source sheets started upright.'),
   row('order','Source sheet order','The scanner accepted the numbered order shown here',pages.join('\n'))
  ];
  const comparisonKeys=new Set(pairs.map(p=>p[0]));
  const checkRows=[...pairs,...discrepancies.filter(x=>!comparisonKeys.has(x.id)).map(x=>[x.id,'',x.title,x.found,x.expected,false,x.ref])].map(([k,,title,submitted,expected,same,ref])=>{
   const a=c.answers[k], mark=pins[k], expectedKind=a?issue(G,a.kind):'No mark';
   const free=Boolean(a);
   return row('check-'+k,title,
    (mark?issue(G,mark.type)+' · '+(severity[mark.severity]??'No severity saved')+'\nYour note: '+text(mark.note):'Left unmarked')+'\nPacket: '+text(submitted),
    expectedKind+'\n'+(same?'Reference/check: ':'Expected: ')+text(expected)+(a?'\nExample note: '+a.reason+' Packet: '+quote(a.found??submitted)+'; approved: '+quote(a.want??a.correct??expected)+'.':'\nThe submitted value passes this check.'),
    {free,hint:free?'If you wrote a note, compare whether it identifies the exact problem and cites the supporting evidence. The issue type is checked separately. Evidence: '+ref:ref});
  });
  const worksheet=fields.map(([id,label,hint])=>row('worksheet-'+id,label,r.verify?.[id],id==='sourceNote'?citation:vals[id],{free:id==='sourceNote',hint:id==='sourceNote'?'Cite a specific document and line, then say what the comparison established.':hint}));
  const routeRows=G.routeFields.map(([k,l])=>row('route-'+k,l,r.route?.[k],route[k]));
  routeRows.push(row('scan','Scanner and pages',r.scan?r.scan.id+' · '+r.scan.pages+' pages':null,c.pages.length+' source sheets + 2 outgoing forms'+(discrepancies.length?' + 1 error log':'')+' = '+(c.pages.length+2+Number(discrepancies.length>0))+' pages.'));
  routeRows.push(row('sign','Signatures and clerk details',r.signer?.desk?'Clerk desk: '+r.signer.desk+' · Both sheets were signed.':'Accepted; clerk details and ink may not be retained in cloud saves.','Use any fictional clerk name/desk and draw your own ink on both sheets. There is no model signature to copy.'));
  routeRows.push(row('dispatch-note','Dispatch note (optional)',r.dispatch,correct==='release'?'Clean packet for '+route.team+'. File under '+c.id+' and retain the desk references.':'Correction return for '+c.id+'. See attached error log and supervisor memo for the required changes.',{free:true,hint:'Optional. A useful note adds concise handoff context without repeating every field.'}));
  const model=[section('memo','Supervisor memo & clinical reasoning',memoRows),
   section('cleanup','Sort & tidy',cleanup,'Older records do not store the original drag or rotation actions. This shows the clean state verified at dispatch.'),
   section('checks','Checks, marks & annotation notes',checkRows),
   section('verify','Verification worksheet',worksheet),
   section('routing','Signatures, scan & routing',routeRows)];
  const closing=g.closingLogbook?.[r.n];
  if(closing?.completedAt&&closing.values?.attested===true){
   const x=Close.expectedValues(r,c), e=closing.values, filing=g.physicalFiling;
   const location=filing?.filed?.includes(r.n)?'The original is filed in '+c.cat.name+'.':'The original is on the filing list for '+c.cat.name+'.';
   const examples={
    custody:location+' Keep restricted references at the desk and record any cross-reference separately.',
    evidence:citation,findings:sample.findings,actions:'Compared the source sheets, documented checks and marks, signed both forms, and scanned the packet to '+route.team+' under receipt '+r.receipt+'.',
    advice:sample.advice,owner:route.team,follow:sample.follow,
    exceptions:c.ruling==='defer'?'The fictional diagnostic opinion remains deferred. Record the documented evidence gap and leave it open for the receiving desk.':
     first?'Retain the correction history, including '+first.title+', with the final version.':
      'No administrative mismatch remains in this packet; the copy permissions and custody restrictions still apply.',
    retention:location+' Retain the dispatch record and desk references indexed to '+c.id+' / '+r.receipt+'.',attested:'Confirmed after comparing the entry with this receipt.'
   };
   model.push(section('logbook','Completed Closing Logbook',Close.fields.map(([id,label,hint,type])=>row('close-'+id,label,id==='outcome'?disposition(e[id]):e[id],id==='outcome'?disposition(x[id]):x[id]??examples[id],{free:type==='long'||id==='owner',hint:closeLabels[id]??hint}))));
  }
  return model;
 }
 function classic(c,r,JP){
  const rules=JP.rules(c), expected=rules.filter(x=>x.broken);
  const issueRows=rules.map(x=>row('classic-'+x.key,x.label,r.issues.includes(x.key)?'Marked': 'Not marked',
   (x.broken?'Mark this issue.':'Leave unmarked.')+' '+x.detail,{hint:x.rule}));
  const note=expected.length?'Return the form. '+expected.map(x=>x.label+': '+x.detail).join('; ')+'. Ask for the mismatched entries to be corrected before accepting the form.':
   'Approve the form. The registry name/ID, date window, assigned detail, allowance and attachment all satisfy the rules.';
  return [section('memo','Stamp & case notes',[
   row('classic-note','Case notes (optional)',r.note,note,{free:true,hint:'If you wrote a note, check that it captures the disposition and names the exact evidence or correction.'}),
   row('classic-stamp','Stamp',r.stamp==='approve'?'Approve':'Return',expected.length?'Return':'Approve')
  ]),section('checks','Application and registry checks',issueRows)];
 }
 return {button,render,prime,classic,edit,total,status,keyOK};
});
