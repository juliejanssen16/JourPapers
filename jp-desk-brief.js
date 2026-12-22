/* Petalbrook clerk's procedural reference. No solution keys, diagnostic inference,
   autosubmission, or new saved state. All source navigation points to existing sheets. */
(function(root,factory){const api=factory();if(typeof module==='object')module.exports=api;else root.JPDeskBrief=api;})(globalThis,function(){
 'use strict';
 const esc=v=>String(v??'').replace(/[<>&"']/g,k=>({'<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;',"'":'&#39;'}[k]));
 const issues={
  identity:['Identity mismatch','A named client, applicant, witness or named person does not agree with the official identity. Use custody when the issue is the authorized keeper rather than an identity spelling.'],
  reference:['Reference or code mismatch','A reference number, identifier, seal serial, form ID, slot code or other recorded code differs from its approved value. Use revision for a version explicitly superseded.'],
  date:['Calendar date mismatch or outside window','A calendar date is wrong: the request falls outside permitted dates, or the effective/review date does not match the signed record or calculation. Both window boundary days count. Use time for clock times.'],
  classification:['Service, area or classification mismatch','The service allocation, queue bay, audience class, handover point, routing card or assessment stream differs. This is separate from the folder category selected in intake. An authorized copy scope or other permission condition belongs under policy.'],
  attachment:['Missing or invalid required evidence','A required signed original, signature, acknowledgement, voucher or attachment is absent, invalid or unsigned. A promise is not a received document.'],
  quantity:['Quantity or count mismatch','A requested quantity, headcount or verified attachment count exceeds its allowance or differs from the required count. A calculated total or remaining-stock balance is a different check.'],
  amount:['Budget or total calculation error','The declared total is not the result of the printed arithmetic, such as quantity × rate + adjustments. Mark the incorrect total, not the valid inputs.'],
  revision:['Wrong or outdated version','The submitted version, edition or revision is not the currently authorized one. An older copy explicitly retained as history is not automatically wrong.'],
  time:['Clock-time mismatch or outside window','A clock time differs from the verified timestamp, falls outside a permitted start/end window, or is later than the allowed time. Calendar dates use date; durations such as setup minutes use the relevant policy condition.'],
  custody:['Custody, provenance or handover mismatch','The authorized receiving officer, source/provenance marker, custodian, recording provenance or seal marker disagrees with the control record. A mismatched seal serial number or evidence-envelope ID is a reference/code mismatch.'],
  policy:['Policy, condition or procedure mismatch','A control condition is wrong: retention interval, setup/briefing duration, sealed-transfer condition, authorized copy scope, restriction, hold, filing impression or internal release lane. Compare the rule in force; a circular issue code itself is a reference mismatch.'],
  stock:['Stock reconciliation error','The remaining inventory does not equal the opening stock minus the documented allocation or movement. This differs from a request exceeding an allowance.'],
  other:['Unclassified query — review before dispatch','Use only as a temporary annotation when you are unsure. The supervisor checks specific error labels; revisit this mark and choose a supported type or remove it before dispatch.']
 };
 const severities={
  routine:['Routine · small administrative correction','A minor correction or clarification. Severity is your own office judgment, not a scored answer.'],
  important:['Important · material record difference','A meaningful mismatch affecting the reliability of the paperwork. Severity is your judgment, not a scored answer.'],
  blocking:['Blocking · cannot proceed until resolved','A problem with required authorization, evidence or a comparable essential control. All genuine discrepancies require the corrections disposition in this game; your severity is not graded.']
 };
 const disposition={
  release:['Release for processing — no paperwork errors','The reviewed packet has no valid discrepancies. It can go to the receiving fictional team for its next administrative step; this is not approval of real care.'],
  corrections:['Return for corrections — one or more errors','The submitted packet has at least one valid discrepancy. Send the annotated review to the designated fictional team; they can correct and return the packet.']
 };
 const choices={
  parks:'Appointments, bookings or changes to a consultation.',
  post:'Referrals, transfers or fictional assessment intake.',
  library:'Consent, copies, confidentiality or records access.',
  market:'Group registration, workshops or group-session scheduling.'
 };
 const stageNotes=[
  ['Acknowledge the incoming jacket','Classify the service, not an individual error. Keep one original of every numbered source page, upright and in order. References are kept separately at the desk.'],
  ['Review the submitted copy against office records','Read the source sheet and the matching signed reference. Mark the incorrect submitted line only; a historical note, permitted variation or correct reference is not an error. Pin useful evidence separately.'],
  ['Prepare the outgoing review memo','First transcribe the correct official data (not the incorrect submitted values). Then explain findings, requested corrections and the next action. A clean packet still needs a memo.'],
  ['Attest the version you reviewed','Enter a fictional clerk name and desk code, then draw both signatures. Changes to the signed paperwork clear the signatures because the next copy must be signed again.'],
  ['Deliver the authorised copy','Load the packet only when the checklist is ready. Transcribe the directory by hand, then send the simulated dispatch. If the supervisor returns it, repair the cited items and rescan; all your written work stays in the draft.']
 ];
 const worksheetKeys={
  legalName:['r-name'],officialRef:['r-id'],area:['r-area'],earliest:['r-from'],latest:['r-to'],capacity:['r-qty'],
  recomputed:['budgetQty','fee','extras','vat'],revision:['r-rev'],evidence:['r-proof'],approvedSlot:['r-ext-slot'],
  authorizedKeeper:['r-ext-keeper'],layoutCode:['r-ext-layout'],feeSubtotal:['ext-fee-count','ext-fee-rate','ext-credit-applied'],
  linkedVenue:['lr-venue'],linkedAmendment:['lr-amendment'],linkedEffective:['lr-date'],
  circularIssue:['c-index-intake','c-index-class','c-old-code','c-new-code'],
  circularEffective:['c-index-intake','c-index-class','c-old-effective','c-new-effective'],
  circularReviewBy:['c-index-intake','c-index-class','c-old-days','c-new-days'],
  dxClient:['dx-r-client'],dxRef:['dx-r-ref'],dxTrack:['dx-r-track'],dxConsent:['dx-r-consent'],dxPermission:['dx-r-permission'],
  dxInterview:['dx-r-session'],dxTranscript:['dx-r-transcript'],dxForm:['dx-r-form'],dxTotal:['dx-rose','dx-leaf','dx-star','dx-rose-weight','dx-leaf-weight','dx-star-weight'],
  dxEnvelope:['dx-r-envelope'],dxProvenance:['dx-r-source'],dxImpression:['dx-r-notice'],dxSignoff:['dx-r-sign'],dxHold:['dx-r-lane']
 };
 const baseChecks={name:['r-name'],reference:['r-id'],eventDate:['r-from','r-to'],area:['r-area'],evidence:['r-proof'],qty:['r-qty'],total:['budgetQty','fee','extras','vat'],revision:['r-rev']};
 // Only source names and IDs, never values, verdicts or the answer key.
 function sources(c,keys){
  const found=[];for(const k of keys??[]){const d=[...(c.refs??[]),...(c.pages??[])].find(p=>p.lines?.some(l=>l.key===k));if(d&&!found.some(p=>p.id===d.id))found.push({id:d.id,name:d.name});}
  return found;
 }
 function worksheetSources(c,key){
  if(key==='dxRuling')return [...(c.pages??[]).filter(p=>/^F-[1-4] ·/.test(p.name)),...(c.refs??[]).filter(p=>p.id==='dx-rulebook')].map(p=>({id:p.id,name:p.name}));
  return sources(c,worksheetKeys[key]);
 }
 function markSources(c,key){
  const q=c.checks?.find(x=>x.key===key);
  if(q?.policyLine&&c.circulars)return sources(c,['c-index-intake','c-index-class','c-old-code','c-new-code']);
  if(q?.inputs?.length)return sources(c,q.inputs);
  if(q?.ref)return sources(c,[q.ref]);
  return sources(c,baseChecks[key]);
 }
 function help(map,key,fallback){return map[key]?.[1]??fallback}
 function brief(c,d){
  const [title,instruction]=stageNotes[d.step]??stageNotes[0];
  const prefix=c.revision?'RETURNED FOR REVIEW':'OFFICE ASSIGNMENT';
  const unit=c.psychology?'Petalbrook reception':'Petalbrook civic intake';
  const counts=d.packet?.filter(x=>x.kind==='source').length??c.pages?.length??0;
  return '<aside class="jp-brief" aria-label="Clerk assignment"><div class="jp-brief-top"><span class="jp-brief-seal" aria-hidden="true">PB</span><div><span class="eyebrow">'+prefix+' · '+esc(c.id)+'</span><strong>'+esc(title)+'</strong><small>From '+unit+' · '+esc(c.nm)+' · '+counts+' original sheets</small></div><span class="jp-brief-stage">Step '+(d.step+1)+' of 5</span></div><p>'+esc(instruction)+'</p><details class="jp-brief-fold"><summary>Read the reception handover</summary><p>'+esc(c.context)+'</p><p>'+esc(c.diagnostic?'The diagnostic opinion and the administrative disposition are two different decisions. Only invented information belongs in this simulation.':c.linked?'Keep both folders and match the signed amendment to the original file.':c.circulars?'Use the signed issue in force for the original intake, not simply the newest date.':'The original is retained at the desk; the receiving department gets the reviewed packet.')+'</p></details></aside>';
 }
 function categoryGuide(c,cats){return '<details class="jp-choice-guide"><summary>Which department should receive this intake?</summary><dl>'+cats.map(cat=>'<dt>'+esc(cat.name)+'</dt><dd>'+esc(c.psychology?choices[cat.key]??cat.caseType:cat.caseType+'.')+'</dd>').join('')+'</dl><p>Read the requested service on the intake cover. Do not select based on the location of an error or the recipient’s name.</p></details>';}
 function issueGuide(){return '<details class="jp-choice-guide"><summary>Clerk’s error label reference</summary><dl>'+Object.entries(issues).map(([,v])=>'<dt>'+esc(v[0])+'</dt><dd>'+esc(v[1])+'</dd>').join('')+'</dl></details>';}
 function sourceButtons(c,key){return worksheetSources(c,key).map(p=>'<button type="button" class="jp-source-link text-btn" data-jp-brief-source="'+esc(p.id)+'" data-jp-brief-field="'+esc(key)+'" aria-label="'+esc('Read '+p.name+(key==='dxRuling'?' for the fictional opinion':' for this worksheet field'))+'">Read: '+esc(p.name)+'</button>').join('');}
 function dxChoice(id,label){
  if(id==='defer')return 'Defer — evidence missing or conflicting';
  if(id==='none'||id==='dsm-none')return 'None of the listed diagnoses supported — record sufficient';
  if(id==='dsm-reading')return 'Dyslexia (Specific Learning Disorder: reading)';
  if(id==='dsm-math')return 'Dyscalculia (Specific Learning Disorder: mathematics)';
  return label;
 }
 return {esc,issues,severities,disposition,stageNotes,worksheetSources,markSources,help,brief,categoryGuide,issueGuide,sourceButtons,dxChoice};
});
