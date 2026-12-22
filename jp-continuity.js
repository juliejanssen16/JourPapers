/* Private simulation-only boards, correspondence, and dated follow-ups. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.JPContinuity=api;})(globalThis,function(){
 'use strict';
 const esc=v=>String(v??'').replace(/[<>&"']/g,k=>({'<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;',"'":'&#39;'}[k]));
 const strip=(v,n)=>String(v??'').trim().slice(0,n);
 const safeN=n=>Number.isSafeInteger(n)&&n>0;
 const options=[['supports','Supports — agrees with the other source'],['conflicts','Conflicts with — contradicts the other source'],['unclear','Still unclear — not enough evidence to connect them']];
 const requestTypes=[['timeline','Dated history or timeline'],['collateral','Signed independent account'],['medical','Medical or medication review'],['learning','School or assessment record']];
 const requestLabel=id=>requestTypes.find(x=>x[0]===id)?.[1];
 const moves=[['maintain','Keep the original opinion — still supported'],['revise','Revise the original opinion — a different conclusion is now supported'],['defer','Defer — the added record leaves the evidence unresolved']];
 const moveLabel=v=>moves.find(x=>x[0]===v)?.[1];
 const state=g=>g.continuity??={boards:{},requests:{},followups:{}};
 const board=(g,n)=>g.continuity?.boards?.[n]??{pins:[],links:[],next:1};
 function editBoard(g,n){const s=state(g);return s.boards[n]??={pins:[],links:[],next:1};}
 function pick(c,pageId,part){
  const p=[...c.pages,...c.refs].find(x=>x.id===pageId);
  if(!p||typeof part!=='string')return null;
  let title='',quote='';
  if(part==='intro'){title='Overview';quote=p.intro;}
  else if(part.startsWith('p-')){
   const i=Number(part.slice(2));if(!Number.isSafeInteger(i)||i<0)return null;
   title='Paragraph '+(i+1);quote=p.p[i];
  }else if(part.startsWith('l-')){
   const l=p.lines.find(x=>x.key===part.slice(2));
   if(l){title=l.label;quote=l.value;}
  }
  return quote?{page:p.id,part,title:strip(title,140),sheet:strip(p.name,170),quote:strip(quote,1500)}:null;
 }
 function pin(g,c,pageId,part){
  const item=pick(c,pageId,part);if(!item||!safeN(c.n))return false;
  const b=editBoard(g,c.n);
  if(b.pins.length>=36||b.pins.some(p=>p.page===pageId&&p.part===part))return false;
  b.pins.push({id:b.next++,...item});return true;
 }
 function unpin(g,n,id){
  const b=board(g,n),size=b.pins.length;
  if(!safeN(id)||!b.pins.some(x=>x.id===id))return false;
  b.pins=b.pins.filter(x=>x.id!==id);b.links=b.links.filter(x=>x.from!==id&&x.to!==id);
  return size>b.pins.length;
 }
 function link(g,n,{from,to,kind,note}){
  const b=board(g,n);
  if(!safeN(from)||!safeN(to)||from===to||!options.some(x=>x[0]===kind)||
   !b.pins.some(x=>x.id===from)||!b.pins.some(x=>x.id===to)||b.links.length>=40)return false;
  const old=b.links.find(x=>x.from===from&&x.to===to&&x.kind===kind);
  if(old){old.note=strip(note,600);return true;}
  b.links.push({id:b.next++,from,to,kind,note:strip(note,600)});return true;
 }
 const unlink=(g,n,id)=>{const b=board(g,n);if(!b.links.some(x=>x.id===id))return false;b.links=b.links.filter(x=>x.id!==id);return true;};
 const cite=p=>p.sheet+' · '+p.title+' — “'+strip(p.quote,200)+(p.quote.length>200?'…':'')+'”';
 function selectedCitations(g,n,ids){
  const selected=new Set(ids);
  return board(g,n).pins.filter(p=>selected.has(p.id)).map(cite).join('\n');
 }
 const size=g=>g.history.length;
 const root=c=>c.revision?.rootN??c.n;
 const requestKey=(c,t)=>root(c)+':'+t;
 function request(g,c,{type,doc,reason}){
  if(!c.dsm||!requestLabel(type)||!safeN(c.n))return {error:'Choose a document type for a fictional diagnostic dossier.'};
  const key=requestKey(c,type), d=strip(doc,150), r=strip(reason,800);
  if(d.length<8||r.length<25)return {error:'Name the exact record and explain what question it would help answer.'};
  const s=state(g);
  if(Object.hasOwn(s.requests,key))return {error:'That type of evidence is already logged for this case. Check Correspondence.'};
  s.requests[key]={key,n:c.n,root:root(c),type,doc:d,reason:r,receipt:'ER-'+String(root(c)).padStart(5,'0')+'-'+(requestTypes.findIndex(x=>x[0]===type)+1),due:size(g)+2};
  return {ok:true,entry:s.requests[key]};
 }
 const requestProgress=(g,r)=>Math.max(0,r.due-size(g));
 const subjectFollow={
  'Earlier onset and persistence are not yet established':{kind:'timeline',answer:'dsm-social',title:'Earlier diary authenticated',parts:[
   'Archives found the original dated diary. Across eight months, the client repeatedly skipped ordinary group activities or remained silent because others might judge their shaking. The earlier messages document the same feared outcome, not just being quiet in meetings.',
   'The signed review links those entries to missed responsibilities and confirms the pattern beyond the few weeks initially verified. It records no unexplained recurring attacks outside the feared interactions and no single-object explanation.']},
  'Education and testing history incomplete':{kind:'learning',answer:'dsm-math',title:'Prior school records and a comparable assessment',parts:[
   'The school returned attendance records and work samples showing adequate, consistent instruction. Reading in a familiar language, with an appropriate format, was within expectations. Number comparison, arithmetic facts and untimed calculations remained difficult.',
   'The difficulty was recorded during school years and remained markedly below age expectations after two terms of documented, targeted mathematics support. The same issue affected practical tasks. The signed assessment did not find a better explanation in language, vision, hearing, or missed teaching.']},
  'Early history incomplete':{kind:'collateral',answer:'defer',title:'Developmental interview, partial return',parts:[
   'An authorized informant describes difficulty participating when group rules or expectations were implied rather than made explicit. The description suggests an earlier pattern, but does not establish how the client interpreted nonverbal signals or navigated relationships across settings.',
   'The informant could confirm sound sensitivity but not whether another restricted or repetitive pattern was present. A school observer could not be contacted. The new report adds useful history but leaves a material part of the developmental assessment open.']},
  'Medical review pending':{kind:'medical',answer:'dsm-panic',title:'Medical review and episode chronology',parts:[
   'The medical reviewer signed a case-specific addendum. The episodes were recorded before the medication change and across unrelated calm settings. The review found no better medical, medication or substance explanation in this fictional file.',
   'The diary records multiple unexpected episodes that rose abruptly with pounding heart, sweating, shaking and dizziness. The client described more than a month of concern and routine changes to avoid another attack. The fear was not confined to one cue or a concern about judgment.']},
  'Signed accounts conflict on the main feared outcome':{kind:'collateral',answer:'dsm-phobia',title:'Independent clarification of the feared situation',parts:[
   'A signed clarification compared the same room empty, the same room occupied, and an open work area where other people could observe. The client described intense immediate fear of the enclosed room even alone. They worked in the open area without persistent fear of evaluation.',
   'Earlier logs verified substantially more than six months of avoidance and missed work sessions. The affected room posed no documented unusual hazard. The clarification did not identify a broader pattern of escape or help concerns, or repeated attacks outside the feared setting.']},
  'Timeline and differential unresolved':{kind:'medical',answer:'defer',title:'Partial follow-up and medication chronology',parts:[
   'A signed follow-up places the first reported perceptual change close to a period of sleep disruption and low mood. The interviewed clinician could not verify whether similar symptoms had occurred earlier or outside that period.',
   'The medical material is still partial. The client’s difficulties are documented and warrant fictional follow-up, but the timeline does not establish an enduring psychotic or distinct mood pattern, and a plausible alternative remains open.']}
 };
 const reviewReturn=[
  ['Status confirmed','The team reviewed the original sources and a new follow-up note. The new record corroborates the earlier timeline and practical effects; it does not identify a new conflicting pattern or a better explanation.'],
  ['Relevant evidence under review','A signed follow-up identifies a discrepancy in the source used to establish the defining pattern. The newest note is not verified enough to replace the earlier evidence, and the receiving team cannot confirm the material distinction yet.']
 ];
 function continuation(c,r){
  const original=r?.memo?.dxRuling;
  if(!c.dsm||!original)return null;
  const story=c.clinicalStory??{}, specific=subjectFollow[story.verified];
  let title,parts,answer;
  if(original==='defer'&&specific){({title,parts,answer}=specific);}
  else if(original!=='dsm-none'&&original!=='defer'&&root(c)%4===0){
   title=reviewReturn[1][0];answer='defer';
   const boundary={
    'dsm-panic':'The two attacks previously classified as unexpected may both have occurred during the same specific feared situation. The original source and the new diary disagree about their cues.',
    'dsm-social':'The newer account describes documented threats in the same interactions previously recorded as ordinary. It is not clear whether the fear was present in comparable, safer situations.',
    'dsm-phobia':'A later signed note describes a wider pattern of fear of being unable to get help in several settings. The earlier note described fear limited to the object or situation. The team has not reconciled them.',
    'dsm-adhd':'The school note that anchored childhood onset was corrected: it combined an undated observation with a later entry. Whether symptoms were already present before age 12 is unresolved.',
    'dsm-autism':'One report relied on a secondhand developmental summary that the source has now challenged. Which social-communication and routine patterns were present early cannot yet be independently confirmed.',
    'dsm-reading':'The assessment team found the reading sample was administered in a less familiar language than documented. A comparable assessment in the client’s familiar language has not been signed.',
    'dsm-math':'Some prior records counted general classroom instruction as an individual targeted intervention. The timing and content of the documented support are being checked.',
    'dsm-depression':'An authorized informant described a past period of increased activity and markedly reduced need for sleep. The earlier mood history did not have this information. A structured clarification remains open.',
    'dsm-did':'The new records place some gaps near periods of severe sleep disruption. It is not yet documented whether the same pattern occurred independently of that change.',
    'dsm-schizophrenia':'A signed follow-up dates significant mood symptoms closer to the psychotic symptoms than the first timeline did. The chart does not resolve whether active symptoms also occurred independently of mood episodes.'
   };
   parts=[boundary[original]??reviewReturn[1][1],'The follow-up provides a specific reason to reopen the opinion, not enough to assign a different diagnosis. Request a verified clarification of the point above.'];
  }else{
   title=reviewReturn[0][0];answer=original;
   parts=[reviewReturn[0][1],'The follow-up records: '+(story.impact??'the prior effect on day-to-day activities')+' Reviewers separated this from facts already verified in the original.', 'The updated record does not change the earlier conclusion. State the reason and the limits rather than treating a second note as proof by itself.'];
  }
  const course=Number.isFinite(r.sentAt)?r.sentAt:0;
  let date;try{date=new Date(course+21*86400000).toISOString().slice(0,10);}catch{date='Follow-up week 3';}
  return {id:'FU-'+String(root(c)).padStart(5,'0'),date,title,parts,answer,decision:answer===original?'maintain':answer==='defer'?'defer':'revise'};
 }
 function schedule(g,c,r,hasFollow=false){
  if(hasFollow||!c.dsm||!r.memo?.dxRuling||!safeN(c.n))return null;
  const rt=root(c), s=state(g);
  if(s.followups[rt])return null;
  const slot={root:rt,n:c.n,due:size(g)+3,seen:false,fields:{},lodged:null};
  s.followups[rt]=slot;return slot;
 }
 function requestReply(c,req){
  const s=c.clinicalStory??{}, add=subjectFollow[s.verified];
  if(add?.kind===req.type)return {title:add.title,parts:[...add.parts,'Filed as later correspondence. These facts were not available when the original packet was assessed. They do not change the answer key for the original version.']};
  const lines={
   timeline:['The office sent the most recent signed timeline: '+(s.timing??'no new dates verified')+'.','The search did not produce an earlier authenticated timeline beyond this entry. Do not treat a date that was copied from an unsigned draft as confirmed.'],
   collateral:['The signed account records: '+(s.observation??'no new independent account verified'), 'The team did not release any source beyond the permissions on file. The note can support a citation, but it does not fill every gap in the previous record.'],
   medical:[s.medical??'No new medical review was authorized for this dossier.', 'Use only what is signed in this fictional reply. A pending review has not ruled anything out.'],
   learning:[s.verified==='Education and testing history incomplete'?'No complete school archive was returned yet.':'The records desk found no additional schooling or standardized assessment document beyond the authorized packet.', 'Do not treat a missing test report as a negative result or assume access to appropriate instruction.']
  };
  return {title:requestLabel(req.type),parts:lines[req.type]??[]};
 }
 const inbox=g=>{
  const s=g.continuity??{},req=Object.values(s.requests??{}),fu=Object.values(s.followups??{});
  return {requests:req,followups:fu,ready:req.filter(r=>!r.seen&&!requestProgress(g,r)).length+fu.filter(r=>!r.seen&&!r.lodged&&r.due<=size(g)).length};
 };
 const addKeys=['decision','opinion','evidence','reason','handoff','attest'];
 function draftAdd(slot,key,value){
  if(slot.lodged||!addKeys.includes(key))return false;
  slot.fields[key]=key==='attest'?value===true:strip(value,key==='decision'||key==='opinion'?60:1100);
  return true;
 }
 function lodge(g,slot,c,r){
  if(slot.lodged||slot.due>size(g))return {error:'That addendum is not open for editing.'};
  const expected=continuation(c,r), f=slot.fields;
  if(!expected)return {error:'The original filed opinion is not available.'};
  if(!f.attest||['evidence','reason','handoff'].some(x=>f[x]?.length<25||!f[x]))return {error:'Complete all three notes and attest using fictional details.'};
  if(!String(f.evidence).toUpperCase().includes(expected.id))return {error:'Cite the new sheet ID '+expected.id+' in your New evidence note.'};
  if(f.decision!==expected.decision||f.opinion!==expected.answer)return {error:'Recheck whether the new source maintains, changes, or leaves the opinion unresolved. Compare it with the original and the Psych Wiki.'};
  slot.lodged={...f,date:expected.date};slot.seen=true;return {ok:true};
 }
 const btn=(act,label,value='',cls='secondary')=>'<button type="button" class="'+cls+'" data-jp-ct="'+act+'" data-ct-value="'+esc(value)+'">'+esc(label)+'</button>';
 function nav(g,c,archived=false){
  const b=board(g,c.n);
  return '<div class="jp-ct-actions">'+btn('board','Evidence board'+(b.pins.length?' ('+b.pins.length+')':''),c.n)+
   (c.dsm?btn('request','Request evidence',c.n):'')+(archived&&c.dsm?btn('inbox','Correspondence & follow-ups'):'')+'</div>';
 }
 function pinButton(c,page,part,g){
  const source=page.src&&page.kind!=='source'?null:page.id;
  if(!source||!pick(c,source,part))return '';
  const already=board(g,c.n).pins.some(p=>p.page===source&&p.part===part);
  return '<button type="button" class="tiny jp-ct-pin" data-jp-ct="pin" data-ct-page="'+esc(source)+'" data-ct-value="'+esc(part)+'" aria-label="'+esc((already?'On evidence board: ':'Pin to evidence board: ')+pick(c,source,part).title)+'" '+(already?'aria-pressed="true"':'aria-pressed="false"')+'>'+ (already?'Pinned':'Pin evidence')+'</button>';
 }
 const plain=(title,body)=>'<div class="jp-ct-paper"><h3>'+esc(title)+'</h3>'+body+'</div>';
 function boardHTML(g,c,archived){
  const b=board(g,c.n), find=id=>b.pins.find(x=>x.id===id);
  const picks='<option value="">Choose evidence</option>'+b.pins.map(p=>'<option value="'+p.id+'">E'+p.id+' · '+esc(p.sheet+' / '+p.title)+'</option>').join('');
  return '<div class="jp-ct"><p>Pin the passages or lines you want to compare. Links are private reasoning notes, not errors in the packet. '+(archived?'This version is filed; you cannot change its signed report.':'Select evidence to append citations to your own report.')+'</p>'+
   '<p class="jp-ct-status" role="status"></p>'+(b.pins.length?
    '<div class="jp-ct-pins">'+b.pins.map(p=>plain('E'+p.id+' · '+p.sheet,'<p class="eyebrow">'+esc(p.title)+'</p><blockquote>'+esc(p.quote)+'</blockquote>'+
      (!archived?'<label><input type="checkbox" data-ct-cite="'+p.id+'"> Include in report citations</label>':'')+
      '<div class="jp-ct-actions">'+(!archived?btn('jump','Open source',p.id):'')+btn('unpin','Remove pin',p.id)+'</div>')).join('')+'</div>':
    '<p class="quiet">No pins yet. In Read &amp; mark, use <strong>Pin evidence</strong> on a paragraph, field, or reference.</p>')+
   (!archived&&b.pins.length?'<div class="jp-ct-actions">'+btn('cite',c.ruling?'Append citations to Supporting evidence':'Append citations to Findings',c.n,'primary')+'</div>':'')+
   (b.pins.length>1?'<form data-ct-form="link"><h3>Connect two pins</h3><div class="jp-ct-form-grid"><label>First pin<select name="from" required>'+picks+'</select></label><label>Relationship<select name="kind">'+options.map(([k,l])=>'<option value="'+k+'">'+l+'</option>').join('')+'</select></label><label>Second pin<select name="to" required>'+picks+'</select></label></div><label>Why? <span class="quiet">(optional)</span><textarea rows="2" name="note" maxlength="600"></textarea></label><button class="primary" type="submit">Save connection</button></form>':'')+
   (b.links.length?'<h3>Connections</h3><ul class="jp-ct-connections">'+b.links.map(x=>'<li><strong>E'+x.from+' '+esc(options.find(v=>v[0]===x.kind)?.[1])+' E'+x.to+'</strong><p>'+esc((find(x.from)?.title??'')+' ↔ '+(find(x.to)?.title??''))+'</p>'+(x.note?'<p>'+esc(x.note)+'</p>':'')+btn('unlink','Remove connection',x.id)+'</li>').join('')+'</ul>':'')+'</div>';
 }
 function requestHTML(g,c){
  const existing=inbox(g).requests.filter(r=>r.root===root(c));
  return '<div class="jp-ct"><p>Ask an internal fictional desk for a specific document. Replies arrive after two more accepted dispatches; you can keep working on other cases. A reply is dated separately and never changes an earlier packet’s answer key.</p><p class="jp-ct-status" role="status"></p><form data-ct-form="request"><label>Document type<select name="type" required><option value="">Choose a type</option>'+requestTypes.map(([k,l])=>'<option value="'+k+'" '+(existing.some(r=>r.type===k)?'disabled':'')+'>'+l+'</option>').join('')+'</select></label><label>Exact record requested<input name="doc" maxlength="150" required placeholder="e.g. original dated school intervention log"></label><label>What decision would this clarify?<textarea name="reason" rows="4" maxlength="800" required placeholder="Name what’s missing and why it matters. Fictional details only."></textarea></label><button type="submit" class="primary">Send fictional request</button></form>'+
   '<div class="jp-ct-actions">'+btn('inbox','Open correspondence')+'</div>'+(existing.length?'<p>'+existing.length+' request'+(existing.length===1?'':'s')+' logged for this case.</p>':'')+'</div>';
 }
 function inboxHTML(g,caseByN){
  const x=inbox(g);
  const ct=n=>caseByN(n);
  const rows=x.requests.slice().reverse().map(r=>{
   const c=ct(r.n),left=requestProgress(g,r);
   return plain(r.receipt+' · '+c.id,'<p>'+esc(requestLabel(r.type))+' · '+esc(r.doc)+'</p><p class="quiet">'+(left?'Waiting for '+left+' more accepted dispatch'+(left===1?'':'es'):r.seen?'Reply read':'New reply ready')+'</p>'+
    (!left?btn('reply','Read reply',r.key):''));
  });
  const returns=x.followups.slice().reverse().map(s=>{
   const c=ct(s.n),left=Math.max(0,s.due-size(g));
   return plain(c.nm+' · '+c.id,'<p>'+(s.lodged?'Dated addendum filed':left?'Follow-up expected after '+left+' more accepted dispatch'+(left===1?'':'es'):'Follow-up ready for review')+'</p>'+
    (!left?btn('follow',s.lodged?'Read filed addendum':'Compare with original',s.root):''));
  });
  return '<div class="jp-ct"><p>Fictional replies and return visits. They advance through accepted dispatches, not real-world waiting. Opening this tray never changes your active folder.</p><h3>Evidence replies</h3><div class="jp-ct-pins">'+(rows.join('')||'<p>No evidence requests yet.</p>')+'</div><h3>Recurring clients</h3><div class="jp-ct-pins">'+(returns.join('')||'<p>New final diagnostic dispatches can return here with a follow-up visit.</p>')+'</div></div>';
 }
 function replyHTML(c,q){
  const r=requestReply(c,q);
  return '<div class="jp-ct"><p class="eyebrow">'+esc(q.receipt+' · '+c.id)+'</p><p><strong>You requested:</strong> '+esc(q.doc)+'</p><p><strong>Your reason:</strong> '+esc(q.reason)+'</p>'+
   plain(r.title,r.parts.map(x=>'<p>'+esc(x)+'</p>').join(''))+'<div class="jp-ct-actions">'+btn('inbox','Back to correspondence')+'</div></div>';
 }
 function followHTML(c,r,s,DX){
  const f=continuation(c,r);if(!f)return '<p>No valid filed opinion.</p>';
  const v=s.lodged??s.fields, label=x=>DX.rulingLabel(x)??'Not selected';
  const options=DX.optionsFor(c).map(([k,l])=>'<option value="'+esc(k)+'" '+(v.opinion===k?'selected':'')+'>'+esc(l)+'</option>').join('');
  const forms=[['evidence','New evidence','Cite '+f.id+' and the material fact it adds.'],['reason','Reason for keeping, changing, or deferring','Compare the old evidence and the new information.'],['handoff','Next fictional action','Name the clarification or handoff. No advice for real people.']];
  return '<div class="jp-ct"><p class="eyebrow">FICTIONAL RETURN VISIT · '+esc(f.id)+' · '+esc(f.date)+'</p><div class="jp-ct-pair">'+
   plain('Original opinion · '+r.receipt,'<p><strong>'+esc(label(r.memo.dxRuling))+'</strong></p><p>'+esc(r.memo.dxSupport??'No supporting note recorded.')+'</p><p>'+esc(r.memo.dxDifferential??'')+'</p>')+
   plain(f.title,f.parts.map(x=>'<p>'+esc(x)+'</p>').join(''))+'</div>'+
   (s.lodged?plain('Filed addendum · '+v.date,'<p><strong>'+esc(moveLabel(v.decision)+' · '+label(v.opinion))+'</strong></p>'+forms.map(([k,l])=>'<p><strong>'+l+':</strong> '+esc(v[k])+'</p>').join('')+
    '<details><summary>Read a worked check</summary><p><strong>'+esc(moveLabel(f.decision)+' · '+label(f.answer))+'</strong></p><p>Cite '+esc(f.id)+' and separate its new facts from the original observations. '+esc(f.parts.at(-1))+'</p></details>'):
    '<p class="jp-ct-status" role="status"></p><form data-ct-form="addendum"><h3>Write a dated addendum</h3><p>First choose whether the new fictional evidence maintains, changes, or leaves the earlier opinion unresolved. Then choose the opinion that belongs on the new addendum. The signed original stays unchanged.</p><label>Decision<select name="decision" data-ct-draft="decision" required><option value="">Choose a decision</option>'+moves.map(([k,l])=>'<option value="'+k+'" '+(v.decision===k?'selected':'')+'>'+l+'</option>').join('')+'</select></label><label>Updated fictional opinion<select data-ct-draft="opinion" name="opinion" required><option value="">Choose an opinion</option>'+options+'</select></label>'+
    forms.map(([k,l,h])=>'<label>'+l+'<small>'+esc(h)+'</small><textarea name="'+k+'" data-ct-draft="'+k+'" rows="3" maxlength="1100">'+esc(v[k])+'</textarea></label>').join('')+
    '<label><input type="checkbox" data-ct-draft="attest" '+(v.attest?'checked':'')+'> I used only the fictional record and did not edit the original.</label><button class="primary" type="submit">File addendum</button></form>')+
   '<div class="jp-ct-actions">'+btn('inbox','Back to correspondence')+'</div></div>';
 }
 return {board,pick,pin,unpin,link,unlink,cite,selectedCitations,request,requestProgress,requestReply,continuation,schedule,inbox,draftAdd,lodge,btn,nav,pinButton,boardHTML,requestHTML,inboxHTML,replyHTML,followHTML};
});
