(function(root,factory){
 const moduleApi=factory(typeof module==='object'&&module.exports?require('./jp-dsm-casebook.js'):root.JPDSMCasebook,typeof module==='object'&&module.exports?require('./jp-psych-study.js'):root.JPPsychStudy);
 if(typeof module==='object'&&module.exports)module.exports=moduleApi;
 else {
  root.JPDiagnostic=moduleApi;
  moduleApi.install(root.JPrime,root.BureauRef);
 }
})(globalThis,function(Clinical,Study){
'use strict';

const profile='diagnostic';
const line=(key,label,value)=>({key,label,value:String(value)});
const norm=s=>String(s??'').trim().replace(/\s+/g,' ').toLowerCase();
const groups=[
 ['all','All verification lines'],['intake','Identity, referral & intake'],['consent','Consent & copy permissions'],
 ['interviews','Interview record integrity'],['exercises','Fictional exercise forms'],['provenance','Evidence & custody'],
 ['closure','Specialist notation & case status']
];
const worksheet=[
 ['dxClient','Registered fictional client','Copy the exact name from the Assessment intake register.'],
 ['dxRef','Active assessment referral','Copy the approved referral key, not the label on the submission.'],
 ['dxTrack','Registered assessment stream','Copy the exact administrative stream name from the Assessment intake register.'],
 ['dxConsent','Active signed consent version','Use the Signed permissions record. Include the version prefix.'],
 ['dxPermission','Authorized copy scope','Copy the approved scope, not the transmittal claim or an old request.'],
 ['dxInterview','Active interview source','Copy the authenticated interview ID from the Interview source register.'],
 ['dxTranscript','Verified interview revision','Record the active revision, not the earlier transcript stamp.'],
 ['dxForm','Current exercise form edition','Use the signed catalog, not a training sheet. This is a made-up game exercise.'],
 ['dxTotal','Reconciled archive points','Add the Petrichor tile codes shown on the exercise worksheet with the printed game weights. These are storage tags, not scores for a person.'],
 ['dxEnvelope','Verified evidence envelope','Copy the sealed evidence envelope ID from the Evidence chain register.'],
 ['dxProvenance','Active evidence source','Copy the source marker from the current Evidence chain register.'],
 ['dxImpression','Filed specialist note ID','Use the Signed specialist outcome record. It records a fictional filing decision only.'],
 ['dxSignoff','Specialist countersignature','Copy the registered sign-off token, not a clerk name, sample, or your own signature.'],
 ['dxHold','Release lane after checks','Copy the authorized internal lane from the signed outcome; it is not medical advice.'],
 ['sourceNote','Evidence trail / source citation','Name the source documents and at least one pair of boxes you compared. Do not enter real information.']
];
const worksheetKeys={
 dxClient:'dx-r-client',dxRef:'dx-r-ref',dxTrack:'dx-r-track',dxConsent:'dx-r-consent',
 dxPermission:'dx-r-permission',dxInterview:'dx-r-session',dxTranscript:'dx-r-transcript',
 dxForm:'dx-r-form',dxEnvelope:'dx-r-envelope',dxProvenance:'dx-r-source',
 dxImpression:'dx-r-notice',dxSignoff:'dx-r-sign',dxHold:'dx-r-lane'
};
const find=(docs,key)=>docs.flatMap(p=>p.lines).find(l=>l.key===key)?.value??'';
function values(c){
 const v=Object.fromEntries(Object.entries(worksheetKeys).map(([field,key])=>[field,find(c.refs,key)]));
 v.dxTotal=String(reconciled(c.pages));
 return v;
}
function reconciled(pages){
 return ['rose','leaf','star'].reduce((sum,k)=>sum+Number(find(pages,'dx-'+k))*Number(find(pages,'dx-'+k+'-weight')),0);
}
function pairs(c){
 const v=values(c);
 return c.checks.map(({key,group,title,ref,reference})=>{
  const submitted=find(c.pages,key), expected=ref==='@points'?v.dxTotal:find(c.refs,ref);
  return [key,group,title,submitted,expected,norm(submitted)===norm(expected),reference];
 });
}
function checkWorksheet(c,w={}){
 const expected=values(c), missing=[],wrong=[];
 for(const [key] of worksheet){
  const entered=norm(w[key]);
  if(!entered){missing.push(key);continue;}
  if(key!=='sourceNote'&&entered!==norm(expected[key]))wrong.push(key);
 }
 return {missing,wrong,ok:!missing.length&&!wrong.length};
}

function makeCase(G,n,baseMake){
 const base=baseMake(n), id='DX-'+String(n).padStart(6,'0');
 let s=(Math.imul(n>>>0,2654435761)^Math.floor(n/4294967296)^0xdb64371e)>>>0;
 const draw=k=>{s^=s<<13;s^=s>>>17;s^=s<<5;return (s>>>0)%k;};
 const pick=arr=>arr[draw(arr.length)];
 const token=p=>p+'-'+(10000+draw(90000));
 const stamp=(h,m)=>String(h).padStart(2,'0')+':'+String(m).padStart(2,'0');
 const received='2028-'+String(1+draw(12)).padStart(2,'0')+'-'+String(1+draw(24)).padStart(2,'0');
 const startHour=9+draw(5), startMinute=5*draw(6), sessionTime=stamp(startHour,startMinute);
 const second=stamp(startHour,startMinute+20);
 const refs=[], pages=[], checks=[], answers={}, specs=[];
 const rf=token('RF'), covered=pick(['Intake verification','Prior-file reconciliation','Specialist second-read','Transfer assessment record']);
 const sender=pick(['Rosa Tavares','Anika Vermeer','Nia Okafor','Ari Hassan','Mina Jung']);
 const reviewer=pick(['Samira Patel','Linh Mori','Ingrid Park','Tariq Keita','Noa Laurent']);
 const secondReviewer=pick(['Mara Kaya','Aya Tanaka','Noor Mahmoud','Marisol Diaz','Ellis Lee']);
 const consent=2+draw(5), transcript=2+draw(5), edition=3+draw(5), rev=2+draw(5);
 const scope=pick(['Named internal team only','Assessment office and records clerk only','Assessment office only']);
 const lane=pick(['Internal assessment filing','Specialist review queue','Restricted records indexing']);
 const session=token('IV'), evidence=token('ENV'), evidenceSource=token('SRC'), notice=token('SN');
 const signature=token('SIG'), receipt=token('IN'), batch=token('Q'), checksum=token('SEAL'), worksheetId=token('PEX');
 const speaker=pick(['Appointment coordinator','Session registrar','Assessment recorder']);
 const signedDate=received;
 const rose=2+draw(6), leaf=2+draw(5), star=1+draw(4), wide=2+draw(3), points=rose+2*leaf+wide*star;
 const applicant=base.nm;
 const cat={key:'post',name:'Referral Intake',icon:'▣',code:'RI',caseType:'Fictional diagnostic assessment dossier',unit:'pages',
  place:'Petalbrook Assessment Annex',officer:reviewer,desk:'Referral Intake',room:'DX-'+(20+draw(40)),mailbox:token('RI'),channel:'Restricted Records Loop'};
 const event=pick(['Fictional assessment packet review','Diagnostic records intake audit','Fictional assessment file reconciliation','Specialist assessment file intake']);
 const context='This is an opt-in fictional diagnostic assessment file for '+applicant+'. Route it to Referral Intake, then check whether the records are complete. You are reviewing paperwork, not making a diagnosis.';
 const coverBatch=batch+' / '+received;
 function page(pageId,name,intro,p,lines){
  pages.push({id:pageId,name,type:'Diagnostic dossier · '+String(pages.length+1).padStart(2,'0'),intro,p,lines});
 }
 function ref(refId,folder,name,intro,p,lines){
  refs.push({id:refId,folder,name,type:'Signed reference · retain at desk',intro,p,lines});
 }
 function verify(key,group,title,reference,refKey,good,bad,kind,reason){
  const cell=line(key,title,good);
  specs.push({cell,good:String(good),bad:String(bad),kind,reason});
  checks.push({key,group,title,reference,ref:refKey,reason,rule:'exact',
   ...(refKey==='@points'?{inputs:['dx-rose','dx-leaf','dx-star','dx-rose-weight','dx-leaf-weight','dx-star-weight']}:{})});
  return cell;
 }
 const I='intake',C='consent',T='interviews',X='exercises',E='provenance',S='closure';
 const IR='Assessment intake register',CP='Signed permissions record',TR='Interview source register',
  EX='Petrichor exercise catalog',ER='Evidence chain register',SR='Signed specialist outcome record';
 const draftScope='Release to all listed contacts';
 page('cover','Assessment file cover & reception slip',
  'The evaluation office sent an assembled folder through its restricted internal queue. The client, office, documents, and any named exercise are invented for this game.',
  ['The service field is for sorting. It does not say whether a condition is present or whether the specialist has finished. The intake register, not the outer jacket, controls the formal referral.',
   'Read in packet order after removing duplicate or blank scans. Every signed reference remains at your desk; only the corrected packet and your own fictional review travel with the scanner.'],
  [line('packetID','Dossier number',id),line('dx-service','Requested service',cat.caseType),line('dx-batch','Reception batch',coverBatch),
   line('dx-queue','Incoming tray','Referral Intake · sealed evaluation file'),line('coverNote','Jacket label','Evaluation records for administrative review')]);

 page('application','Evaluation referral & scope request',
  'The referring office requests that an assessment record be indexed for future specialist review. The requested scope is recorded separately from what can be released.',
  ['Compare name, referral key and stream to the signed intake register. A different stream label might be from the earlier jacket; it is not evidence that the file should change service.',
   'The referral contains a records request only. No history, symptom checklist, or grounds for making a diagnosis are present.'],
  [verify('dx-client',I,'Client name',IR,'dx-r-client',applicant,applicant+'e','identity','Client name must match the signed intake register exactly.'),
   verify('dx-referral',I,'Submitted evaluation referral',IR,'dx-r-ref',rf,rf+'-D','reference','Use the active referral identifier, not the draft suffix.'),
   verify('dx-track',I,'Filed assessment stream',IR,'dx-r-track',covered,covered==='Specialist second-read'?'Intake verification':'Specialist second-read','classification','The signed register controls the assessment stream.'),
   line('dx-requestor','Referring office contact',sender),line('dx-ref-date','Received on',received),line('dx-ref-reason','Records request','Index the packet and reconcile source labels')]);

 page('eligibility','Intake registration & verification history',
  'The checker logged two actions: accepting a sealed jacket and assigning an active referral. The morning queue ticket belongs to the first action only.',
  ['The batch ticket lets the front desk locate the envelope, but the verified intake receipt is the authoritative acceptance marker.',
   'Do not mark the older training sticker merely because it looks different. It is intentionally printed below the current box and is not a current field.'],
  [line('dx-old-receipt','Training sticker','IN-TRAINING · context only'),
   verify('dx-receipt',I,'Accepted receipt number',IR,'dx-r-receipt',receipt,batch,'reference','A queue ticket is not the signed intake receipt.'),
   line('dx-cross-log','Register action','Sealed envelope received'),line('dx-intake-event','Registry copy','Active referral assigned')]);

 page('consent','Fictional consent form & signature inventory',
  'The signed permissions record applies to this file and version only. The dossier uses simulated signature tokens instead of a real person’s signature.',
  ['The current consent page must be recorded as signed. An initialed draft and the author’s printed name are not a signed original.',
   'The permission is narrower than the initial records request. Do not write real contact details or infer blanket permission from an intake signature.'],
  [verify('dx-consent',C,'Consent version recorded',CP,'dx-r-consent','C'+consent,'C'+(consent-1),'revision','Use the active signed consent version, not the superseded form.'),
   verify('dx-consent-copy',C,'Signed source present',CP,'dx-r-original','Authenticated original filed','Draft initials only','attachment','A draft initial does not establish that the authorized original is filed.'),
   line('dx-consent-on','Signed on',signedDate),line('dx-draft-perm','Earlier request, retained for context',draftScope)]);

 page('disclosures','Permission addendum & copy restrictions',
  'Copy permission relates to simulated documents moving inside this invented clinic. Referral, interview, and review labels are not permissions in their own right.',
  ['Review the approved copy scope and restrictions together. “Requested” and “authorized” are separate columns.',
   'When writing your report, describe who may receive the simulation packet, not any in-game reason for seeking an assessment.'],
  [line('dx-requested-copy','Requested copy scope (not authority)',draftScope),
   verify('dx-scope',C,'Authorized copy scope entered',CP,'dx-r-permission',scope,draftScope,'policy','Copy the exact narrow scope shown on the signed permission.'),
   verify('dx-shared',C,'Restrictions applied',CP,'dx-r-share','Internal only · no external copies','External copy enabled','policy','The signed restriction excludes all external copies.'),
   line('dx-disclosure-list','Authorized destinations','Only the current internal scanner directory')]);

 page('appointment','Interview appointment record',
  'The assessor booked a fictional records interview. This is a timeline record for file integrity, not a report of what was discussed.',
  ['The first date and start time below correspond to the authentication log. A waiting-room arrival may be earlier.',
   'Confirm the official interview identifier and times against the Interview source register. The scene is entirely administrative.'],
  [verify('dx-session',T,'Linked interview source ID',TR,'dx-r-session',session,session+'-Q','reference','Use the authenticated interview ID, not the waiting-room note.'),
   verify('dx-session-start',T,'Verified recording start',TR,'dx-r-start',sessionTime,stamp(startHour,startMinute+5),'time','Copy the verified start rather than the timestamp on the handwritten copy.'),
   line('dx-cal-day','Session day',received),line('dx-session-end','Recorded clock-out',second),line('dx-calendar-status','Appointment state','Interview notes received')]);

 page('interview','Interview notes · records-only transcript',
  'The transcript records who delivered the simulated forms and when they were indexed. Nothing about the client’s health, test answers, or the substance of the interview is included.',
  [sessionTime+' — '+speaker+': “The sealed file is on the index cart. Please record the source marker without opening extra copies.”',
   second+' — Recorder: “I attached the transcript identifier. The earlier typeset copy should stay with the draft notes, not in the signed record.”'],
  [verify('dx-transcript',T,'Authenticated transcript revision',TR,'dx-r-transcript','T'+transcript,'T'+(transcript-1),'revision','Match the authenticated interview revision, not the earlier proof.'),
   verify('dx-recording',T,'Recording provenance status',TR,'dx-r-recording','Authenticated room transcript','Unauthenticated desk annotation','custody','The source register identifies the authenticated transcript.'),
   line('dx-int-id','Recorder’s index note',session+' · transcript metadata only')]);

 page('witness','Interview addendum & source attachments',
  'This addendum indexes a transcript cover, an administrative chronology and a second-reader check-in note. It does not represent an independent assessment.',
  ['An interview packet contains one of each numbered attachment. Do not count the unsigned rehearsal copy.',
   'The second reader confirms that the attachment list matches what was logged, not that any statement or impression is clinically correct.'],
  [line('dx-attach-inv','Active attachments','Transcript cover / chronology / second-reader receipt'),
   verify('dx-interview-count',T,'Verified attachment count',TR,'dx-r-count','3','4','quantity','Count the three authenticated attachments only. The rehearsal is not part of the interview record.'),
   line('dx-note-extra','Retained but excluded','Unsigned rehearsal copy'),line('dx-second-reader','Index check-in by',secondReviewer)]);

 page('exercise-cover','Fictional Petrichor exercise · form control',
  'Petrichor is an invented page-assembly game. Its rose, leaf, and star tiles represent archive routing symbols, never mental health symptoms or a participant’s abilities.',
  ['The catalog names the active example form. It does not define real standards, thresholds, or diagnostic criteria.',
   'Check edition, scorecard reference, and authorization. A playable practice card has the same layout but cannot replace the signed office copy.'],
  [verify('dx-form',X,'Current approved form edition',EX,'dx-r-form','P'+edition,'P'+(edition-1),'revision','The signed exercise catalog identifies the current edition.'),
   verify('dx-exercise-id',X,'Fictional exercise sheet ID',EX,'dx-r-exercise',worksheetId,worksheetId+'-PRACTICE','reference','Copy the active worksheet key, not the practice sample.'),
   line('dx-edition-info','Instrument','Petrichor Tile Ledger · invented archive game'),line('dx-form-scope','Purpose','Roll up storage labels only')]);

 page('exercise-tallies','Petrichor symbol tally & roll-up',
  'Recompute the office’s archive-point total for the submitted tile counts. This arithmetic is about printed storage tags, not a clinical metric, threshold, or outcome.',
  ['Use (rose count × rose weight) + (leaf count × leaf weight) + (star count × star weight). Enter the total on your worksheet. The individual counts and weights on this page are verified.',
   'Only mark the declared total when it differs from the calculation. A higher number is not better or worse and has no clinical meaning.'],
  [line('dx-rose','Rose tiles counted',rose),line('dx-rose-weight','Rose archive points per tile',1),
   line('dx-leaf','Leaf tiles counted',leaf),line('dx-leaf-weight','Leaf archive points per tile',2),
   line('dx-star','Star tiles counted',star),line('dx-star-weight','Star archive points per tile',wide),
   verify('dx-total',X,'Declared archive-point total','Petrichor symbol tally · counts × weights','@points',points,points+1+draw(4),'amount','Multiply each tile count by its printed weight and add the three contributions. Archive points have no clinical meaning.')]);

 page('exercise-copy','Petrichor transfer record & edit history',
  'The archive prep desk copied the exercise metadata for the specialist’s records tray. The desk stores the page and the edition, not an assessment of the player or the client.',
  ['Compare the state of the exercise copy with the catalog. An unsigned sample may look printed and complete but lacks the approved trace.',
   'The edited draft is retained for version history. It is not sent onward with cleared records.'],
  [verify('dx-editions-status',X,'Exercise copy authentication',EX,'dx-r-auth','Verified filed example','Unsigned training example','attachment','The verified example is the only copy authenticated in the signed catalog.'),
   line('dx-exercise-edits','Edit history','Draft intake label retained · no authority'),line('dx-exercise-usage','Use restriction','Game archive metadata only')]);

 page('evidence','Evidence receipt & attachment inventory',
  'The envelope is paper evidence of which entries reached the desk. A checklist cannot establish provenance without the actual sealed-envelope identifier.',
  ['Check the seal against the Evidence chain register, then compare the source marker on the next page.',
   'The packet contains only invented material. Do not add a real document, phone number, or records request.'],
  [verify('dx-envelope',E,'Evidence envelope recorded',ER,'dx-r-envelope',evidence,evidence+'-D','reference','The signed chain register supplies the accepted evidence envelope ID.'),
   verify('dx-seal',E,'Recorded seal marker',ER,'dx-r-seal',checksum,checksum+'-REPLACE','custody','A replacement seal suggestion was never authenticated. Match the seal on record.'),
   line('dx-inventory','Inventory as delivered','Permission form / interview cover / exercise form / specialist record')]);

 page('provenance','Evidence provenance & authentication log',
  'Two origin labels travelled with the envelope. The line marked as active must identify the verified source, not a reference copied from a draft office label.',
  ['The “earlier label” remains visible for traceability. Treat it as context, not a mistake by itself and not an authority.',
   'If the active mark is wrong, pin that cell on this page. Cite the register evidence in your notes.'],
  [line('dx-old-origin','Earlier label (no authority)','SRC-DRAFT'),
   verify('dx-origin',E,'Active evidence provenance marker',ER,'dx-r-source',evidenceSource,'SRC-DRAFT','custody','The active provenance marker must match the accepted source in the chain register.'),
   line('dx-origin-channel','Received through','Internal sealed trolley'),line('dx-indexed-on','Recorded on',received)]);

 page('handover','Custody timeline & release boundary',
  'Follow the envelope through its inventory seal, intake index and named records custodian. Custody verification records who checked the paperwork, not who saw or treated a client.',
  ['Match the current custody assignment. The initial checker and the authorized keeper are separate roles.',
   'Write discrepancies as document corrections. Do not make recommendations about how a real person should be assessed or treated.'],
  [line('dx-checker','Initial inventory by',sender),
   verify('dx-custodian',E,'Authorized records custodian',ER,'dx-r-keeper',secondReviewer,sender,'custody','The named records custodian is not the referring-office sender.'),
   line('dx-handoff-one','Handoff 1','Sealed envelope → Intake index'),line('dx-handoff-two','Handoff 2','Intake desk → Records custodian')]);

 page('draft-impression','Fictional assessment cover · draft impression note',
  'This is an intentionally retained draft. “Working impression” on this form means a guess about filing readiness, not a clinical hypothesis and not a label for a person.',
  ['The first clerk wrote “ready to circulate” before locating the signed specialist record. That statement remains in the historical box so you can trace where a wrong copied status could have come from.',
   'Do not mark the archived draft; verify the declared current status on the following sheet using the signed outcome.'],
  [line('dx-draft-note','Unsigned assessment note','DRAFT-'+notice),line('dx-draft-ready','Draft working filing impression','Ready to circulate'),
   line('dx-draft-why','Draft preparation reason','Anticipated receipt of the signed cover'),line('dx-draft-warning','Authority','None · retained for document history')]);

 page('current-impression','Specialist record extract & documented working status',
  'This is the copy the receiving clerk will rely on for case-index routing. The formal specialist record controls the file status. Neither the record nor this game states a diagnosis.',
  ['Compare both the signed note identifier and the current filing impression. The historical phrase on the draft cannot be cited as authorization.',
   'If the document disagrees with the signed specialist record, ask for a corrected copy in your report. Do not infer the specialist’s clinical thinking.'],
  [verify('dx-notice',S,'Referenced signed specialist note',SR,'dx-r-notice',notice,'DRAFT-'+notice,'reference','Only the signed specialist note is authoritative.'),
   verify('dx-working',S,'Current working filing impression',SR,'dx-r-working','Ready for document check only','Ready to circulate','policy','The specialist record authorizes document verification only. The earlier draft is not final.'),
   line('dx-scope-of-status','Applies to','Paperwork status only · not a clinical conclusion')]);

 page('signoff','Specialist countersignature & case hold',
  'A fictional specialty reviewer and a records custodian sign two distinct attestation boxes. Neither is your review signature, and neither indicates that any real assessment occurred.',
  ['The countersignature token in the signed outcome belongs to the designated specialist reviewer. The submitter cannot supply a substitute.',
   'The file stays restricted until administrative verification. No person’s eligibility, treatment, or diagnosis is up to the records clerk.'],
  [line('dx-reviewer','Fictional specialist reviewer',reviewer),
   verify('dx-signature',S,'Recorded specialist countersignature',SR,'dx-r-sign',signature,'COUNTERSIGN-PENDING','attachment','The packet must reproduce the registered sign-off token, not a pending stamp.'),
   verify('dx-hold',S,'Current case-index hold',SR,'dx-r-hold','Restricted pending paperwork audit','Cleared for public copies','policy','The signed hold remains active until the administrative audit.'),
   line('dx-sign-dated','Record authenticated on',signedDate)]);

 page('letters','Restricted desk messages & clarification log',
  'These short notes show how the front desk and specialist office handed over the same file. They contain no clinical interview material or identifying contacts beyond invented staff.',
  ['08:45 — Intake: “There is a training exercise copy in the chronology. Please rely on the current catalog entry.”',
   '13:10 — Specialist office: “The early note says ready to circulate, but that was before the signed file-status record was indexed.”',
   '15:20 — Records: “Put the inventory, cover and report into the scanner. The authenticated reference file stays on this desk.”'],
  [line('messageThread','Internal message thread',token('MSG')),line('dx-letter-purpose','Context only','Not a marking target or authority')]);

 page('safe','Records audit declaration & reviewer checklist',
  'You are an administrative clerk in a fictional simulation. Your decision is whether the submitted paperwork is complete and consistent. Do not diagnose a person or write clinical advice.',
  ['Check the referral and consent, then interview metadata, the made-up exercise, evidence provenance, and sign-off. The Case Comparison Desk can show mismatches but will not fill in any findings.',
   'In the Verification Worksheet, use official references and recalculate archive points. Write findings, paperwork corrections, and the next internal clerk action in your own words.',
   'Send for internal filing if the packet is clean; return for administrative corrections if any verified discrepancy remains. Remove non-source scans, restore original order, and sign as a fictional clerk.'],
  [line('dx-role','Reviewer role','Administrative records clerk'),line('dx-data','Data permitted','Entirely fictional game data')]);

 page('send','Restricted transmittal & post-audit lane',
  'The scanner routes the simulated dossier to the named internal office. Complete the report and fictional ink marks first, then transcribe the scanner directory into the routing form.',
  ['Compare the current transmittal version and authorized post-check lane. Your note does not cancel the restrictions on the signed permissions record.',
   'Scanning is simulated. The packet does not go to any real specialist, service, server recipient, or patient.'],
  [verify('dx-revision',S,'Transmittal version',SR,'dx-r-rev','R'+rev,'R'+(rev-1),'revision','Copy the active transmittal version from the signed specialist outcome record.'),
   verify('dx-lane',S,'Post-audit internal lane',SR,'dx-r-lane',lane,'Outer desk copy queue','policy','Use the signed internal routing lane, not the temporary outer desk queue.'),
   line('dx-trans-case','Packet family','Fictional diagnostic assessment'),line('dx-send-scope','Dispatch type','Simulated internal records transfer')]);

 ref('dx-intake','Intake & consent',IR,'Authoritative intake extract for '+id+'. Only the active referral may be used for registration.',
  ['The reception batch identifies the sealed envelope queue. The accepted receipt identifies the verified record. Do not use one in place of the other.'],
  [line('dx-r-client','Registered fictional client',applicant),line('dx-r-ref','Active evaluation referral key',rf),line('dx-r-track','Registered assessment stream',covered),line('dx-r-receipt','Verified intake receipt',receipt)]);
 ref('dx-permissions','Intake & consent',CP,'Restricted copy and consent record. The copy scope is deliberately narrower than the initial request.',
  ['This simulated permission is specific to this fictional file. It does not authorize distribution of anything in a real setting.'],
  [line('dx-r-consent','Active signed consent version','C'+consent),line('dx-r-original','Required signed source status','Authenticated original filed'),
   line('dx-r-permission','Authorized copy scope',scope),line('dx-r-share','External copy restriction','Internal only · no external copies')]);
 ref('dx-interview','Interview & exercise',TR,'Verified administrative record of which source document belongs in the dossier.',
  ['Use the authenticated source and revision; reception and rehearsal notes do not count as part of the verified record.'],
  [line('dx-r-session','Verified interview source ID',session),line('dx-r-start','Authenticated recording start',sessionTime),
   line('dx-r-transcript','Authenticated transcript revision','T'+transcript),line('dx-r-recording','Approved provenance','Authenticated room transcript'),
   line('dx-r-count','Verified interview attachments',3)]);
 ref('dx-catalog','Interview & exercise',EX,'A catalog for a made-up tile inventory game, not a clinical instrument.',
  ['Weights and counts are printed together on the roll-up page. Recompute archive points there; no interpretation or cutoff exists.'],
  [line('dx-r-form','Current fictional form edition','P'+edition),line('dx-r-exercise','Approved fictional exercise sheet',worksheetId),line('dx-r-auth','Approved copy status','Verified filed example')]);
 ref('dx-chain','Evidence & outcome',ER,'Signed snapshot of the file’s source labels and authorized keeper.',
  ['Use the accepted envelope, seal and source marker together. The unsigned duplicate label is not an alternate authority.'],
  [line('dx-r-envelope','Verified evidence envelope',evidence),line('dx-r-seal','Accepted seal marker',checksum),
   line('dx-r-source','Active provenance marker',evidenceSource),line('dx-r-keeper','Authorized records custodian',secondReviewer)]);
 ref('dx-outcome','Evidence & outcome',SR,'Signed fictional specialist record about routing and administrative readiness only.',
  ['The file remains restricted pending the paperwork audit. Even after an administrative release, all copy restrictions stay in place.'],
  [line('dx-r-notice','Filed specialist note ID',notice),line('dx-r-working','Verified current filing impression','Ready for document check only'),
   line('dx-r-sign','Specialist countersignature',signature),line('dx-r-hold','Authorized case-index hold','Restricted pending paperwork audit'),
   line('dx-r-lane','Approved post-audit internal lane',lane),line('dx-r-rev','Active transmittal version','R'+rev)]);

 // Seeded samples, deliberately including occasional clean files. Correct values and all source pages remain stable across a return.
 const order=specs.map((_,i)=>i);
 for(let i=order.length-1;i>0;i--){const j=draw(i+1);[order[i],order[j]]=[order[j],order[i]];}
 const wrong=new Set(order.slice(0,n%13===0?0:7+draw(5)));
 specs.forEach(({cell,good,bad,kind,reason},i)=>{
  if(wrong.has(i)){cell.value=bad;answers[cell.key]={kind,reason,found:bad,want:good,correct:good};}
 });
 const route={recipient:cat.officer,team:cat.desk,building:cat.place,room:cat.room,mailbox:cat.mailbox,channel:cat.channel,copy:'Confidential Records Desk',subject:id+' / '+cat.code};
 return {n,id,nm:applicant,cat,event,context,pages,refs,answers,checks,route,diagnostic:true,psychology:true,
  profile,complexity:'deep',packet:G.makePacket(pages,n,'deep')};
}
const rulingProfile='diagnostic-ruling';
const rulings=[
 ['rose','Rose Echo Pattern'],['silver','Silver Drift Pattern'],['loop','Loopglass Pattern'],
 ['none','No matching game diagnosis'],['defer','Defer: insufficient or conflicting evidence']
];
const rulingNotes=[
 ['dxSupport','Supporting evidence','Cite two authenticated sheets and connect their observations to the rule you used. If deferring, name the gap or conflict.'],
 ['dxDifferential','Alternative you considered','Name the next plausible game diagnosis or environmental explanation. Which observation ruled it out, or why is it unresolved?'],
 ['dxNext','Fictional next step','Say what the simulated assessment team should record or confirm. Do not prescribe care or enter real health information.']
];
const rulingLabel=id=>rulings.find(([key])=>key===id)?.[1]??dsmRulings.find(([key])=>key===id)?.[1]??Clinical.labels.find(([key])=>key===id)?.[1];
function evaluate(e){
 if(!e.complete||e.conflict)return 'defer';
 if(e.fixture)return 'none';
 const eligible=e.days>=4&&e.settings===2;
 if(!eligible)return 'none';
 if(e.rose&&e.silver)return e.linked?'loop':'defer';
 return e.rose?'rose':e.silver?'silver':'none';
}
function caseEvidence(n){
 const variants=[
  [1,0,0,0,1,1,0,0],[0,1,0,0,1,1,0,0],[1,1,1,0,1,1,0,0],[1,1,0,0,1,1,0,0],
  [1,0,0,1,1,1,0,0],[0,1,0,0,1,0,0,0],[1,0,0,0,0,1,0,0],[0,0,0,0,1,1,0,0],
  [1,1,1,0,1,1,1,0],[0,1,0,0,1,1,0,1],[0,1,0,1,1,1,0,0],[0,0,0,0,1,1,1,0]
 ];
 const seed=(Math.imul((n>>>0)^0xa5cc29,0x45d9f3b)^Math.floor(n/4294967296))>>>0;
 const [rose,silver,linked,fixture,long,two,missing,conflict]=variants[((seed^(seed>>>16))>>>0)%variants.length];
 return {rose:!!rose,silver:!!silver,linked:!!linked,fixture:!!fixture,days:long?4+((seed>>>8)%6):2+((seed>>>8)%2),settings:two?2:1,complete:!missing,conflict:!!conflict};
}
function addRuling(G,c){
 const e=caseEvidence(c.n);
 const page=(id,name,intro,p,lines)=>({id,name,intro,p,lines});
 const extra=[
  page('dx-interview-extract','F-1 · Client interview extract',
   'The transcript below is part of Petalbrook’s imaginary world. These events cannot occur in a real psychological assessment.',
   [e.rose?'“When the rose chime ends, my own spoken word briefly hangs in the air as a pink double. It happens when I speak, not when someone else speaks.”':'“When the rose chime ended, I said my name twice. No pink double appeared either time.”',
    e.silver?'“As I leave a silver square, my shadow waits behind until I take the next step.”':'“My shadow moved with me immediately when I left the silver square.”',
    'The interview is a lead. Confirm each claimed event on the signed observation sheet instead of treating this account as the decision.'],
   [line('dx-rule-interview','Authority','Client account · confirmation required')]),
  page('dx-day-log','F-2 · Signed event diary',
   'This verified summary counts days on which the Annex logged a simulation event or test session. Settings are the places with a documented session, not every room the client visited.',
   ['The reference uses the signed diary for duration and setting. The Petrichor inventory on the earlier forms only checks storage and is irrelevant to your diagnosis.'],
   [line('dx-rule-days','Distinct diary days',e.days),line('dx-rule-settings','Verified settings',e.settings===2?'Rose room and garden booth':'Rose room only')]),
  page('dx-observation','F-3 · Witnessed observation and sequence',
   e.complete?'The observer signed the outcomes below. An observed sequence is different from two reports placed next to each other.':'The signature strip is missing. The values shown are transcribed from an unsigned observer draft, not authenticated evidence.',
   [e.linked?'The observer watched a pink speech double appear and the shadow lag immediately afterward in the same trial.':'No signed trial links a pink speech double to a shadow lag in one sequence.'],
   [line('dx-rule-rose','Rose chime trial',e.rose?'Pink speech double observed':'No pink speech double'),line('dx-rule-silver','Silver square trial',e.silver?'Shadow lag observed':'No shadow lag'),line('dx-rule-sequence','Same-trial linkage',e.linked?'Observed in sequence':'Not observed'),line('dx-rule-attested','Observer attestation',e.complete?'Signed':'Missing')]),
  page('dx-control','F-4 · Equipment control and review',
   'A separate technician ran the room projection rig without the fictional client. Check this sheet before filing a conclusion.',
   [e.fixture?'The technician reproduced all recorded effects with the room projector alone. With the projector disconnected, none of the effects could be reproduced.':'The technician checked playback and projection. The rig alone did not reproduce the claimed effects.',
    e.conflict?'The signed independent read contradicts F-3 on whether the silver-square shadow lag occurred. Neither verified record supersedes the other.':'The independent read did not record a contradiction with the witnessed observation.'],
   [line('dx-rule-control','Environmental explanation',e.fixture?'Confirmed projection artifact':'No projection artifact confirmed'),line('dx-rule-conflict','Independent signed conflict',e.conflict?'Unresolved':'None registered')])
 ];
 const cut=c.pages.findIndex(p=>p.id==='signoff');
 c.pages.splice(cut,0,...extra);
 c.pages.forEach((p,i)=>{p.type='Diagnostic dossier · '+String(i+1).padStart(2,'0');});
 c.refs.push({...page('dx-rulebook','Fictional Diagnostic Desk Manual · Petalbrook only',
  'These are invented diagnosis names for impossible events in the game’s world. This desk manual is not a real clinical standard and cannot be applied to people.',
  ['Start with F-3 and F-4. If the required observation is unsigned or signed records conflict, defer. If a projection artifact fully explains the effects, file no matching game diagnosis.',
   'Next check F-2: a matching diagnosis requires at least four distinct diary days and two verified settings. If either is below that, file no matching game diagnosis.',
   'After those checks, use the signed observation: Rose Echo Pattern means a pink speech double alone; Silver Drift Pattern means a shadow lag alone; Loopglass Pattern requires both, witnessed in sequence within the same trial.',
   'If both effects are observed but there is no verified same-trial sequence, defer. If neither effect is observed, file no matching game diagnosis.',
   'Document what supports the decision, which alternative you considered, and what the simulated team should record or verify next.'],
  [line('dx-game-authority','Applies to','Petalbrook game diagnoses only')]),
  folder:'Diagnosis desk manual',type:'Signed reference · retain at desk'});
 const edit=(id,intro,p)=>Object.assign(c.pages.find(p=>p.id===id),{intro,p});
 edit('safe','You play the fictional assessment reviewer. Verify the records, then use the Diagnosis Desk Manual to make a game-only diagnosis for the fictional client.',
  ['Read F-1 through F-4 and the manual. A missing signature, unresolved conflict, or a confirmed equipment explanation changes which conclusion you can file.',
   'In Write report, enter your diagnosis, supporting evidence, alternative considered, and next step. The ordinary disposition is separate: it only says whether the submitted documents need corrections.',
   'Sign and dispatch the simulated packet. Never use this game as a real test or enter real health information.']);
 const impression=c.pages.find(p=>p.id==='current-impression');
 impression.intro='The signed specialist extract controls where the file goes. Its filing status is not a diagnosis. Work out the fictional assessment separately using F-1 to F-4.';
 const signoff=c.pages.find(p=>p.id==='signoff');
 signoff.p[1]='The file stays restricted until the paperwork audit. This earlier sign-off authenticates the routing record, not your fictional diagnosis.';
 c.event='Fictional diagnostic assessment';
 c.context='Review '+c.nm+'’s fictional assessment packet, then make an in-game diagnosis using the Petalbrook manual. No real conditions or tests are used.';
 c.profile=rulingProfile;
 c.ruling=evaluate(e);
 c.packet=G.makePacket(c.pages,c.n,'deep');
 return c;
}
const dsmProfile='diagnostic-dsm';
const dsmRulings=[
 ['dsm-panic','Panic Disorder'],['dsm-social','Social Anxiety Disorder'],['dsm-phobia','Specific Phobia'],
 ['dsm-none','None of these diagnoses supported'],['defer','Defer: insufficient or conflicting evidence']
];
const choicesFor=collection=>!collection||collection==='anxiety'?dsmRulings:collection==='mixed'
 ?[...dsmRulings.slice(0,3),...Clinical.labels,...dsmRulings.slice(3)]
 :[...Clinical.labels.filter(([id])=>Clinical.ids[collection]?.includes(id)),...dsmRulings.slice(3)];
const optionsFor=c=>c?.dsm?choicesFor(c.collection):rulings;
const dsmProfiles=new Map(Clinical.collections.flatMap(([key,,profile])=>[[profile,key],['diagnostic-study-'+key,key]]));

// Authored training scenarios, not a screening algorithm, scale, or reproduction of the DSM.
// Each row has an authored response limited to the options for that one fictional case.
const socialVignettes=[
 ['I’m all right on the way to work. It’s the morning meeting I keep pulling out of. I’m scared the team will read my shaking as incompetence.',
  'Invitations to lunch and speaking in meetings both bring on fear of being judged. The same activities are comfortable alone.',
  'Declined to lead team meetings and stopped eating with coworkers.',
  'Routine staff meetings and friendly lunches offered no documented pattern of ridicule. The clinician assessed the fear as disproportionate in this context.'],
 ['I like the class material. The part I dread is reading out loud and seeing everyone turn to look at me.',
  'Fear also arises when asking a cashier for help or being introduced to a new group. The feared outcome is embarrassment or rejection.',
  'Moved to a different course to avoid participation and often leaves shops without asking for necessary help.',
  'The instructor confirmed that reading tasks were supported and the class had not ridiculed the client. The assessor documented marked anxiety across ordinary low-risk interactions.']
];
const phobiaVignettes=[
 ['an elevator','I’m fine in the lobby with other people. It’s the moment I see the elevator doors opening that I panic, even if nobody is with me.',
  'Avoids elevators, takes the stairs, and has missed appointments on floors they cannot comfortably reach on foot.',
  'No broader pattern of fearing places where help or escape might be unavailable. The fear is confined to riding an elevator with its particular motion and doors.',
  'The elevators in the account were working normally. The intensity of the immediate response was out of proportion to the recorded risk.'],
 ['a dog on a lead','I want to take the shortcut through the park, but even a quiet dog on a lead makes me turn back.',
  'Takes a lengthy detour to avoid passing dogs and has stopped visiting friends whose dogs are kept nearby.',
  'No fear of judgment or broader fear of places where help might be difficult to reach. The response is confined to dogs, including calm, restrained ones.',
  'The record distinguishes ordinary caution around an aggressive animal from the marked fear immediately triggered by seeing a calm, restrained dog.'],
 ['a low pedestrian bridge','I can take a train and speak in groups. I still can’t cross the footbridge even when I’m with someone I trust.',
  'Avoids low footbridges and has repeatedly missed activities across the river.',
  'The response is tied to height itself rather than social judgment, fear of panic in multiple places, or intrusive thoughts.',
  'The events occurred on maintained bridges with barriers. The clinician assessed the reaction as disproportionate to the documented danger.']
];
function dsmStory(n){
 const key=(Math.imul((n>>>0)^0x933eb0c7,0x45d9f3b)^Math.floor(n/4294967296))>>>0;
 const draw=k=>((key^(key>>>16))>>>0)%k;
 const set=draw(11), social=socialVignettes[(key>>>5)%socialVignettes.length], phobia=phobiaVignettes[(key>>>9)%phobiaVignettes.length];
 const months=7+((key>>>17)%10), weeks=6+((key>>>16)%8);
 const routine=['at the kitchen table','folding laundry at home','while reading quietly in a familiar room'][(key>>>13)%3];
 const care='Signed clinician note: no better medical, medication/substance, or other psychiatric explanation was found in the fictional evaluation. This note is part of the authored case, not a test result.';
 const source='Intake, dated timeline, and clinician sign-off agree';
 const best=(answer,interview,setting,timing,impact,observation,comparison,medical=care,verified=source)=>({answer,interview,setting,timing,impact,observation,comparison,medical,verified});
 if(set===0||set===8)return best('dsm-social',social[0],social[1],months+' months; fear usually recurs in these situations',social[2],social[3],
  'Fast heartbeat and shaking occur in feared interactions. No recurrent unexpected attacks outside them were documented.');
 if(set===1||set===9)return best('dsm-phobia',phobia[1],'Immediate fear almost every time '+phobia[0]+' is encountered or anticipated; this also happens alone.',
  months+' months; consistent avoidance',phobia[2],phobia[4],phobia[3]);
 if(set===2||set===10)return best('dsm-panic','I wasn’t already afraid of where I was. The fear came on hard and fast. Since the attacks I keep changing my plans in case it happens again.',
  'Several attacks began without a predictable cue, including '+routine+' and during a quiet walk. They were not confined to a social situation or specific object.',
  weeks+' weeks of ongoing concern and changes in routine after the first attack',
  'Stopped exercising and canceled regular plans out of fear that physical sensations would set off another attack.',
  'The signed interview describes repeated abrupt surges peaking within minutes, including pounding heart, sweating, shaking, breathlessness and dizziness.',
  'They do not fear scrutiny, a particular object or fear being unable to get help in a broad range of situations. The concern centers on another unexplained attack.');
 if(set===3)return best('defer',social[0],social[1],
  'Only seven weeks are documented; the client and referral disagree on when the pattern began.',social[2],social[3],
  'The reported fear centers on being judged. No recurring uncued episodes were recorded, but there is no verified earlier timeline.',care,'Earlier onset and persistence are not yet established');
 if(set===4)return best('dsm-none','I was nervous about the first presentation, then comfortable after a couple of minutes. I gave the next one without much worry.',
  'Ordinary nerves around a new presentation, without a persistent fear of evaluation. Other social activities are comfortable.',
  'Two presentations over several weeks; no persistent pattern found','Attended all sessions as planned; no clinically significant distress or interference is documented.',
  'The observation recorded brief nerves proportionate to a new task. There was no avoidance or sudden surge with multiple physical symptoms.',
  'No specific phobic cue, recurrent unexpected attacks, or persistent fear of judgment is documented.');
 if(set===5)return best('defer','These spells feel like something might be wrong in my body. It started around a change in my health, and I don’t know whether the two are related.',
  'Some spells happened at rest without a clear psychological cue. The timing relative to the medical change has not been resolved.',
  'Six weeks after the first episode; continued worry is documented','Has put off taking public transport alone and asked a friend to accompany them on errands.',
  'Intake recorded several sudden episodes with racing heart, trembling, sweating and dizziness. The physical symptoms alone do not identify their cause.',
  'There is no established ongoing fear of scrutiny or a single phobic object.',
  'Medical assessment note: relevant history and results are pending. The fictional team has not ruled out a medical or medication-related explanation.','Medical review pending');
 if(set===6)return best('dsm-none','It was frightening, but I haven’t had another attack and haven’t changed my routine. I’ve gone back to all the same places.',
  'A single unexpected panic attack was recorded. No later unexpected attacks were found in follow-up.',
  'Three months of follow-up with no recurrence or persistent worry','Normal attendance and activities resumed; there is no ongoing avoidance or significant impairment.',
  'One abrupt surge peaking within minutes, with pounding heart, sweating, shaking and dizziness. An attack alone does not establish a disorder.',
  'No persistent fear of scrutiny or a specific cue was found during the interview and follow-up.');
 return best('defer','I avoid that room and usually leave as soon as the door closes. I’m not sure what I expect to happen.',
  'Two authenticated interviews give different accounts: one records fear of the enclosed space itself and one records fear of being seen visibly distressed.',
  months+' months of reported avoidance; the feared outcome remains unclear','Misses work sessions held in that room.',
  'Both interviews report clear distress and avoidance. Neither supersedes the other, and no clarifying interview has been signed.',
  'There are no documented unexpected attacks. The team still needs to clarify the context and feared outcome before making a choice.',care,'Signed accounts conflict on the main feared outcome');
}
function addDsm(G,c,version=dsmProfile){
 const collection=dsmProfiles.get(version);
 const expanded=collection!=='anxiety';
 const d=expanded?Clinical.story(c.n,collection,dsmStory):dsmStory(c.n);
 // Preserve the usual 20-sheet paperwork and four evidence positions. Older profiles retain their original content.
 addRuling(G,c);
 function replace(id,name,intro,p,lines){
  Object.assign([...c.pages,...c.refs].find(x=>x.id===id),{name,intro,p,lines});
 }
 replace('dx-interview-extract','F-1 · Client interview extract',
  'Fictional adult client. An intake worker recorded this first-person account. It is not a screening or self-report tool for the player.',
  ['“'+d.interview+'”','The assessor recorded where and when the difficulty occurs before looking for a broader pattern. Do not infer the final opinion from a single quote.'],
  [line('dx-case-context','Situations and triggers',d.setting),line('dx-case-source','Source','Signed fictional intake transcript')]);
 replace('dx-day-log','F-2 · Symptom timeline and daily functioning',
  'A follow-up summary distinguishes the length of the pattern from the date the person first contacted the Annex. Check the effect on everyday life.',
  ['A symptom, a brief fear response, or a single upsetting event is not the same as a diagnosis. Compare the pattern over time with the client’s functioning.'],
  [line('dx-case-time','Documented course',d.timing),line('dx-case-impact','Effect on daily life',d.impact)]);
 replace('dx-observation','F-3 · Clinical interview summary',
  'The fictional assessor recorded what was observed and what was reported without assigning a diagnosis. A signed observation does not settle a differential by itself.',
  [d.observation,'Compare this summary with the timeline. A feature shared by several conditions, such as a racing heart, does not distinguish them by itself.'],
  [line('dx-case-check','Cross-source status',d.verified)]);
 replace('dx-control','F-4 · Differential and medical review',
  'Read before deciding whether the documented pattern supports any of the options. Missing or contradictory information is not equivalent to a negative finding.',
  [d.comparison,d.medical,'There may be explanations outside the choices offered in the game. A no-match result only refers to the three listed diagnoses.'],
  [line('dx-case-scope','Review scope','Fictional clinical packet only')]);
 replace('dx-rulebook','Anxiety differential · Petalbrook case reference',
  'Original, simplified game reference using real DSM-5-TR diagnosis names. It is not the DSM, a diagnostic checklist, or a tool for real people.',
  ['Panic Disorder: think about multiple unexpected panic attacks, followed by at least a month of concern about another attack or its consequences, or problematic changes in behavior. A single attack, or attacks only in response to a specific feared situation, do not establish this pattern.',
   'Social Anxiety Disorder: ask what the person fears will happen when others can observe or evaluate them. Look for disproportionate, persistent fear of negative judgment, avoidance or marked distress in social settings, and meaningful distress or effects on daily life. These cases look for a pattern of at least six months, not passing nerves.',
   'Specific Phobia: look for an immediate, disproportionate fear tied to a particular object or situation, usually avoided or endured with intense anxiety. The pattern is typically six months or longer and causes substantial distress or interferes with life. Ask whether the fear is better explained by social judgment, a broad fear of not being able to escape or get help, or another cause.',
   'Defer if an essential part of the history is unknown, sources conflict, or a credible alternative has not been resolved. Use “None of these diagnoses supported” when the available evidence is sufficiently complete and does not support any of the three. Do not infer that a person has no mental-health concern.',
   'Game reference sources: American Psychiatric Association DSM-5-TR overview and anxiety-disorder guide; National Institute of Mental Health panic and social anxiety guides; SAMHSA DSM-5 specific phobia comparison. Links are in How to play.'],
  [line('dx-game-authority','Applies to','Authored fictional cases only')]);
 Object.assign(c.pages.find(p=>p.id==='safe'),{
  intro:'You play a fictional assessment reviewer. Verify the records, then write an opinion about this invented adult client using the Diagnosis desk manual.',
  p:['Read all four evidence sheets. Weigh the course over time, how functioning is affected, and whether an alternative explanation remains open.',
   'Write supporting evidence, the next plausible explanation you considered, and what the simulated team should document or clarify. The paperwork disposition is separate from the opinion.',
   'Never enter real names, symptoms or health details. This simulation does not assess you or anyone else.']
 });
 c.event='Fictional diagnostic assessment · Anxiety clinic';
 c.context='Review '+c.nm+'’s fictional file, compare the evidence, and write an in-game opinion. The diagnosis names are real; the client and records are invented.';
 if(expanded){
  const [,label]=Clinical.collections.find(([key])=>key===collection);
  c.collection=collection;
  c.event='Fictional diagnostic assessment · '+(collection==='mixed'?'Mixed desk':label);
  const differential=c.pages.find(p=>p.id==='dx-control');
  differential.p[2]='A no-match result only refers to the choices offered. More than one diagnosis can occur in real life; this game asks for the best-supported primary opinion for this particular file.';
  const reference=c.refs.find(p=>p.id==='dx-rulebook');
  const anxiety=collection==='mixed'?reference.p.slice(0,3):[];
  reference.name='Diagnostic differential · Petalbrook case reference';
  reference.p=[...anxiety,...choicesFor(collection).map(([id])=>Clinical.notes[id]).filter(Boolean),
   'Defer if an essential part of the history is unknown, sources conflict, or a plausible alternative is unresolved. Use “None of these diagnoses supported” if the evidence is sufficiently complete but does not support a listed option. Neither choice says there is no need for support.',
   'Look at history, functional impact and alternatives, not a single symptom. Co-occurring diagnoses are possible. This limited game form is not a real clinical decision tool.',
   'See the APA, CDC and NIMH references in How to play.'];
  c.pages.find(p=>p.id==='dx-observation').p[1]='Compare the summary with the timeline and differential note. A shared experience or a single observation is not enough to decide.';
 }
 if(version.startsWith('diagnostic-study-'))c.study=Study.make(c.n,d);
 c.profile=version;
 c.dsm=true;
 c.clinicalStory=d;
 c.ruling=d.answer;
 return c;
}
function rulingCheck(c,memo={}){
 if(!c?.ruling)return {missing:[],wrong:false};
 const missing=[];
 const valid=optionsFor(c).some(([id])=>id===memo.dxRuling);
 if(!valid)missing.push('dxRuling');
 for(const [key] of rulingNotes)if(!String(memo[key]??'').trim())missing.push(key);
 return {missing,wrong:valid&&memo.dxRuling!==c.ruling};
}
function install(G,B){
 if(!G||!B||G.profiles.includes(profile))return;
 const ordinaryMake=G.makeCase;
 G.profiles.push(profile,rulingProfile,...dsmProfiles.keys());
 G.makeCase=(n,opts)=>dsmProfiles.has(opts?.profile)?addDsm(G,makeCase(G,n,ordinaryMake),opts.profile):opts?.profile===rulingProfile?addRuling(G,makeCase(G,n,ordinaryMake)):opts?.profile===profile?makeCase(G,n,ordinaryMake):ordinaryMake(n,opts);
 for(const [k,fn] of Object.entries({fieldsFor:()=>worksheet,groupsFor:()=>groups,values,pairs,checkWorksheet})){
  const regular=B[k];
  B[k]=(c,...args)=>c?.diagnostic?fn(c,...args):regular(c,...args);
 }
}
return {profile,rulingProfile,dsmProfile,collections:Clinical.collections,install,optionsFor,dsmRulings,rulings,rulingNotes,rulingLabel,evaluate,rulingCheck};
});

