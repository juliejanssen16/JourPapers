(function(root,factory){
 const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.JPPsychology=api;
})(globalThis,function(){
 'use strict';
 const categories=[
  {key:'parks',name:'Appointments',icon:'◷',caseType:'Psychology appointment request',unit:'appointment materials packs',place:'Petalbrook Psychology Centre',districts:['Willow consult suite','Hazel consult suite','Fern consult suite','Alder consult suite'],tags:['Initial psychology appointment','Follow-up appointment','Appointment change request','Consultation scheduling review'],evidence:'signed appointment acknowledgement',officer:'Cora Linden',desk:'Appointment Scheduling',room:'PC-12',mailbox:'PA-041',channel:'Clinic Scheduling Loop',brief:'This form reserves administrative materials for a psychology appointment. An entry on the waiting list is not a confirmed booking. Check the service location and allowance in the register before forwarding.'},
  {key:'post',name:'Referral Intake',icon:'▣',caseType:'Psychology referral intake',unit:'referral documents packs',place:'Canal Wellbeing Centre',districts:['Community referral desk','Primary-care referral desk','Self-referral desk','Transfer referral desk'],tags:['Community psychology referral','Self-referral intake','Primary-care referral handoff','Referral transfer review'],evidence:'signed referral transmission form',officer:'Mina Brook',desk:'Referral Coordination',room:'CW-07',mailbox:'RI-218',channel:'Referral Intake Loop',brief:'This register tracks whether the correct documents reached the approved intake team. A referral request is an invitation to review paperwork, not confirmation of acceptance or a clinical decision.'},
  {key:'library',name:'Consent & Records',icon:'▤',caseType:'Psychology consent and records request',unit:'authorized copy packs',place:'Linden Records Suite',districts:['Consent updates','Client copy requests','Internal records transfer','Third-party permissions'],tags:['Records copy request','Consent preference update','Confidential records transfer','Records-access authorization review'],evidence:'signed record-sharing authorization',officer:'Theo Moss',desk:'Confidential Records Desk',room:'LR-24',mailbox:'CR-083',channel:'Secure Records Loop',brief:'Permission is specific to the client, the approved records category, and the named recipient. A previously signed consent is not interchangeable with the current authorization.'},
  {key:'market',name:'Group Programs',icon:'⌂',caseType:'Psychology group registration request',unit:'participant information packs',place:'Petalbrook Group Centre',districts:['Orchid group room','Maple group room','Rose group room','Juniper group room'],tags:['Group orientation booking','Wellbeing workshop registration','Group scheduling change','Psychoeducation session reservation'],evidence:'signed group participation acknowledgement',officer:'Iris Hale',desk:'Group Program Coordination',room:'GC-16',mailbox:'GP-104',channel:'Group Programs Loop',brief:'These entries reserve places and information packs for a fictional group office. The current program register governs room allocation. A draft invitation is not a confirmed registration.'}
 ];
 const pages={
  cover:['Psychology intake cover','The clinic received a paper packet for processing. The request names a service and preferred arrangements; a slip on the jacket is not approval. All clients and records in these exercises are invented.',[
   'Use the requested service on this page to choose the right office. Classifying the packet is separate from verifying the service team or consult room printed on the submitted request.',
   'Clerk role: verify documents and routing. Do not infer a diagnosis, decide treatment, or add personal information to any field.'
  ]],
  application:['Appointment & intake request','This submitted form is the client’s request, not the current clinic record. A confirmation notice is only prepared after the identity, appointment date window, and requested service location are verified.',[
   'Compare the submitted client name, reference, date and service allocation with the approved entries in the Clinic intake register. Use the date on this form rather than an informal date in a message.',
   'The preferred reminder or reception arrangement does not authorize a booking or a release of information.'
  ]],
  evidence:['Consent receipt & attachments','This receipt describes only the paperwork actually received at intake. A signed form might be mentioned elsewhere in the packet without being physically present.',[
   'Confirm whether the current signed original is attached. An unsigned copy, an earlier form, or a note saying that a signature is expected does not satisfy this desk’s requirement.'
  ]],
  request:['Materials request & handover','',[
   'Check the number of requested packs against the cap in the Clinic intake register. The count used in the estimate below is a separate worksheet input, not a substitute for this request.',
   'Packets are passed in closed jackets. Record the inventory at handover and return unused copies to the designated records desk before close.'
  ]],
  estimate:['Office materials estimate','Amounts are in petals, the clinic’s fictional office-budget unit. They are not client charges. This worksheet does not update the approved booking capacity or indicate eligibility for care.',[
   'Multiply estimate quantity by unit rate, then add handling and other adjustments. Mark only the declared materials total if the figures do not reconcile.'
  ]],
  letters:['Appointment desk messages','These excerpts document administrative messages in the order received. They are not clinical notes. Draft entries and friendly acknowledgements do not override the signed records.',[
   '09:05 — Intake: “The cover title helps us find the envelope. Read the signed request for the service and requested date.”',
   '10:20 — Reception: “We can send a short appointment notice without including the reason for the visit. This message does not confirm the requested slot.”',
   '11:45 — Client: “Please send a written update. If paperwork needs correcting, tell me which form and whether a fresh signature is needed.”',
   '14:10 — Records desk: “The approved register extract is now available. Cite the same intake reference so the receiving clerk can trace the reply.”'
  ]],
  safe:['Clinic review checklist','This is a fictional office checklist, not clinical or legal guidance. Mark inaccurate submitted values on the forms, never on a desk reference that establishes the correct value.',[
   'Check identity, reference, appointment window, and service allocation; confirm the signed attachment, materials cap, estimate and outgoing version. Each annex explains any additional checks.',
   'Do not mark draft context just because it differs from the accepted record. Release an error-free packet for administrative processing; return a packet with verified issues for corrections.',
   'Prepare the numbered originals in order and remove non-source scans. The clinic references and routing directory remain at the desk.'
  ]],
  send:['Clinic transmittal & disposition','The transmittal will travel with the packet after review. Enter the clerk’s disposition only after the active revision and other required fields have been checked.',[
   'Attach your supervisor memo, sign the packet, and route it using the approved scanner directory. This is a simulated internal transfer; no real records are sent.'
  ]],
  registry:['Clinic intake register','This authoritative extract records the current client reference, allowed appointment window, service allocation, materials cap and required signature.',[
   'Both dates in the approved window are inclusive. The materials allowance is a maximum, not a requirement. Use the estimate inputs separately when checking the budget arithmetic.'
  ]],
  'ops-ledger':['Clinic allocations register','The appointments desk controls reserved slots, room allocation, late calls and pack authorizations through this reference.',[
   'The first and last times in a staffed window are both allowed. A maximum may be met but not exceeded; a minimum may be met or exceeded.',
   'This register applies to this file only. A draft timetable, queue note, or separate booking cannot change the confirmed allowance.'
  ]],
  'control-ledger':['Confidential records controls','The records office maintains this authoritative extract for sealed-envelope custody, safe filing, releases, and office-budget authorities.',[
   'Quote the specific authority linked to each submitted annex. Similar names, approval codes, and receipt serials are not interchangeable.',
   'This reference stays at the desk. In the memo, identify the checked row and state which submitted line needs correction.'
  ]],
  'ext-schedule':['Room schedule & preparation sheet','Reception and room staff use this sheet to prepare the next administrative handover. The requested visit date alone does not reserve a place in the staff timetable.',[
   'Check the reserved slot, eligible staffed start-time window and minimum preparation minutes in the Clinic allocations register. Both boundaries of the time window count.',
   'Preparation duration is a count of minutes, not a time of day. A longer setup is acceptable. The corridor note is for internal orientation only.'
  ]],
  'ext-transfer':['Sealed records transfer receipt','This custody sheet identifies the person accepting the signed originals. Handing the closed jacket to reception is not the same as acknowledging transfer to the named custodian.',[
   'Compare the receiving officer, seal serial, and handover signature with Confidential records controls.',
   'A typed name is not a signature, and a note saying where an envelope was left does not prove custody passed.'
  ]],
  'ext-floor':['Waiting area & attendance record','Clinic administration coordinates a private check-in point, the room layout, and a maximum visitor count. The preliminary tally is not a checked submission.',[
   'Check the submitted check-in bay, visitor tally, and layout code against the Clinic allocations register.',
   'The layout code identifies the room plan in use. It is not the same as a check-in bay code.'
  ]],
  'ext-safety':['Privacy setup & document security','The room team recorded whether envelopes and paperwork supplies were prepared for private handover. This is an administrative controls check, not a clinical safety assessment.',[
   'Compare the count of spare privacy packs, the readiness inspection reference, and signed status against Confidential records controls.',
   'The initial materials request is a separate count. A packaging note gives background only and does not authenticate a readiness review.'
  ]],
  'ext-credit':['Office credit & materials reconciliation','This record reconciles a second set of fictional office costs. It is not a bill to the client and does not affect their appointment.',[
   'Multiply fee-bearing entries by the rate per entry and subtract the authorized materials credit. Mark the submitted subtotal, not its inputs.',
   'Check the credit authority and the voucher’s actual presence against Confidential records controls. A reference to a paper does not prove it was attached.'
  ]],
  'ext-return':['Return appointment & filing receipt','This desk appointment is for the return of original documents, not a clinical appointment for the client.',[
   'The transfer must take place no later than the time in the Clinic allocations register. The exact closing time is allowed.',
   'Check the condition of the closed jacket and receipt book in Confidential records controls. A draft calendar cannot extend the window.'
  ]],
  'ext-briefing':['Desk briefing & assigned staff','Before opening an intake session, the assigned desk staff receive an administrative briefing. This record identifies the sign-off witness and the number of staff assigned.',[
   'Verify the witness name, maximum staff count, and minimum briefing length in the Clinic allocations register.',
   'An observer without a witness assignment is not a substitute. Extra briefing time is allowed.'
  ]],
  'ext-indexing':['Clinic index card & retention slip','The archivist prepared a filing index for the accepted desk copy. This card does not replace the client reference or current transmittal revision.',[
   'Use the active series code and routing card shown in Confidential records controls.',
   'The required retention period is an exact fictional office value. Leave the old drawer label unmarked; it is context.'
  ]],
  'ext-stock':['Information packs & reserve count','This office count tracks sealed blank information packs at the materials desk. It is not a count of clients, bookings, or papers in the current packet.',[
   'Subtract the reserved packs from the initial count. If the remaining balance does not match, mark the submitted balance as a Stock reconciliation error.',
   'Also verify the dispatch carton release reference and maximum cartons in the Clinic allocations register. A shelf note is not a reference code.'
  ]],
  'ext-audience':['Consent scope & copy manifest','This manifest identifies who may receive the authorized copy. The recipient directory used by the scanner is a separate address check.',[
   'Compare audience, copy code, and signed release checklist against Confidential records controls.',
   'A receipt sticker does not grant permission to disclose records. An unsigned draft is not the signed release checklist.'
  ]],
  'linked-addendum':['Linked booking & sealed packet transfer','This addendum combines data from two separate clinic folders. A date carried over from an older booking is not necessarily the current signed instruction.',[
   'Open the Appointment Schedule folder for the source reference, authorized handover point, and records custodian. Check the Clerk Amendments folder for the signed amendment and match its parent reference to the schedule.',
   'Use the signed amendment’s effective date and sealed transfer condition. Leave the schedule’s custodian and handover point unchanged. The original intake date window is checked separately.',
   'Use evidence tabs to mark useful reference lines and cite both folders in your report. Scan the addendum only, not the supporting references.'
  ]],
  'linked-venue':['Appointment schedule extract','The schedule desk keeps the original clinic booking and sealed packet handover point together. These are complementary records, not an appointment confirmation on their own.',[
   'Use the named records custodian and internal handover point. Ordinary reception staff do not automatically have authority to release a sealed packet.',
   'The effective date and release condition may be superseded by a signed filed amendment tied to this schedule. The original schedule remains in its own folder.'
  ]],
  'linked-amendment':['Signed clinic scheduling amendment','This countersigned amendment changes the effective booking date and records a revised condition for sealed packet transfer.',[
   'Verify its parent schedule reference against the independent Appointment Schedule folder. The original application’s eligible date window does not change.',
   'The handover point and named custodian are unchanged. Only the effective date and sealed transfer condition supersede the schedule.',
   'The older planning note is not an approval and does not control either field.'
  ]],
  'linked-draft':['Superseded appointment planning note','The clinic kept this unsigned scheduling proposal solely to explain why an older entry might have been transcribed.',[
   'The new date and proposed handling condition were never authorized. Use the signed amendment instead.',
   'Mark the source addendum if it repeats obsolete details. The draft itself is not a submission to mark.'
  ]],
  'circular-addendum':['Clinic policy & follow-up addendum','The temporary clerk copied intake handling details before checking which version of the fictional clinic policy applied.',[
   'Read the original intake date and verified intake class from the Clinical Circulars Register. The current service date or the date a revision returned is not a substitute.',
   'Compare all six submitted boxes against the applicable signed circular. For the paperwork review deadline, treat original intake as day zero and add the published calendar days.',
   'Drafts are not authority. If protected carry-over applies, use the earlier signed issue even after the cutover. Cite the governing issue and retain the reference at your desk.'
  ]],
  'circular-index':['Clinic circulars index & intake confirmation','This desk extract verifies the original intake date and routing class for the entire revision chain. The rules here describe fictional paperwork, not a clinical standard.',[
   'The new signed issue applies on or after its effective day to New intake. Protected carry-over keeps issue 01.',
   'An unsigned proposal may show an earlier start date but never overrides a signed issue. The evidence label is separate from the main signature receipt.'
  ]],
  'circular-draft':['Unsigned clinic policy proposal','This draft was discussed before the replacement circular was signed. It has no authority for handling this file.',[
   'Keep it for context only. If someone copied its reference or date into the submitted addendum, mark the submitted line.'
  ]]
 };
 const substitutions={
  'Operations approval ledger':'Clinic allocations register','Custody & controls ledger':'Confidential records controls','Active register extract':'Clinic intake register','active service register':'clinic intake register','active register':'clinic intake register','Supply request':'Materials request','supply request':'materials request','Booking venue':'Clinic location','Expected helpers':'Accompanying visitors noted','Public access note':'Reception note','Requested area':'Requested service allocation','Approved area':'Approved service allocation','Applicant name':'Client name','applicant name':'client name','Registered name':'Registered client name','Requested service date':'Requested appointment date','Budget arithmetic error':'Budget arithmetic error','Venue Records folder':'Appointment Schedule folder','Venue Records':'Appointment Schedule','Venue register extract':'Appointment schedule extract','venue register reference':'appointment schedule reference','Venue register reference':'Appointment schedule reference','Venue reference entered':'Schedule reference entered','Source venue register':'Source appointment schedule','Registered venue':'Registered clinic location','venue log':'appointment schedule','venue’s recorded':'appointment schedule’s recorded','original venue date':'original appointment date','key custodian':'records custodian','Key custodian':'Records custodian','key condition':'sealed transfer condition','Key condition':'Sealed transfer condition','The key may be released':'The sealed packet may be released','Ordinary key counter release':'Ordinary sealed transfer','Signed key receipt required':'Recipient-signed transfer receipt required','Two staff present at release':'Two staff verify sealed release','Return key in sealed pouch':'Return clinic copy in sealed pouch','Floor lead verifies badge':'Records lead verifies clerk badge','Leave key at public reception':'Leave jacket at public reception','Clinical Circulars Register':'Clinical Circulars Register','Circulars Register':'Clinical Circulars Register','bureau evidence label':'clinic evidence label','Bureau evidence label':'Clinic evidence label','Public counter distribution':'Public reception handout','Counted and dry':'Inventoried and sealed','counted and dry':'inventoried and sealed','Count deferred until tomorrow':'Seal and count not verified','spare safety kits':'spare privacy packs','Spare safety kits':'Spare privacy packs','equipment inspection':'privacy readiness inspection','Safety attestation':'Readiness attestation','safety attestation':'readiness attestation','delivery crate':'dispatch carton','Crate release':'Carton release','crate release':'carton release','crate count':'carton count','Maximum crates':'Maximum cartons','maximum crates':'maximum cartons','crate authorization':'carton authorization','Stockroom aisle note':'Materials shelf note','crew count':'staff count','Crew count':'Staff count','event crew':'desk staff','Steward counterfoil':'Appointment note stub','Plot-use custody card':'Appointment custody label','Glasshouse review shelf':'Booking review shelf','Parks compliance tray':'Appointments compliance tray','Stall counterfoil':'Group intake stub','Market perimeter checklist':'Group attendance checklist','Market review shelf':'Group review shelf','Licensing control tray':'Group records tray','Holding counterfoil':'Referral intake stub','Parcel seals checklist':'Referral jacket seal checklist','Sorting review shelf':'Referral review shelf','Hold-control tray':'Referral custody tray','Loans counterfoil':'Consent receipt stub','Collection condition sheet':'Records condition sheet','Reading room review shelf':'Consent review shelf','Collections control tray':'Records control tray','Applicants':'Clients','Applicant':'Client','applicants':'clients','applicant':'client'
 };
 const lineOverrides={
  publicAccess:'Appointment information only at staffed reception',contactPreference:null,photo:'Administrative index noted; no image required',holding:'Closed intake jacket · signed originals sleeve',
  storage:'Confidential materials shelf',use:'Check inventory before sealed transfer',coverNote:null,
  translation:'Administrative excerpts only · clinical content excluded',returnBefore:'Before the staffed records desk closes',
  'ext-corridor':'Use the staffed clinic corridor','ext-shelf-note':'Acknowledgement copy stays in the sealed jacket','ext-inspect-note':'Opaque document sleeves on hand','ext-observer':'Unassigned reception observer, if needed','ext-aisle':'Administrative materials cupboard','ext-inventory':'Inventory tracking only · not release authority'
 };
 const labelOverrides={
  name:'Submitted client name',job:'Request working title',service:'Requested clinic service',received:'Original intake date','r-qty':'Approved materials cap','r-from':'First eligible appointment day','r-to':'Last eligible appointment day',budgetQty:'Materials quantity for estimate',budgetTag:'Internal materials account',total:'Declared materials estimate','r-proof':'Required signature status',exceptions:'Special authorization on record',evidence:'Consent or other signed form received',photo:'Supplementary paperwork note',
  'lr-lock':'Amended sealed transfer condition','ld-lock':'Submitted sealed transfer condition','lr-same':'Unchanged handover and custodian',
  'ext-spares':'Spare privacy packs prepared','r-ext-spares':'Minimum spare privacy packs','ext-inspect':'Privacy readiness reference','r-ext-inspect':'Applicable readiness inspection','ext-attested':'Privacy readiness signature'
 };
 const notes=[
  'The first available appointment was discussed by phone, but the client asked for a written confirmation before relying on it.',
  'Intake received a correction after a calendar change. The earlier reminder remains in the file as context, not as current authority.',
  'Reception marked the folder for written follow-up. The clerk must use the current authorization rather than an older entry in the notes.',
  'A coordinator put the jacket aside while the service team checked the appointment location and available desk capacity.',
  'The client requested minimal details in routine reminders. Compare the paperwork without recording reasons for care.'
 ];
 function start(game,fresh=false){
  if(game&&!Number.isSafeInteger(game.psychFrom))game.psychFrom=fresh?1:(Number.isSafeInteger(game.next)?game.next:1);
  return game;
 }
 function apply(c,g){
  const n=c.revision?.rootN??c.n;
  if(c.psychology||!Number.isSafeInteger(g?.psychFrom)||n<g.psychFrom)return c;
  const old=c.cat, current=categories.find(x=>x.key===old.key);
  if(!current)return c;
  const event=current.tags[old.tags.indexOf(c.event)]??current.tags[0];
  const cat={...old,...current}, top=[...old.districts.map((x,i)=>[x,cat.districts[i]]),[old.caseType,cat.caseType],[old.unit,cat.unit],[old.evidence,cat.evidence],[old.place,cat.place],[old.name,cat.name],[c.event,event]];
  const swap=Object.fromEntries([...Object.entries(substitutions),...top,...top.map(([a,b])=>[a.toLowerCase(),b.toLowerCase()])]);
  const regex=new RegExp(Object.keys(swap).sort((a,b)=>b.length-a.length).map(x=>x.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).join('|'),'g');
  const transform=value=>typeof value==='string'?value.replace(regex,x=>swap[x]):value;
  const officialContext=notes[n%notes.length];
  const reopen='This is submission '+c.revision?.revision+' in '+c.revision?.rootId+'. The original client reference and signed controls still apply.';
  function paper(p){
   const replacement=pages[p.id];
   let paragraphs=(replacement?.[2]??p.p).map(transform);
   let intro=transform(replacement?.[1]||((p.id==='request')?cat.brief:p.intro));
   if(p.id==='cover'){
    paragraphs=[officialContext,...paragraphs];
    if(c.revision){intro=reopen;paragraphs=['Compare the revision with the prior review. Some corrections may still be outstanding.',...paragraphs];}
   }
   if(c.revision&&p.id==='letters')paragraphs=['09:25 — Intake: “A corrected copy arrived. Compare it with the previous clerk’s memo before relying on it.”',...paragraphs];
   return {...p,name:transform(replacement?.[0]??p.name),intro,p:paragraphs,type:transform(p.type),...(p.folder?{folder:transform(p.folder)}:{}),
    lines:p.lines.map(x=>({...x,label:labelOverrides[x.key]??transform(x.label),value:lineOverrides[x.key]??transform(x.value)}))};
  }
  const route={...c.route,recipient:cat.officer,team:cat.desk,building:cat.place,room:cat.room,mailbox:cat.mailbox,channel:cat.channel,copy:'Clinical Records Desk'};
  const docs=c.pages.map(paper), refs=c.refs.map(paper);
  const numbers=new Map(docs.flatMap(p=>p.lines).map(l=>[l.key,l.label]));
  const checks=c.checks?.map(x=>({...x,title:numbers.get(x.key)??transform(x.title),reason:transform(x.reason),reference:transform(x.reference),
   ...(!x.group&&x.reference==='Operations approval ledger'&&!['ext-counter-total','ext-credit-code','ext-voucher','ext-stock-left'].includes(x.key)?{group:'operations'}:{})}));
  const linked=c.linked?{...c.linked,folders:c.linked.folders.map(f=>({...f,label:transform(f.label)}))}:undefined;
  const circulars=c.circulars?{...c.circulars,folders:c.circulars.folders.map(f=>({...f,label:transform(f.label)}))}:undefined;
  return {...c,psychology:true,cat,event,context:c.revision?'A corrected clinic packet has arrived for '+event.toLowerCase()+'. Compare it with the earlier review.':officialContext,pages:docs,refs,route,
    answers:Object.fromEntries(Object.entries(c.answers).map(([k,a])=>[k,Object.fromEntries(Object.entries(a).map(([key,v])=>[key,transform(v)]))])),
    ...(checks?{checks}:{}),...(linked?{linked}:{}),...(circulars?{circulars}:{})};
 }
 const terms=s=>s.replace(/Operations approval ledger/g,'Clinic allocations register').replace(/Custody & controls ledger/g,'Confidential records controls')
  .replace(/Fee credits & counter reconciliation/g,'Office credit & materials reconciliation').replace(/Venue Records/g,'Appointment Schedule')
  .replace(/venue register reference/g,'appointment schedule reference').replace(/Source venue/g,'Source appointment schedule')
  .replace(/applicant/gi,x=>x[0]==='A'?'Client':'client')
  .replace(/area or collection name/g,'service allocation').replace(/Approved area/g,'Approved service allocation')
  .replace(/Supply request/g,'Materials request').replace(/Requested area/g,'Requested service allocation')
  .replace(/Requested service date/g,'Requested appointment date').replace(/\bApplication\b/g,'Intake request');
 function worksheet(c,fields){return !c.psychology?fields:fields.map(([id,label,hint])=>[id,terms(label),terms(hint)]);}
 function pairs(c,p){return !c.psychology?p:p.map(x=>x.map((v,i)=>typeof v==='string'&&(i===2||i===6)?terms(v):v));}
 return {categories,start,apply,worksheet,pairs};
});
