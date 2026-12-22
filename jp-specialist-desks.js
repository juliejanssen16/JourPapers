(function(root,factory){
 'use strict';
 const api=factory();
 if(typeof module==='object'&&module.exports)module.exports=api;
 else root.JPSpecialistDesks=api;
})(typeof globalThis==='undefined'?this:globalThis,function(){
 'use strict';
 const order=['reconcile','schedule','review'];
 const desks={
  reconcile:{tag:'01 · RECORDS CONTROL',title:'Reconciliation Desk',short:'Compare three records and file a correction without changing the originals.',prefix:'REC'},
  schedule:{tag:'02 · CLINIC OPERATIONS',title:'Scheduling Desk',short:'Build a week around real constraints, then handle a cancellation.',prefix:'SCH'},
  review:{tag:'03 · QUALITY ASSURANCE',title:'Second Reader',short:'Review a coworker’s draft, write a return note and sign it by hand.',prefix:'REV'}
 };
 const names=['Amara Okafor','Tariq Masri','Mina Park','Luis Herrera','Rina Das','Noah Visser','Imani Brooks','Sora Nakamura','Hiba Mansour','Nico Santos','Elena Ionescu','Priya Rao','Samira Haddad','Theo Nguyen','Zara Ali','Owen Silva','Amina Diallo','Jules Roy','Maya Singh','Leo Chen','Leila Rahman','Mateo Cruz','Nora Ahmed','Jun Kim'];
 const uid=(k,n)=>desks[k].prefix+'-'+String(n+1).padStart(4,'0');
 const person=(n,offset=0)=>names[(n+offset)%names.length];
 const date=n=>new Date(Date.UTC(2026,0,5+n*7)).toISOString().slice(0,10);
 const field=(key,label,options,answer,hint)=>({key,label,options,answer,hint});
 const written=(key,label,sample,hint)=>({key,label,sample,hint});
 const source=(id,title,body)=>({id,title,body});
 const opts=(...xs)=>xs.map(x=>typeof x==='string'?[x,x]:x);
 const settings=[
  ['visit','Visit status',[
   ['Kept in person','Attended by phone','No-show','Cancelled before visit'],
   'PS-1 · Diary marks the original on-site slot as completed. Its note says completion means the slot was closed out, not necessarily that the client attended in person.',
   'PS-2 · Reception marked no-show because the client was not in the waiting room. The receptionist did not have access to the clinician’s call log.',
   'PS-3 · At the original start time I called the client, verified identity, and completed the planned appointment by phone after agreeing the switch. No on-site visit took place.',
   [0,2,1],'Keep both original statuses as traces of the room booking and check-in. Record one completed phone appointment and correct the attendance tally.']],
  ['room','Clinic location',[
   ['Room A','Room B','Video room','Location unconfirmed'],
   'PS-1 · The initial booking reserves Room A; the room board allows this entry to remain visible after a move.',
   'PS-2 · The porter’s worksheet shows the room move was requested for Room B; requested moves are not marked confirmed on this sheet.',
   'PS-3 · The clinician’s signed note confirms the appointment took place by video after the building lift went out of service. Neither physical room was used.',
   [0,1,2],'Correct the location to Video room. Keep the original reservation and requested move. Release the unused room on the fictional room register.']],
  ['routing','Destination on file',[
   ['University liaison','Client only','Referral practice','Internal supervisor'],
   'PS-1 · The first routing label names University liaison. This label was printed from the original form.',
   'PS-2 · A handover message suggests sending the entire packet to the Referral practice but does not contain a client authorization.',
   'PS-3 · The latest verified fictional release form names Client only and expressly replaces the earlier instruction. No other external distribution is authorized.',
   [0,2,1],'Put Client only on the dispatch record and quarantine the stale routing label. Keep the original labels without distributing them.']],
  ['minutes','Length to record',[
   ['60 minutes','45 minutes','30 minutes','10 minutes'],
   'PS-1 · The room was reserved for 60 minutes including preparation and turnaround.',
   'PS-2 · A provisional worksheet estimates 45 minutes, based on a planned schedule rather than actual attendance.',
   'PS-3 · The signed contact record gives 10:20 start and 10:50 finish. It separately records a 10-minute administration block afterward.',
   [0,1,2],'Record 30 minutes of client contact, separately from administration and from the room reservation. Preserve the plan for audit.']],
  ['status','Cancellation classification',[
   ['No-show','Completed','Clinic cancelled','Client cancelled'],
   'PS-1 · The completion field initially says No-show, entered before the front-desk message was reconciled.',
   'PS-2 · A client email asks whether the clinic is still open; it does not ask to cancel.',
   'PS-3 · The duty supervisor records that the clinic called and cancelled the appointment before the client travelled. No encounter took place.',
   [0,3,2],'Correct the encounter status to Clinic cancelled, keep the old flag visible, and route the rebooking task back to clinic operations.']],
  ['follow','Follow-up date',[
   ['Week 1','Week 2','Week 3','Not confirmed'],
   'PS-1 · The calendar holds Week 1 provisionally while the parties check availability.',
   'PS-2 · A typed draft proposes Week 2. The outgoing message was never sent.',
   'PS-3 · The signed confirmation records the client accepting Week 3. The earlier options were released by reception.',
   [0,1,2],'Record Week 3 as the confirmed follow-up. Preserve the earlier calendar and draft as superseded records, not as active bookings.']]
 ];
 const reviewLabels=opts(['accept','Accept as written'],['source','Needs a source'],['return','Return for correction']);
 const reviewSheets=[
  {title:'Intake summary',body:[
   ['I-1','Intake form','The signed form lists telephone as the preferred contact. The accessibility preference field is blank.'],
   ['I-2','Contact record','The receptionist reached the client on the agreed number. The client confirmed a Thursday morning appointment.'],
   ['I-3','Client message','The client requests a plain-language reminder for this appointment. No format preference for future letters is recorded.']],
   lines:[
    ['Telephone is the preferred contact.','accept','I-1','Use the signed intake form.'],
    ['The client always wants large print.','source','','The form is blank and the message mentions plain language, not print size.'],
    ['A Tuesday afternoon appointment was confirmed.','return','I-2','Replace it with Thursday morning.'],
    ['The client asked for a plain-language reminder for this appointment.','accept','I-3','Limit the statement to this appointment.'],
    ['The client refused contact by phone.','return','I-2','The client was reached and agreed to the appointment.']]
  },
  {title:'Records release draft',body:[
   ['R-1','Verified release','The signed authorization permits the appointment confirmation to be sent to the client only. It excludes the full case record.'],
   ['R-2','Outbound log','The log records no external dispatch. A secure message is staged but has not been released.'],
   ['R-3','Routing note','The client asked for a copy of the receipt. No delivery preference is written in this note.']],
   lines:[
    ['The full case record can be released to the referral practice.','return','R-1','Limit release to the appointment confirmation for the client only.'],
    ['The client asked for a receipt copy.','accept','R-3','The routing note records the request, not the method.'],
    ['The client wants the receipt by post.','source','','No delivery method is recorded.'],
    ['No external dispatch has gone out.','accept','R-2','Staged is not dispatched.'],
    ['The secure message was already sent.','return','R-2','Mark it staged, not sent.']]
  },
  {title:'Service transfer summary',body:[
   ['T-1','Intake agreement','The client agreed to a transfer of the appointment summary. The full dossier was explicitly excluded.'],
   ['T-2','Receiving desk reply','West Desk accepted custody of the summary on Wednesday. There is no confirmation that a new appointment has been booked.'],
   ['T-3','Queue registry','The transfer is recorded as pending closure. The follow-up owner is West Desk.']],
   lines:[
    ['West Desk accepted the summary on Wednesday.','accept','T-2','The receiving desk recorded both item and day.'],
    ['A follow-up has been booked for 09:00.','source','','The receiving desk has not confirmed any booking.'],
    ['The full dossier was approved for transfer.','return','T-1','Correct the item to the appointment summary only.'],
    ['The transfer has been closed.','return','T-3','It is pending closure.'],
    ['West Desk owns the follow-up.','accept','T-3','Cite the queue registry.']]
  },
  {title:'Access arrangements memo',body:[
   ['A-1','Client questionnaire','The client requested written instructions and time to read them before the visit. No interpreter preference appears on the form.'],
   ['A-2','Facilities register','The quiet waiting space is available on Wednesday morning. It is not available on Thursday afternoon.'],
   ['A-3','Staff handoff','Reception agreed to offer the Wednesday quiet space. The client has not accepted or declined.']],
   lines:[
    ['The client requested written instructions before the visit.','accept','A-1','Keep the timing in the sentence.'],
    ['The client declined the quiet waiting area.','return','A-3','No response is recorded.'],
    ['An interpreter is needed for all appointments.','source','','The records do not state any interpreter requirement.'],
    ['A quiet space is available Thursday afternoon.','return','A-2','Wednesday morning is available; Thursday afternoon is not.'],
    ['Reception agreed to offer the quiet waiting space.','accept','A-3','An offer is not an acceptance.']]
  }
 ];
 const slots=[
  {day:'Mon',time:'09:00',staff:'Kim',room:'Fern',video:false},
  {day:'Tue',time:'13:00',staff:'Diaz',room:'Studio',video:true},
  {day:'Wed',time:'10:00',staff:'Kim',room:'Fern',video:false},
  {day:'Thu',time:'15:00',staff:'Jordan',room:'Studio',video:true},
  {day:'Fri',time:'09:00',staff:'Diaz',room:'Fern',video:false},
  {day:'Fri',time:'14:00',staff:'Jordan',room:'Studio',video:true}
 ];
 const patterns=[
  {allowed:[[0,2],[0],[1,3],[3],[4,5]],cancel:3},
  {allowed:[[1,3],[1],[2,4],[4],[0,5]],cancel:1},
  {allowed:[[1,5],[5],[0,2],[2],[3]],cancel:3},
  {allowed:[[2,4],[2],[1,3],[1],[0,5]],cancel:1}
 ];
 const slotName=i=>{const s=slots[i];return s?s.day+' '+s.time+' · '+s.staff+' · '+s.room+(s.video?' / video':''):'Not booked';};
 function scheduleSolutions(allowed){
  const out=[];
  function walk(at,picked){
   if(at===allowed.length){out.push(picked);return;}
   for(const i of allowed[at])if(!picked.includes(i))walk(at+1,picked.concat(i));
  }
  walk(0,[]);return out;
 }
 function getCase(k,n){
  if(!order.includes(k)||!Number.isInteger(n)||n<0)return null;
  const id=uid(k,n),client=person(n,k==='review'?9:0),week=date(n);
  if(k==='reconcile'){
   const [,label,[choices,a,b,c,indexes,worked]]=settings[n%settings.length];
   const copies=opts(['PS-1','PS-1 · Original planner'],['PS-2','PS-2 · Secondary record'],['PS-3','PS-3 · Signed replacement']);
   const sources=[source('PS-1','Original planner',a),source('PS-2','Secondary record',b),source('PS-3','Signed replacement',c)].map(x=>({...x,body:x.body.slice(7)}));
   // The trusted sheet moves around the packet and its identifier rotates by case.
   const rotate=n%3;
   const packet=sources.map((p,i)=>({...p,id:'PS-'+(1+(i+rotate)%3)})).sort((a,b)=>a.id.localeCompare(b.id));
   const signed=packet.find(x=>x.title==='Signed replacement').id;
   return {id,k,n,title:label+' discrepancy',sub:client+' · Filing week '+week,docs:packet,
    rule:'The authoritative source is the signed record for the disputed field. Treat a plan, draft, or unsigned estimate as a trace of what was intended, not what happened.',
    fields:[
     field('original','Original planner entry',opts(...choices),choices[indexes[0]],'Copy the state from the original planner, not the signed replacement.'),
     field('adjusted',label+' to put on the current index',opts(...choices),choices[indexes[2]],'Use the actual outcome described in the signed record.'),
     field('authority','Authoritative sheet ID',copies.map(([id])=>[id,id]),signed,'Cite the signed sheet, using the ID on the document itself.'),
     field('retention','What happens to the earlier sheets?',opts(['keep','Keep both originals and attach an indexed correction'],['overwrite','Overwrite both original sheets'],['discard','Discard the conflicting sheet']), 'keep','An audit trail preserves the historical entries.')
    ],notes:[written('reason','Explain the discrepancy',worked,'Name the difference between the records and what supports the correction.'),written('handoff','Write the ledger / handoff note',id+' · '+client+' · '+label+': '+choices[indexes[0]]+' → '+choices[indexes[2]]+' per '+signed+'. Originals retained.','Include the client, replaced value, correction, and source reference.')],
    preview:choices[indexes[0]]};
  }
  if(k==='schedule'){
   const p=patterns[n%patterns.length], indexOffset=(n*5+4)%names.length;
   const clients=p.allowed.map((a,i)=>({name:person(indexOffset,i),allowed:a,code:'Q-'+(i+1)}));
   return {k,n,id,title:'Build the clinic week',sub:'Monday starting '+week+' · All 45-minute appointments',clients,p,standby:person(indexOffset,6), slots,
    rule:'Use only printed slots that meet the client’s availability, clinician, and room needs. Book each slot at most once. You can leave unused slots empty.'};
  }
  const r=reviewSheets[n%reviewSheets.length], offset=n%r.lines.length;
  const lines=r.lines.slice(offset).concat(r.lines.slice(0,offset));
  const citations=opts(['','No source establishes this'],...r.body.map(x=>[x[0],x[0]+' · '+x[1]]));
  return {k,n,id,title:r.title,sub:client+' · Draft v1 · Filing week '+week,
   rule:'Accept only what the packet supports. If a record contradicts a statement, return it for correction. If the record is silent, ask for a source or qualify the sentence rather than inventing one.',
   docs:r.body.map(x=>source(...x)),claims:lines,
   fields:lines.flatMap((x,i)=>[field('decision'+i,'Line '+(i+1)+' · decision',reviewLabels,x[1],'Reread: '+x[0]),field('citation'+i,'Line '+(i+1)+' · supporting record',citations,x[2],'Cite the specific source, or choose No source establishes this.')]),
   notes:[written('summary','Review memo to the author','Keep the supported statements. '+lines.filter(x=>x[1]!=='accept').map(x=>x[3]).join(' '),'Explain which lines to keep, which to correct, and where a source is missing.'),written('replacement','Write a replacement passage',lines.filter(x=>x[1]==='accept').map(x=>x[0]).join(' ')+' Do not include an unsupported claim. '+lines.filter(x=>x[1]==='return').map(x=>x[3]).join(' '),'Rephrase the factual claims using only what the source papers establish.')]};
 }
 function blank(){return {values:{},notes:{},plan:null};}
 function state(game,k){
  if(!order.includes(k))return null;
  game.specialistDesks??={};
  return game.specialistDesks[k]??(game.specialistDesks[k]={version:1,next:0,draft:blank(),ledger:[]});
 }
 function checkNotes(notes,d){return notes.filter(f=>String(d.notes[f.key]??'').trim().length<15).map(f=>f.label+' needs at least 15 characters.');}
 function checkPlan(c,v){
  const picks=c.clients.map((x,i)=>v['slot'+i]===''||v['slot'+i]==null?-1:Number(v['slot'+i]));
  const errors=[];
  c.clients.forEach((x,i)=>{if(!x.allowed.includes(picks[i]))errors.push(x.name+': choose a slot that satisfies the request slip.');});
  const assigned=picks.filter(i=>i>=0);
  if(new Set(assigned).size!==assigned.length)errors.push('Two patients cannot use the same room and clinician slot.');
  return {picks,errors};
 }
 function activeSchedule(c,d){
  if(!d.plan)return null;
  const replacement=c.p.cancel;
  const cancelled=d.plan.indexOf(replacement);
  return {replacement,cancelled,standby:c.standby};
 }
 function check(c,d,isSigned=false){
  if(c.k==='schedule'){
   const notes=scheduleNotes(c,d);
   if(!d.plan){
    const p=checkPlan(c,d.values);
    return p.errors.concat(checkNotes(notes,d));
   }
   const a=activeSchedule(c,d);
   return [
    ...((String(a.replacement)!==d.values.newSlot)?['Select the newly released slot approved for the standby client.']:[]),
    ...(d.values.originalStatus!=='cancelled'?['Record the original appointment as cancelled by the client.']:[]),
    ...(d.values.pending!=='standby'?['Check the contact log: the standby client still needs confirmation.']:[]),
    ...checkNotes(notes,d)
   ];
  }
  return c.fields.filter(f=>d.values[f.key]!==f.answer).map(f=>f.label+': '+f.hint)
   .concat(checkNotes(c.notes,d),c.k==='review'&&!isSigned?['Draw your initials in the signature box.']:[]);
 }
 function scheduleNotes(c,d){
  const a=activeSchedule(c,d);
  if(!a)return [written('planReason','Booking rationale','Book within availability, room and clinician restrictions; leave the unneeded slot free.','Record why you chose the slots and one constraint that affected your plan.')];
  return [
   written('notice','Write the rescheduling notice','To '+a.standby+': We can offer '+slotName(a.replacement)+'. Please confirm whether this time suits you.','Write the proposed slot and ask the standby client to confirm.'),
   written('contact','Write a contact log entry',c.clients[a.cancelled].name+' cancelled and confirmed receipt. '+a.standby+' was offered '+slotName(a.replacement)+'; confirmation still pending.','Record who confirmed, who still needs contact, and the next step.')
  ];
 }
 function book(c,d){
  const errors=check(c,d);
  if(d.plan||errors.length)return errors.length?errors:['The original schedule is already filed.'];
  d.plan=checkPlan(c,d.values).picks;
  return [];
 }
 function file(game,k,isSigned=false){
  const s=state(game,k), c=getCase(k,s.next), d=s.draft;
  if(k==='schedule'&&!d.plan)return {errors:['File the original week before proceeding.']};
  const errors=check(c,d,isSigned);
  if(errors.length)return {errors};
  const item={id:c.id,n:s.next,draft:{values:{...d.values},notes:{...d.notes},plan:d.plan?.slice()??null},signed:k==='review'&&isSigned};
  s.ledger.push(item);s.next++;s.draft=blank();
  return {errors:[],item};
 }
 const esc=v=>String(v??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
 const btn=(act,text,cls='secondary',extra='')=>'<button type="button" class="'+cls+'" data-sp="'+act+'" '+extra+'>'+esc(text)+'</button>';
 const bullet=xs=>'<ul>'+xs.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul>';
 function fieldHelp(f){
  if(f.key.startsWith('decision'))return 'Accept = the source supports this statement. Needs a source = the packet is silent or insufficient. Return for correction = an existing record contradicts it.';
  if(f.key.startsWith('citation'))return 'Select the sheet that supports or contradicts the statement. Choose No source establishes this only when no sheet provides the needed evidence.';
  if(f.key.startsWith('slot'))return 'Choose a room and clinician slot that meets this client’s printed request. A slot can only be used once.';
  if(f.key==='newSlot')return 'Use the released appointment shown on the incoming change slip, not an earlier draft.';
  if(f.key==='originalStatus')return 'Record what happened to the original appointment, independently of the replacement offer.';
  if(f.key==='pending')return 'Record who has not yet acknowledged the new arrangement.';
  return f.hint??'Use the dated source packet above to decide.';
 }
 const select=(f,v)=>'<label class="sp-field" for="sp-'+f.key+'"><strong>'+esc(f.label)+'</strong><small class="jp-specialist-help" id="sp-help-'+f.key+'">'+esc(fieldHelp(f))+'</small><select id="sp-'+f.key+'" data-sp-value="'+f.key+'" aria-describedby="sp-help-'+f.key+'"><option value="">Choose…</option>'+f.options.map(([id,label])=>'<option value="'+esc(id===''?'~none':id)+'"'+((id===''?'~none':id)===v?' selected':'')+'>'+esc(label)+'</option>').join('')+'</select></label>';
 const note=(f,v)=>'<label class="sp-field sp-note" for="sp-'+f.key+'"><strong>'+esc(f.label)+'</strong><span>'+esc(f.hint)+'</span><textarea rows="3" maxlength="1600" id="sp-'+f.key+'" data-sp-note="'+f.key+'">'+esc(v)+'</textarea></label>';
 const papers=c=>'<section class="sp-source-list" aria-label="Source packet">'+c.docs.map(p=>'<article class="sp-paper"><p class="sp-kicker">'+esc(p.id)+'</p><h4>'+esc(p.title)+'</h4><p>'+esc(p.body)+'</p></article>').join('')+'</section>';
 function scheduleUI(c,d){
  const at=activeSchedule(c,d);
  if(at){
   return '<div class="sp-split"><section class="sp-paper"><p class="sp-kicker">ORIGINAL WEEK · RETAINED</p><h4>Bookings before the change</h4>'+bullet(d.plan.map((v,i)=>c.clients[i].name+' · '+slotName(v)))+
    '<p><strong>Booking rationale:</strong> '+esc(d.notes.planReason)+'</p></section><section class="sp-paper"><p class="sp-kicker">INCOMING CHANGE SLIP</p><h4>One booking cancelled</h4><p><strong>'+esc(c.clients[at.cancelled].name)+'</strong> cancelled <strong>'+esc(slotName(at.replacement))+'</strong> and already confirmed receipt of the cancellation.</p><p><strong>'+esc(c.standby)+'</strong> is the standby client for this exact opening. Offer the freed slot rather than moving any other client. They have not confirmed yet.</p><p>Keep the original booking in the retained week and record the change separately.</p></section></div>'+
    '<div class="sp-fields">'+[
      field('newSlot','Slot offered to standby client',slots.map((_,i)=>[String(i),slotName(i)])),
      field('originalStatus','Original booking status',opts(['cancelled','Client cancelled · acknowledged'],['complete','Completed'],['booked','Still booked'])),
      field('pending','Who still needs confirmation?',opts(['standby',c.standby],['original',c.clients[at.cancelled].name],['noone','Nobody']))
    ].map(f=>select(f,d.values[f.key])).join('')+'</div>';
  }
  return '<div class="sp-split"><section class="sp-paper"><p class="sp-kicker">ROOM / STAFF ROSTER</p><h4>Bookable blocks</h4><div class="sp-slots">'+slots.map((s,i)=>'<div><strong>'+s.day+' '+s.time+'</strong><span>'+esc(s.staff+' · '+s.room+(s.video?' / video':''))+'</span></div>').join('')+'</div></section>'+
   '<section class="sp-paper"><p class="sp-kicker">INTAKE QUEUE</p><h4>Client request slips</h4>'+c.clients.map(x=>'<article class="sp-request"><strong>'+esc(x.code+' · '+x.name)+'</strong><p>'+esc('Available '+x.allowed.map(i=>slots[i].day+' '+slots[i].time).join(' or ')+'.')+
    (x.allowed.every(i=>slots[i].staff===slots[x.allowed[0]].staff)?esc(' Assigned clinician: '+slots[x.allowed[0]].staff+'.'):'')+
    (x.allowed.every(i=>slots[i].video)?' Needs a video-capable room.':x.allowed.every(i=>!slots[i].video)?' Needs in-person space in Fern.':' Either room works.')+'</p></article>').join('')+'</section></div>'+
    '<div class="sp-fields">'+c.clients.map((x,i)=>select(field('slot'+i,x.code+' · '+x.name,slots.map((s,j)=>[String(j),slotName(j)])),d.values['slot'+i])).join('')+'</div>';
 }
 function active(c,d){
  const intro='<p class="sp-kicker">'+esc(c.id+' · '+desks[c.k].tag)+'</p><h3>'+esc(c.title)+'</h3><p class="sp-sub">'+esc(c.sub)+'</p><p class="sp-rule">'+esc(c.rule)+'</p>';
  let body,notes;
  if(c.k==='schedule'){body=scheduleUI(c,d);notes=scheduleNotes(c,d);}
  else if(c.k==='reconcile'){
   body=papers(c)+'<section class="sp-slip"><h4>Correction slip</h4><p>Current index before correction: <strong>'+esc(c.preview)+'</strong>. The original documents above will remain readable after filing.</p><div class="sp-fields">'+c.fields.map(f=>select(f,d.values[f.key])).join('')+'</div></section>';notes=c.notes;
  } else {
   const reviewVals={...d.values};
   c.fields.filter(f=>f.key.startsWith('citation')).forEach(f=>{if(reviewVals[f.key]==='')reviewVals[f.key]='~none';});
   body=papers(c)+'<section class="sp-slip"><h4>Coworker’s draft · line review</h4>'+c.claims.map((x,i)=>'<article class="sp-claim"><p><span class="sp-kicker">LINE '+(i+1)+'</span> '+esc(x[0])+'</p><div class="sp-fields">'+c.fields.slice(i*2,i*2+2).map(f=>select(f,reviewVals[f.key])).join('')+'</div></article>').join('')+'</section>';notes=c.notes;
  }
  return intro+body+'<section class="sp-slip"><h4>'+(c.k==='schedule'?(d.plan?'Notice and contact log':'Why this plan works'):'Your written paperwork')+'</h4>'+
   notes.map(f=>note(f,d.notes[f.key])).join('')+(c.k==='review'?signatureHTML():'')+'</section><div class="sp-errors" hidden role="status" tabindex="-1"></div>'+
   '<div class="sp-actions">'+btn('file',c.k==='schedule'?(d.plan?'File amendment':'File original week'):c.k==='review'?'File signed review':'File correction','primary')+btn('ledger','Filing ledger','secondary')+'</div>';
 }
 function signatureHTML(){
  return '<div class="sp-sign"><h4>Reviewer’s handwritten initials</h4><p id="sp-ink-help">Draw with a mouse, pen or finger. Keyboard: focus the pad, press Space to lower or lift the pen, and draw with the arrow keys. You can clear and try again. Only the fact you signed is saved, not the ink.</p><canvas width="600" height="140" class="sp-ink" aria-label="Draw your initials" aria-describedby="sp-ink-help" tabindex="0"></canvas><div class="sp-actions">'+btn('clear','Clear ink')+'<span class="sp-ink-status" role="status">No signature drawn.</span></div></div>';
 }
 function answer(label,mine,want,reason){
  return '<div class="sp-compare-row"><h4>'+esc(label)+'</h4><div><div><span class="sp-kicker">YOU FILED</span><p>'+esc(mine||'—')+'</p></div><div><span class="sp-kicker">WORKED EXAMPLE</span><p>'+esc(want||'—')+'</p></div></div>'+(reason?'<p class="sp-ref">'+esc(reason)+'</p>':'')+'</div>';
 }
 const answerLabel=(f,v)=>f.options.find(([k])=>k===v)?.[1]??v;
 function compare(c,item){
  const d=item.draft;
  let rows,trail='',doc='';
  if(c.k==='schedule'){
   const example=scheduleSolutions(c.p.allowed)[0], at=activeSchedule(c,d);
   rows=c.clients.map((x,i)=>answer(x.name,slotName(d.plan[i]),slotName(example[i]),'More than one plan can be valid. This example keeps all constraints and avoids duplicate bookings.'));
   rows.push(answer('Booking rationale',d.notes.planReason,scheduleNotes(c,blank())[0].sample),
    answer('Amendment',c.clients[at.cancelled].name+' → Cancelled · '+c.standby+' offered '+slotName(at.replacement), 'Keep the original booking in the ledger. Amend only the freed slot; send no real messages.'));
   rows.push(...scheduleNotes(c,d).map(f=>answer(f.label,d.notes[f.key],f.sample)));
  }else{
   doc='<details class="sp-originals"><summary>Read retained original papers</summary>'+papers(c)+'</details>';
   if(c.k==='reconcile')trail='<p class="sp-rule"><strong>Correction trail:</strong> '+esc(d.values.original)+' → '+esc(d.values.adjusted)+' · Source '+esc(d.values.authority)+' · Both earlier records retained.</p>';
   else trail='<p class="sp-rule"><strong>Fictional quality review filed.</strong> Hand-signed; no ink retained. Written passages weren’t auto-graded.</p>';
   rows=c.fields.map(f=>answer(f.label,answerLabel(f,d.values[f.key]),answerLabel(f,f.answer),f.hint));
   rows.push(...c.notes.map(f=>answer(f.label,d.notes[f.key],f.sample,'Compare the reasoning, not exact wording. Written notes are not auto-graded.')));
  }
  return '<p class="sp-kicker">FILED · '+esc(c.id)+'</p><h3>'+esc(c.title)+'</h3><p class="sp-sub">'+esc(c.sub)+'</p>'+trail+doc+
   '<h4>Worked comparison</h4><section class="sp-compare">'+rows.join('')+'</section><div class="sp-actions">'+btn('desk','Next folder','primary')+btn('ledger','Back to filing ledger')+'</div>';
 }
 function mount({document:doc,getGame,save}){
  const dialog=doc.querySelector('#jp-specialist-dialog'), opening=doc.querySelector('#jp-open-specialists');
  if(!dialog||!opening)return;
  const content=dialog.querySelector('.sp-content');
  const status=()=>content.querySelector('.sp-errors');
  let kind='reconcile',signature=false,section='',canvas,ctx,point,prior,pen=false,pointer=null,length=0,inkStatus;
  function refreshInk(){
   signature=length>=36;
   inkStatus.textContent=signature?'Signature drawn.':(length?'Keep drawing your initials.':'No signature drawn.');
   if(signature){
    const box=status();
    if(box&&!box.hidden){for(const li of box.querySelectorAll('li'))if(li.textContent==='Draw your initials in the signature box.')li.remove();
     if(!box.querySelector('li')){box.hidden=true;box.replaceChildren();}}
   }
  }
  function inkReset(){
   signature=false;length=0;pen=false;pointer=null;point={x:75,y:70};prior=null;
   if(!ctx)return;
   ctx.clearRect(0,0,600,140);
   ctx.strokeStyle='#dca3bd';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(15,109);ctx.lineTo(585,109);ctx.stroke();refreshInk();
  }
  function drawInk(a,b){
   ctx.strokeStyle='#64304e';ctx.lineWidth=3.5;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.stroke();
   length+=Math.hypot(a.x-b.x,a.y-b.y);refreshInk();
  }
  function ink(){
   canvas=content.querySelector('.sp-ink');ctx=null;signature=false;
   if(!canvas)return;
   ctx=canvas.getContext('2d');if(!ctx)return;
   inkStatus=content.querySelector('.sp-ink-status');inkReset();
   const pos=e=>{const box=canvas.getBoundingClientRect();return {x:Math.min(596,Math.max(4,(e.clientX-box.left)*600/box.width)),y:Math.min(136,Math.max(4,(e.clientY-box.top)*140/box.height))};};
   canvas.addEventListener('pointerdown',e=>{if(e.button!==0||pointer!==null)return;pointer=e.pointerId;canvas.setPointerCapture(e.pointerId);prior=pos(e);canvas.focus({preventScroll:true});});
   canvas.addEventListener('pointermove',e=>{if(pointer!==e.pointerId||!prior)return;const next=pos(e);drawInk(prior,next);prior=next;});
   for(const event of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(event,e=>{if(pointer!==e.pointerId)return;prior=null;pointer=null;});
   canvas.addEventListener('keydown',e=>{
    if(e.key===' '){e.preventDefault();if(e.repeat)return;pen=!pen;inkStatus.textContent=pen?'Pen down. Draw with arrow keys.':(signature?'Signature drawn. Pen up.':'Pen up.');return;}
    const keys={ArrowUp:[0,-10],ArrowDown:[0,10],ArrowLeft:[-10,0],ArrowRight:[10,0]};
    const delta=keys[e.key];if(!delta)return;e.preventDefault();
    const next={x:Math.max(4,Math.min(596,point.x+delta[0])),y:Math.max(4,Math.min(136,point.y+delta[1]))};
    if(pen)drawInk(point,next);point=next;
   });
  }
  function render(mode='desk',item=null,focus=true){
   section=mode;
   const s=state(getGame(),kind);
   dialog.querySelector('.sp-tabs').innerHTML=order.map(k=>btn('select',desks[k].title,k===kind?'primary':'secondary','data-sp-desk="'+k+'" aria-pressed="'+(k===kind)+'"')).join('')+'<button type="button" class="secondary sp-redaction-entry" data-jp-open-redaction><strong>Redaction Desk</strong><small>Black out protected information · separate workspace</small></button>';
   if(mode==='ledger'){
    content.innerHTML='<p class="sp-kicker">'+esc(desks[kind].tag)+'</p><h3>Filing ledger</h3><p class="sp-sub">'+s.ledger.length+' filed · Original work stays unchanged</p>'+
     (!s.ledger.length?'<p>There are no filed copies at this desk yet.</p>':'<ol class="sp-ledger-list">'+s.ledger.slice().reverse().map(e=>'<li><div><strong>'+esc(e.id)+'</strong><span>'+esc(getCase(kind,e.n).title)+'</span></div>'+btn('archived','Open filed copy','secondary','data-sp-record="'+e.n+'"')+'</li>').join('')+'</ol>')+
     '<div class="sp-actions">'+btn('desk','Continue current folder','primary')+'</div>';
   }else if(mode==='receipt')content.innerHTML=compare(getCase(kind,item.n),item);
   else content.innerHTML=active(getCase(kind,s.next),s.draft);
   ink();if(focus){const h=content.querySelector('h3');h.tabIndex=-1;h.focus({preventScroll:true});dialog.scrollTop=0;}
  }
  function show(k){
   kind=order.includes(k)?k:kind;
   render('desk',null,false);
   if(!dialog.open)dialog.showModal();
   const h=content.querySelector('h3');h.tabIndex=-1;h.focus({preventScroll:true});dialog.scrollTop=0;
  }
  opening.addEventListener('click',()=>show());
  doc.querySelectorAll('[data-jp-specialist-open]').forEach(b=>b.addEventListener('click',()=>show()));
  doc.querySelectorAll('[data-sp-start]').forEach(b=>b.addEventListener('click',()=>show(b.dataset.spStart)));
  dialog.addEventListener('close',()=>{signature=false;section='';content.replaceChildren();canvas=null;ctx=null;});
  // A guest or cloud import must not retain an on-screen draft from another desk.
  doc.defaultView.addEventListener('jp-account-mode',()=>{if(dialog.open)dialog.close();});
  doc.defaultView.addEventListener('jp-saving-change',e=>{if(e.detail.restore&&dialog.open)dialog.close();});
  function edit(e){
   if(section!=='desk')return;
   const el=e.target,k=el.dataset.spValue,t=el.dataset.spNote;
   if(!k&&!t)return;
   const d=state(getGame(),kind).draft;
   if(k){if(el.value==='')delete d.values[k];else d.values[k]=el.value==='~none'?'':el.value;}
   else d.notes[t]=el.value;
   if(signature)inkReset();
   if(!status().hidden){status().hidden=true;status().replaceChildren();}
   save();
  }
  content.addEventListener('input',e=>{if(e.target.matches('textarea'))edit(e);});
  content.addEventListener('change',e=>{if(e.target.matches('select'))edit(e);});
  dialog.addEventListener('click',e=>{
   const b=e.target.closest('[data-sp]');if(!b)return;
   switch(b.dataset.sp){
    case 'close':dialog.close();break;
    case 'select':kind=b.dataset.spDesk;render();break;
    case 'desk':render();break;
    case 'ledger':render('ledger');break;
    case 'clear':inkReset();canvas?.focus();break;
    case 'archived':{const item=state(getGame(),kind).ledger.find(i=>String(i.n)===b.dataset.spRecord);if(item)render('receipt',item);break;}
    case 'file':{
     if(section!=='desk')return;
     const g=getGame(),s=state(g,kind),c=getCase(kind,s.next);
     const original=kind==='schedule'&&!s.draft.plan;
     const result=original?{errors:book(c,s.draft)}:file(g,kind,signature);
     if(result.errors.length){
      const box=status();box.hidden=false;box.innerHTML='<strong>Needs another look</strong>'+bullet(result.errors);box.focus();return;
     }
     save();render(original?'desk':'receipt',result.item??null);break;
    }
   }
  });
 }
 return {order,desks,getCase,state,blank,checkPlan,check,book,file,scheduleSolutions,activeSchedule,mount};
});
