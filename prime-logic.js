(function(root, make){const out=make();if(typeof module==='object')module.exports=out;else root.JPrime=out})(globalThis, function(){
'use strict';
const categories=[
 {key:'parks',name:'Parks & Gardens',icon:'✿',code:'PK',caseType:'Community growing permit',unit:'seed trays',place:'Glasshouse Annex',districts:['Rose Walk','Fern Court','Clover Terrace','Meadow Gate'],tags:['Seed exchange','Herb workshop','Allotment open day','Pollinator table'],evidence:'steward’s signed permission',officer:'Cora Linden',desk:'Parks Registry',room:'GH-12',mailbox:'PK-041',channel:'Civic Loop',brief:'These packets are used for community use of publicly managed growing space. A request may mention several beds, but permission is granted only for the registered area. Shared seed stock is counted per booking, not per visitor.'},
 {key:'post',name:'Post & Parcels',icon:'▣',code:'PP',caseType:'Temporary parcel holding request',unit:'parcel bins',place:'Canal Sorting Hall',districts:['North Canal','Orchard Row','Station Court','West Lock'],tags:['Neighbour pickup','Book swap delivery','Seasonal holding','Community donations'],evidence:'counter intake signature',officer:'Mina Brook',desk:'Parcel Control',room:'CS-07',mailbox:'PP-218',channel:'Sorting Loop',brief:'Temporary holding codes reserve shelf capacity, not delivery service. If a form mentions a secondary pickup site, treat it as context only. The ledger’s assigned route controls the actual intake decision.'},
 {key:'library',name:'Library & Records',icon:'▤',code:'LR',caseType:'Special collection loan',unit:'loan items',place:'Linden Reading Room',districts:['Botany','Local history','Textiles','Paper arts'],tags:['Reading circle','Local exhibit','Reference loan','Pattern catalogue'],evidence:'reader declaration signature',officer:'Theo Moss',desk:'Special Loans',room:'LR-24',mailbox:'LR-083',channel:'Records Loop',brief:'Special collections are approved by area and borrower. A prior loan or a staff comment does not automatically transfer approval to a new collection. Count each loan item separately even when a group requested them together.'},
 {key:'market',name:'Markets & Events',icon:'⌂',code:'ME',caseType:'Community stall application',unit:'display tables',place:'Petalbrook Market Hall',districts:['Prints','Flowers','Textiles','Ceramics'],tags:['Weekend makers row','Small craft market','Spring pop-up','Evening craft fair'],evidence:'stall safety signature',officer:'Iris Hale',desk:'Market Licensing',room:'MH-16',mailbox:'ME-104',channel:'Civic Loop',brief:'Stall allocations are category-specific. Tables listed in a promotional draft do not count as approved. Only the allowance in the current space record and the packet’s actual supply request apply.'}
];
const first=['Alma','Marin','Nell','Willa','Juniper','Ari','Briar','Faye','Remy','Cleo','Sage','Milo','Nora','Orla','Hazel','Kit','Ada','Rae','Mara','Robin','Lumi','Emery','Sylvie','Etta'];
const last=['Finch','Vale','Thistle','Wren','Rose','Birch','Hart','Lane','Aster','Ivy','Maple','Bell','Reed','Wild','Pine','Fox','Fern','Willow','Snow','Cove','Bloom','Wells','Lark','Rowan'];
const circumstances=['A regular booking was moved from the afternoon to the morning after another group cancelled.','The front office received a paper copy while the applicant was waiting for a replacement envelope.','The requester asked to keep an earlier draft on file as a reference, but submitted a new signed copy.','A member of staff put the folder aside to confirm which public room would be available.','The applicant delivered the packet after a community meeting and asked for a written response.','The desk received a cover note from the volunteer coordinator before the rest of the packet arrived.','A second staff member added a reminder about the ordinary collection window on the inside of the folder.','Intake held the packet while the building reception desk checked a change in opening hours.'];
const background=['The applicant is coordinating with a small volunteer group. Their request refers to the same activity in several places because the cover sheet was prepared before the full application. They asked the clerk to retain the original cover note and to use the active register when reviewing the packet.','Reception received the forms in a reusable folder with a handwritten cover label and a printed reference slip. The cover label is for workplace sorting only; it is not evidence that the details inside have already been checked.','The requester visited the public counter to ask how corrections should be made. They have not asked for expedited handling. The clerk who accepted the envelope recorded a working title so the packet would be easier to locate in the tray.','The office moved this paperwork between desks once to keep it with related correspondence. Both copies of an administrative note were intentionally retained, but only one copy of each required source page should be sent onward.','The front desk received this packet with the ordinary morning batch. The applicant included background about a previous booking, but the current submission must stand on its own. The old booking cannot substitute for a current signature or registry match.','The applicant brought the original documents after speaking to the venue attendant about setup arrangements. The attendant offered general information only and did not verify the submitted paperwork or approve an exception.'];
const issueTypes={identity:'Identity mismatch',reference:'Reference mismatch',date:'Date-window violation',classification:'Area / classification mismatch',attachment:'Missing required evidence',quantity:'Quantity exceeds allowance',amount:'Budget arithmetic error',revision:'Outdated revision',time:'Time-window violation',custody:'Custody / handover mismatch',policy:'Policy or condition mismatch',stock:'Stock reconciliation error'};
const rng=seed=>()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
const int=(r,n)=>Math.floor(r()*n), select=(r,x)=>x[int(r,x.length)];
const day=d=>new Date(Date.UTC(2028,0,1+d)).toISOString().slice(0,10);
const fmt=x=>new Intl.DateTimeFormat('en-GB',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'}).format(new Date(x+'T00:00:00Z'));
const money=n=>'✿ '+n.toFixed(2);
const norm=x=>String(x??'').trim().replace(/\s+/g,' ').toLowerCase();
function makeLegacyCase(n, selection){
 const r=rng((n^0x9e3779b9)>>>0), cat=categories[(n-1)%4], nm=select(r,first)+' '+select(r,last), id=cat.code+'-'+String(2000+n), areaIndex=int(r,4), area=cat.districts[areaIndex], event=select(r,cat.tags), context=select(r,circumstances), narrative=select(r,background);
 const from=int(r,292)+10,len=5+int(r,12),to=from+len,requested=from+(n%3===0?0:n%3===1?len:1+int(r,len-1)),cap=4+int(r,11),qty=cap-int(r,4),fee=2+int(r,8),extras=2+int(r,11),total=qty*fee+extras, rev=2+int(r,6);
 const route={recipient:cat.officer,team:cat.desk,building:cat.place,room:cat.room,mailbox:cat.mailbox,channel:cat.channel,copy:'Records Desk',subject:'JPX-'+String(n).padStart(5,'0')+' / '+cat.code};
 const answers={}, rows=[];
 const fullKeys=['identity','reference','date','classification','attachment','quantity','amount','revision'];
 const count=selection??(n===1?3:(n%9===0?0:1+int(r,5)));
 const broken=new Set(n===1&&selection===undefined?['reference','attachment','amount']:[]);
 while(broken.size<count)broken.add(select(r,fullKeys));
 const refErr=id+'7';
 const answersFor={
 name:['identity',nm,nm+'e','The submitted applicant name must match the active register exactly.'],
 reference:['reference',id,refErr,'This reference belongs to no matching active register entry in the packet.'],
 eventDate:['date',fmt(day(requested)),fmt(day(to+1+int(r,4))),'The date must fall inside the register window, including its first and last days.'],
 area:['classification',area,cat.districts[(areaIndex+1)%4],'The requested area must be the one approved in the active register.'],
 evidence:['attachment','Signed original attached','Unsigned copy only','A signed original is required; a placeholder or unsigned copy does not count.'],
 qty:['quantity',String(qty),String(cap+1+int(r,4)),'The quantity on the supply request must not exceed the register allowance.'],
 total:['amount',money(total),money(total+1+int(r,11)),'The declared total must equal the line quantities multiplied by their rates, plus the handling entry. The estimate uses its own quantities.'],
 revision:['revision','R'+rev,'R'+(rev-1),'The transmittal revision must match the current register revision.']
 };
 function line(key,label,value){return {key,label,value:String(value)}}
 function assessed(key,label){const [kind,ok,bad,reason]=answersFor[key], wrong=broken.has(kind);if(wrong)answers[key]={kind,reason,found:bad,want:key==='qty'?'At most '+cap:key==='eventDate'?fmt(day(from))+' to '+fmt(day(to)):ok};return line(key,label,wrong?bad:ok)}
 const pages=[
 {id:'cover',name:'Intake cover sheet',type:'Incoming form · 01',intro:narrative,p:[context,'Routing note: classify this packet by the original service requested below. A cover title may be informal, and routing for a returned packet is still handled by the same office.'],lines:[line('job','Working title',event),line('service','Requested service',cat.caseType),line('received','Reception date',fmt(day(from-2))),line('batch','Batch letter',['HB','PL','CT','RN'][n%4]+'-'+(40+n%60)),line('contactPreference','Reply preference',n%2?'Written desk notice':'Internal receipt copy'),line('coverNote','Envelope label','For the morning review tray')]},
 {id:'application',name:'Application & purpose statement',type:'Submitted form · 02',intro:'Applicant’s statement: This request is for '+event.toLowerCase()+'. Please use the proposed date and service area on the signed application, not the planning notes in the correspondence. Setup and cleanup will take place during regular staffed hours.',p:['Counter instructions: compare the four submitted lines below with the active service register. Ignore the stamp on the envelope as proof of approval.'],lines:[assessed('name','Applicant name'),assessed('reference','Submitted register reference'),assessed('eventDate','Requested service date'),assessed('area','Requested area'),line('purpose','Use of space or service',event),line('helpers','Expected helpers',2+int(r,8)),line('publicAccess','Public access note','Normal staffed hours only')]},
 {id:'evidence',name:'Evidence receipt & attachment register',type:'Supporting material · 03',intro:'This page inventories evidence actually present in the packet. The existence of a reference to a document elsewhere in the file does not establish that the desk received the signed document.',p:['Check the signature entry itself. The second row describes what was physically attached when the packet reached intake.'],lines:[line('proofType','Evidence required',cat.evidence),assessed('evidence','Evidence received'),line('photo','Supplementary folder label','Image reference logged; not required'),line('preparedBy','Check-in handled by',['Mara Lane','Ari Birch','Willa Cove'][n%3]),line('receipt','Attachment receipt','ATT-'+(700+n)),line('holding','Originals location','Active jacket · inner pocket')]},
 {id:'request',name:'Supply request & handover conditions',type:'Operational annex · 04',intro:cat.brief,p:['Supply note: the count below is the final operational request. It can differ from the provisional estimate on the next page. Check this count against the register, then audit the estimate on its own numbers.','Return conditions: equipment is to be counted at handover. Any unused items must stay in the marked tray until reception has signed its ordinary return receipt.'],lines:[assessed('qty','Final request · '+cat.unit),line('storage','Temporary holding','Desk return shelf'),line('signout','Handover point',cat.place+' reception'),line('use','Handover method','Count together before release'),line('returnBefore','Return timing','Before the end of staffed hours'),line('exceptions','Exception approval','None on file')]},
 {id:'estimate',name:'Provisional estimate & arithmetic',type:'Finance worksheet · 05',intro:'Amounts are in petals, the office’s fictional accounting unit. This is a separate arithmetic check; the estimate does not override the operational supply request or the register cap.',p:['Recalculate the estimate as estimate quantity × per-unit rate, plus handling. No tax, deposit, or other adjustment is due on this worksheet. The total is the only amount to mark if the calculation does not balance.'],lines:[line('budgetQty','Estimate quantity',qty),line('fee','Unit rate',money(fee)),line('extras','Handling',money(extras)),line('vat','Other adjustments',money(0)),assessed('total','Declared total'),line('budgetTag','Internal cost label','CLERK-'+cat.code)]},
 {id:'letters',name:'Correspondence transcript',type:'Desk correspondence · 06',intro:'Read from earliest to latest. Staff sometimes quote material from a planning draft; the messages below are background only and are not independently graded as mistakes.',p:['09:05 — Front counter: “We received the cover note first. It names '+event.toLowerCase()+' as a working description. The formal application will remain the authority for what was requested.”','10:20 — Premises attendant: “I told the requester where reception is. Please don’t treat the conversation as permission, or as confirmation that a particular area was approved.”','11:45 — Applicant: “A written outcome would be helpful. If a correction is required, please say which line to change and whether to send another signed copy.”','14:10 — Desk clerk: “I’ve added a page inventory and the active register extract. Please carry the intake reference forward so the next desk can find our reply.”'],lines:[line('messageThread','Transcript reference','MSG-'+(3210+n)),line('translation','Redaction status','No personal messages included')]},
 {id:'safe',name:'Instructions & verification policy',type:'Office policy · 07',intro:'Review the documents as a complete packet. A potentially wrong value should be marked on the source line where it appears, not on the register line that shows the correct value.',p:['Check the application’s name, reference, date window, and area. Check the evidence receipt for a signed original. Compare the final supply count with the allowance and recompute the estimate’s declared total. Check the transmittal against the active revision.','Do not count draft conversation as evidence. Ordinary context, like an older envelope label or a planned helper count, is not a mismatch. A clean packet gets a release disposition; a packet with verified issues gets a corrections disposition.','Before dispatch, remove non-source scans, sort the seven numbered source pages, and rotate any upside-down scan. Register extracts and routing directories stay at your desk; copy the report, not these references, into the outgoing packet.'],lines:[line('currentPolicy','Handbook reference','OP-08 · current'),line('escalate','Escalation path','Use your supervisor report, then the scanner')]},
 {id:'send',name:'Transmittal & disposition record',type:'Outgoing cover · 08',intro:'This sheet follows the application through review. Match the transmittal revision before you prepare a supervisor report and route the packet through the scanner.',p:['Do not stamp this as forwarded until you’ve read the relevant source lines, recorded the issues, and completed the handwritten report. The recipient directory is available as a reference in the scanner.'],lines:[assessed('revision','Transmittal revision'),line('packetType','Packet family',cat.name),line('packetID','Packet ID','JPX-'+String(n).padStart(5,'0')),line('record','Desk copy','Retain audit record'),line('signatureBlock','Disposition to be completed by','Clerk on review duty')]},
 ];
 pages[6].p[2]=pages[6].p[2].replace('seven','eight');
 const refs=[
 {id:'registry',name:'Active register extract',type:'Reference · retain at desk',intro:'This is the authoritative current record. Read it alongside the submitted form, supply request and outgoing cover. These entries are not themselves marking targets.',p:['The approval window is inclusive. The allowance is a maximum, not a required quantity. If the estimate has a different quantity, use only its own numbers for arithmetic.'],lines:[line('r-name','Registered name',nm),line('r-id','Active reference',id),line('r-area','Approved area',area),line('r-from','First eligible date',fmt(day(from))),line('r-to','Last eligible date',fmt(day(to))),line('r-qty','Maximum '+cat.unit,cap),line('r-rev','Current revision','R'+rev),line('r-proof','Evidence condition','Signed original required')]},
 ];
 const packet=pages.map((p,i)=>({id:p.id,src:p.id,kind:'source',angle:i===1+n%6?180:0}));
 packet.splice(1,0,{id:'dup',src:pages[2+n%4].id,kind:'duplicate',angle:0});
 packet.splice(5,0,{id:'blank',src:'blank',kind:'blank',angle:0});
 if(n%2===0)[packet[3],packet[4]]=[packet[4],packet[3]];else [packet[7],packet[8]]=[packet[8],packet[7]];
 return {n,id:'JPX-'+String(n).padStart(5,'0'),cat,event,nm,context,pages,refs,answers,packet,route};
}
const profiles=['quiet','deep','surprise','linked','circulars'];
const levels={
 quiet:{annexes:6,base:[0,1],extra:[1,2],smudge:[0,1],junk:[0,1],swaps:[0,1]},
 standard:{annexes:8,base:[1,3],extra:[3,5],smudge:[1,2],junk:[2,2],swaps:[2,3]},
 deep:{annexes:10,base:[2,4],extra:[7,9],smudge:[3,4],junk:[3,3],swaps:[4,6]}
};
const inclusive=(r,[low,high])=>low+int(r,high-low+1);
const time=m=>String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0');
const val=(k,l,v)=>({key:k,label:l,value:String(v)});
function makePacket(pages,n,tier){
 const level=levels[tier]??levels.standard,r=rng((n^0xbb67ae85)>>>0);
 const packet=pages.map(p=>({id:p.id,src:p.id,kind:'source',angle:0}));
 const available=packet.map((_,i)=>i).slice(1);
 const rotated=inclusive(r,level.smudge), swapped=inclusive(r,level.swaps), junk=inclusive(r,level.junk);
 for(let i=0;i<rotated;i++)packet[available.splice(int(r,available.length),1)[0]].angle=180;
 const places=packet.map((_,i)=>i).slice(1);
 for(let i=0;i<swapped&&places.length>=2;i++){
  const a=places.splice(int(r,places.length),1)[0],b=places.splice(int(r,places.length),1)[0];
  [packet[a],packet[b]]=[packet[b],packet[a]];
 }
 for(let i=0;i<junk;i++){
  const duplicate=i===2||i===0&&(junk>1||n%2===0);
  const item=duplicate?{id:'ext-dup-'+i,src:select(r,pages.slice(1)).id,kind:'duplicate',angle:0}:{id:'ext-blank-'+i,src:'blank',kind:'blank',angle:0};
  packet.splice(1+int(r,packet.length),0,item);
 }
 return packet;
}
function makeCase(n,options){
 const profile=options?.profile;
 if(!profiles.includes(profile))return makeLegacyCase(n);
 const r=rng((n^0xa54ff53a)>>>0);
 // Advance the seed once before drawing difficulty so adjacent case numbers
 // don't cluster and departments don't get stuck with one workload.
 r();
 const complexity=profile==='surprise'?select(r,['quiet','standard','standard','deep']):profile==='linked'||profile==='circulars'?'deep':profile;
 const level=levels[complexity], cleanFolder=complexity==='quiet'&&n%7===0;
 const c=makeLegacyCase(n,cleanFolder?0:inclusive(r,level.base));
 const op={id:'ops-ledger',name:'Operations approval ledger',type:'Reference · retain at desk',
  intro:'This is the signed set of operational allowances for this booking. It governs the submitted annexes, not the dates or permissions on the original application.',
  p:['The start and close of an allowed time window count. An authorized maximum may be met but not exceeded; a minimum may be met or exceeded. Quote the allowance with its units in the report.',
    'These records apply to '+c.cat.place+' for this packet only. A planning proposal, an old tag, or an adjacent booking does not amend a signed allowance.'],lines:[]};
 const control={id:'control-ledger',name:'Custody & controls ledger',type:'Reference · retain at desk',
  intro:'This reference contains the current authority for custody, safety, finance, and local records controls. Match the submitted values to the named rows here.',
  p:['Document names and codes are printed as issued. A different name, box code, or revised condition is not interchangeable just because it looks similar.',
    'Each annex identifies the line to use for a particular decision. Do not mark the ledger or background details; the active issue belongs on the submitted line.'],lines:[]};
 const letters=['A','B','C','D','E','F'];
 const unique=(prefix,add=0)=>prefix+'-'+String(1200+n%8200+add);
 const shiftStart=8*60+int(r,7)*30, shiftEnd=shiftStart+60+15*int(r,4);
 const setup=20+5*int(r,5), attendees=12+int(r,31), spares=2+int(r,4);
 const late=14*60+15*int(r,17), retention=18+3*int(r,13), boxCap=5+int(r,8);
 const bay=select(r,letters), otherBay=letters[(letters.indexOf(bay)+1)%letters.length];
 const contact=select(r,first)+' '+select(r,last), witness=select(r,first)+' '+select(r,last);
 const routeSlip=select(r,['Pink routing card','Ivory routing card','Lilac routing card']);
 const helpers=3+int(r,7), briefing=5+int(r,5)*5;
 const feeCount=3+int(r,10), feeRate=2+int(r,7)+.5, credit=1+int(r,4);
 const packing=1+int(r,9), stock=8+int(r,17), reserved=2+int(r,4);
 const booked=val('ext-case-venue','Booking venue',c.cat.place);
 // A check names a submitted target and either an independent ledger line or
 // arithmetic inputs on the same annex. Only the target can be marked.
 const checks=[];
 const line=(ledger,key,label,actual,incorrect,kind,reason,rule='exact',correct=actual,start=null)=>{
  const ref='r-'+key;
  if(rule==='time-window')ledger.lines.push(val(ref,reason[0]+' · opens',time(start)),val(ref+'-end',reason[0]+' · closes',time(actual)));
  else ledger.lines.push(val(ref,reason[0],actual));
  checks.push({key,kind,rule,ref,reference:ledger.name,title:label,
   found:String(incorrect),correct:String(correct),reason:reason[1]});
  return val(key,label,correct);
 };
 const calc=(key,label,formula,inputs,actual,incorrect,reason)=>{
  checks.push({key,kind:'amount',rule:formula,inputs,reference:'Supporting values on this worksheet',title:label,found:money(incorrect),correct:money(actual),reason});
  return val(key,label,money(actual));
 };
 const annex=(id,name,intro,p,lines)=>({id,name,type:'Submitted annex',intro,p,lines});
 const builders=[
  ()=>annex('ext-schedule','Site schedule & setup instruction',
   'The booker copied this schedule just before intake. Staff use it to release the keys and get the room ready, so a valid application date is not enough on its own.',
   ['Use the Operations approval ledger for the slot code, the staffed start window, and the minimum setup time. The opening and closing times are both allowed as requested start times.',
    'Setup minutes are written as a count, not a time of day. A longer setup is acceptable. The corridor note is just for the runner.'],
   [line(op,'ext-slot','Booked slot code',unique('SL'),unique('SL',1),'reference',['Reserved slot code','The submitted slot code must match the reserved slot on the Operations approval ledger.']),
    line(op,'ext-start','Requested start time',shiftEnd,time(shiftEnd+15),'time',['Staffed start window','The requested start must be inside the inclusive staffed start window.'],'time-window',time(shiftStart+(n%2?0:shiftEnd-shiftStart)),shiftStart),
    line(op,'ext-setup','Setup minutes requested',setup,setup-5,'policy',['Minimum setup minutes','The submitted setup duration is shorter than the Operations approval ledger permits.'],'min',setup+(n%3===0?5:0)),
    booked,val('ext-corridor','Runner’s corridor note','Use the signed public corridor')]),
  ()=>annex('ext-transfer','Originals custody transfer',
   'This chain-of-custody sheet records who accepts the packet after intake. The person leaving the envelope at reception is not necessarily the authorized receiver named by the office.',
   ['Compare the receiving officer, seal serial, and handover acknowledgement against the Custody & controls ledger. A visually similar serial belongs to a different custody record.',
    'The carbon copy remains in the jacket. The clerk’s pencilled shelf description does not prove that the receipt was signed.'],
   [line(control,'ext-keeper','Receiving officer',contact,contact+'e','custody',['Authorized receiving officer','Only the named custodian published in the controls ledger may accept the original documents.']),
    line(control,'ext-seal','Recorded seal serial',unique('SE'),unique('SE',3),'reference',['Issued seal serial','The handover seal must match the serial issued in the custody ledger.']),
    line(control,'ext-ack','Handover acknowledgement','Receiver signed original','Receiver’s name typed; no signature','attachment',['Required handover acknowledgement','The receipt must record a receiver-signed original. A typed name does not count.']),
    val('ext-shelf-note','Runner’s shelf note','Carbon slip in the inner pocket')]),
  ()=>annex('ext-floor','Room layout & headcount sheet',
   'The custodian used this sheet to tell the runner how many visitors can enter and where they should wait. Planned totals on the cover are unrelated to the submitted headcount.',
   ['Use the approved queue bay, desk layout, and headcount limit in the Operations approval ledger. The capacity applies to the submitted visitor tally.',
    'The layout code indicates the furniture plan in force. It is not a shorthand for the queue bay. An early tally is recorded for context and should not be marked.'],
   [line(op,'ext-bay','Submitted queue bay','Bay '+bay,'Bay '+otherBay,'classification',['Approved queue bay','The submitted queue bay must match the Operations approval ledger.']),
    line(op,'ext-headcount','Submitted visitor tally',attendees,attendees+3,'quantity',['Maximum visitors','The submitted tally is over the approved visitor limit.'],'max',attendees-int(r,4)),
    line(op,'ext-layout','Submitted layout code',unique('LY'),unique('LY',7),'reference',['Approved layout code','The layout code must identify the active furniture plan in the Operations approval ledger.']),
    val('ext-early-tally','Early planning tally',attendees+6)]),
  ()=>annex('ext-safety','Equipment safety annex',
   'The issue attendant attached a worksheet before countersigning the equipment pass. Inventory counts for the main application do not substitute for the spare safety kits recorded here.',
   ['Compare the kit count against the published minimum. Match the inspection reference and verify the attestation status in the Custody & controls ledger.',
    'The reference is the inspection used for this group of equipment. Ignore ordinary supplier descriptions; they do not prove an inspection has been signed.'],
   [line(control,'ext-spares','Spare safety kits packed',spares,spares-1,'policy',['Minimum spare safety kits','The packet lists fewer spare safety kits than the controls ledger requires.'],'min',spares+n%2),
    line(control,'ext-inspect','Attached inspection reference',unique('IN'),unique('IN',9),'reference',['Applicable inspection reference','The submitted inspection reference does not identify the applicable equipment inspection.']),
    line(control,'ext-attested','Safety attestation status','Current signed original','Unsigned draft attached','attachment',['Required safety attestation','A current signed original is required; the draft does not satisfy this condition.']),
    val('ext-inspect-note','Supplier packaging note','Ordinary reusable sleeves')]),
  ()=>annex('ext-credit','Fee credits & counter reconciliation',
   'This is a second, independent finance check for counter charges. It does not update the earlier estimate or any supply allowance.',
   ['Multiply the number of fee-bearing entries by their rate, then subtract the authorized credit shown on this sheet. Mark only the submitted counter subtotal if the amount does not reconcile.',
    'Match the submitted credit authority and paper voucher status independently against the Custody & controls ledger. None of the three arithmetic inputs is an error target.'],
   [val('ext-fee-count','Fee-bearing entries',feeCount),val('ext-fee-rate','Rate per entry',money(feeRate)),val('ext-credit-applied','Credit to subtract',money(credit)),
    calc('ext-counter-total','Submitted counter subtotal','multiply-subtract',['ext-fee-count','ext-fee-rate','ext-credit-applied'],feeCount*feeRate-credit,feeCount*feeRate-credit+packing,'The counter subtotal is the entry count times its rate, less the credit.'),
    line(control,'ext-credit-code','Submitted credit authority',unique('CR'),unique('CR',2),'reference',['Authorized credit authority','The submitted credit authority must match the applicable allowance in the controls ledger.']),
    line(control,'ext-voucher','Credit voucher status','Stamped voucher attached','Voucher referenced; not attached','attachment',['Required credit voucher','A reference to a voucher is not an attached stamped voucher.'])]),
  ()=>annex('ext-return','Handback appointment & receipt',
   'The runner will keep this page beside the signed custody record. It describes the time and place where equipment is due back, not the morning’s arrival.',
   ['Scheduled handback must be no later than the closing time shown in the Operations approval ledger. Returning exactly at closing time is permitted.',
    'At handback use the published condition and the receipt book in the Custody & controls ledger. The shelved draft timetable does not override the approved time.'],
   [line(op,'ext-handback','Proposed handback time',time(late),time(late+20),'time',['Latest handback time','The proposed handback time is later than the approved closing time.'],'latest',time(late-15*(n%2))),
    line(control,'ext-condition','Handback condition entered','Counted and dry','Count deferred until tomorrow','policy',['Required handback condition','The handback condition must be counted and dry before it can be accepted.']),
    line(control,'ext-return-book','Receipt book listed',unique('RB'),unique('RB',5),'reference',['Issued handback receipt book','The listed receipt book must match the issued book in the controls ledger.']),
    val('ext-draft-calendar','Archived planning timetable','Draft only; not accepted as authorization')]),
  ()=>annex('ext-briefing','Staff briefing & delegation log',
   'A named witness is responsible for making sure the assigned volunteers complete the briefing. This log is for the event crew, not the count of visitors or request helpers on other pages.',
   ['Match the named witness to the approved entry, and apply the Operations limits for crew size and briefing duration.',
    'An observer who leaves before handover does not take over as witness. A briefing longer than the minimum is still valid.'],
   [line(op,'ext-witness','Briefing witness recorded',witness,witness+'e','identity',['Authorized briefing witness','The briefing witness name must match the authorized witness on the Operations approval ledger.']),
    line(op,'ext-crew-count','Crew count assigned',helpers,helpers+2,'quantity',['Maximum crew count','The assigned crew count is above the Operations limit.'],'max',helpers-n%2),
    line(op,'ext-brief-length','Briefing minutes logged',briefing,briefing-3,'policy',['Minimum briefing minutes','The briefing is shorter than the minimum recorded in the Operations approval ledger.'],'min',briefing+5*(n%2)),
    val('ext-observer','Unassigned observer','Public counter observer, if needed')]),
  ()=>annex('ext-indexing','Index card & retention schedule',
   'The records runner prepared this card for storage after dispatch. It does not replace the file’s actual registration number or the outgoing transmittal revision.',
   ['Match the index series, the routing card, and the retention period to the controls ledger. For this internal file, the retention period must exactly match the logged period.',
    'The pencilled old drawer reference is intentionally retained for context. It has no bearing on the current filing controls.'],
   [line(control,'ext-series','Index series entered',unique('IX'),unique('IX',4),'reference',['Current index series','The submitted card must carry the active index series.']),
    line(control,'ext-routing-card','Routing card selected',routeSlip,routeSlip==='Pink routing card'?'Ivory routing card':'Pink routing card','classification',['Required routing card','The selected routing card is not the authorized class in the controls ledger.']),
    line(control,'ext-retention','Months to retain file',retention,retention-6,'policy',['Exact retention months','Enter the exact approved number of months, not the length of the previous filing cycle.']),
    val('ext-old-drawer','Previous drawer (context only)','Unassigned · old jacket')]),
  ()=>annex('ext-stock','Stock movement & reserve reconciliation',
   'This sheet documents the count remaining in the stockroom after pickup. The transfer reserve is not the same as the number of items on the main supply form.',
   ['Subtract the transfer reserve from the starting stock. Mark only the remaining stock count if the math does not reconcile, using Stock reconciliation error.',
    'Separately verify the delivery crate reference and the maximum crates authorized for this handover. Do not treat the counter aisle note as a crate reference.'],
   [val('ext-stock-start','Starting stock count',stock),val('ext-stock-reserve','Transfer reserve count',reserved),
    (()=>{const key='ext-stock-left', label='Remaining stock entered';
     checks.push({key,title:label,kind:'stock',rule:'subtract',inputs:['ext-stock-start','ext-stock-reserve'],reference:'Starting stock and transfer reserve on this sheet',found:String(stock-reserved+2),correct:String(stock-reserved),reason:'The remaining stock is starting stock minus the transfer reserve.'});
     return val(key,label,stock-reserved);})(),
    line(op,'ext-crate-id','Crate release reference',unique('BX'),unique('BX',6),'reference',['Issued crate release reference','The release reference must match the crate authorization in the Operations approval ledger.']),
    line(op,'ext-crates','Requested crate count',boxCap,boxCap+2,'quantity',['Maximum crates','The requested crate count exceeds the authorization.'],'max',boxCap-n%3),
    val('ext-aisle','Stockroom aisle note','Main counter shelf')]),
  ()=>annex('ext-audience','Distribution permission & copy manifest',
   'This sheet governs which paper copy can leave the review desk. The scanner’s recipient address is configured separately after the review is complete.',
   ['Use the Custody & controls ledger to check the audience classification, authorized copy mark and signed release checklist.',
    'An inventory sticker does not grant release permission. Only the filed original checklist has authority; a partial copy should be marked on its status line.'],
   [line(control,'ext-audience-class','Audience classification','Named internal recipients','Public counter distribution','classification',['Authorized audience classification','This paperwork is authorized for the listed internal recipients only.']),
    line(control,'ext-copy-mark','Copy mark entered',unique('CP'),unique('CP',8),'reference',['Issued copy mark','The copy mark on the manifest must match the controls ledger.']),
    line(control,'ext-release','Release checklist status','Signed original filed','Draft checklist only','attachment',['Required release checklist','Distribution requires a signed original checklist in this packet.']),
    val('ext-inventory','Inventory sticker','For count only')]),
 ];
 const additions=builders.slice(0,level.annexes).map(build=>build());
 const sourceRows=new Map(additions.flatMap(p=>p.lines).map(l=>[l.key,l]));
 const active=[...checks], errors=cleanFolder?0:inclusive(r,level.extra);
 for(let i=0;i<errors;i++){
  const check=active.splice(int(r,active.length),1)[0];
  sourceRows.get(check.key).value=check.found;
  let want=check.correct;
  const official=[...op.lines,...control.lines];
  const entry=k=>official.find(x=>x.key===k)?.value;
  if(check.rule==='max')want='At most '+entry(check.ref);
  if(check.rule==='min')want='At least '+entry(check.ref);
  if(check.rule==='latest')want='No later than '+entry(check.ref);
  if(check.rule==='time-window')want=entry(check.ref)+' to '+entry(check.ref+'-end');
  c.answers[check.key]={kind:check.kind,reason:check.reason,found:check.found,want,correct:check.correct};
 }
 c.refs.push(op,control);
 if(profile==='linked'){
  const linked=linkDossiers(c,n);
  additions.push(linked.sheet);c.refs.push(...linked.refs);checks.push(...linked.checks);
  c.linked={sheetId:linked.sheet.id,folders:[{label:'Venue Records folder',ids:['linked-venue']},{label:'Clerk Amendments folder',ids:['linked-amendment','linked-draft']}]};
 }
 if(profile==='circulars'){
  const circular=officeCirculars(c,n);
  additions.push(circular.sheet);
  c.refs.push(...circular.refs);checks.push(...circular.checks);
  c.circulars={sheetId:circular.sheet.id,folders:[{label:'Circulars Register',ids:circular.refs.map(ref=>ref.id)}]};
 }
 const roster=c.pages.pop();
 for(const [i,p] of additions.entries())p.type+=' · '+String(i+8).padStart(2,'0');
 roster.type='Outgoing cover · '+String(additions.length+8).padStart(2,'0');
 c.pages.push(...additions,roster);
 const policy=c.pages.find(p=>p.id==='safe');
 policy.p[0]+=' Every annex that follows names the additional checks and which ledger or worksheet to use.';
 policy.p[2]=policy.p[2].replace('the eight numbered source pages', 'all '+c.pages.length+' numbered source pages');
 c.profile=profile;c.complexity=complexity;c.checks=checks.map(({found,correct,...check})=>check);
 c.packet=makePacket(c.pages,n,complexity);
 return c;
}
function linkDossiers(c,n){
 const r=rng((n^0x81d0a827)>>>0);r();
 const series=String(40000+n), venueRef='VN-'+series, amendmentRef='AM-'+series;
 const venueFolder='Venue Records folder', amendmentFolder='Clerk Amendments folder';
 const [date,month,year]=c.refs[0].lines.find(l=>l.key==='r-from').value.split(' ');
 const monthIndex=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'].findIndex(x=>month.startsWith(x));
 const currentDate=Date.UTC(Number(year),monthIndex,Number(date));
 const at=offset=>fmt(new Date(currentDate+offset*86400000).toISOString().slice(0,10));
 const originalDate=at(1), amendedDate=at(3+int(r,3)), draftDate=at(2);
 const bay=select(r,['Entrance A','East lobby','West arch','Staff counter']);
 const lock=select(r,['Signed key receipt required','Two staff present at release','Return key in sealed pouch','Floor lead verifies badge']);
 const holder=select(r,first)+' '+select(r,last);
 const venue={id:'linked-venue',folder:venueFolder,name:'Venue register extract',type:'Cross-file reference · Venue Records · '+venueRef,
  intro:'This register records the room and key handover for '+c.event.toLowerCase()+' at '+c.cat.place+'. It lives in a separate venue folder; staff opened an extract to support this review.',
  p:['Use the venue folder’s handover point and key custodian. Reception staff can accept an envelope, but they are not automatically authorized to release a key.',
   'The date in this log is what the venue originally booked. The clerk’s filed amendment, if signed and tied to this venue reference, controls the effective date and key condition.',
   'Quote both the venue and amendment references in the same internal report. The venue original stays in its own folder and is not included in the dispatch.'],
  lines:[val('lr-venue','Venue register reference',venueRef),val('lr-venue-case','Linked case reference',c.id),val('lr-site','Registered venue',c.cat.place),
   val('lr-date-original','Original booking date (before amendment)',originalDate),val('lr-handover','Authorized handover point',bay),
   val('lr-holder','Authorized key custodian',holder),val('lr-original-lock','Original instruction (before amendment)','Ordinary key counter release')]};
 const amendment={id:'linked-amendment',folder:amendmentFolder,name:'Signed clerk amendment',type:'Cross-file reference · Clerk Amendments · '+amendmentRef,
  intro:'The amendment was filed after an internal scheduling change. It authorizes use of the same venue on a different effective day and adds a special condition for key release.',
  p:['Check that the parent venue reference matches the separate Venue register extract. This signed original is the authority for the effective date in the submitted addendum, not a change to the original application’s requested-date window.',
   'The venue’s published handover point and named custodian are unchanged. Only the amended effective date and key condition override the venue log.',
   'Do not substitute the unsigned planning note. It was never filed as authority and remains in this folder for traceability.'],
  lines:[val('lr-amendment','Filed amendment reference',amendmentRef),val('lr-parent','Source venue register',venueRef),val('lr-status','Filing status','Signed and filed'),
   val('lr-date','Amended effective date',amendedDate),val('lr-lock','Amended key condition',lock),val('lr-same','Handover point and custodian','Continue using the venue log')]};
 const draft={id:'linked-draft',folder:amendmentFolder,name:'Superseded planning note',type:'Cross-file reference · NOT APPROVAL',
  intro:'This note describes an earlier plan to move the booking. It was kept to explain how the current paperwork was assembled, not to supply current values.',
  p:['The unsigned note was circulated before the venue confirmed its staff coverage. No authorization was given to act on any of these entries.',
   'Do not flag a difference on this planning note. If obsolete information appears on the submitted addendum instead, mark the submitted line and cite the current authority.'],
  lines:[val('lr-draft','Draft ID',amendmentRef+'-D'),val('lr-draft-date','Provisional date (not approved)',draftDate),val('lr-draft-lock','Suggested condition (not approved)','Leave key at public reception'),val('lr-draft-status','Record state','Unsigned and superseded')]};
 const specs=[
  ['ld-venue','Venue reference entered',venue,'lr-venue',venueRef+'7','reference','Use the Venue register reference so this addendum points to the correct independent record.'],
  ['ld-handover','Submitted handover point',venue,'lr-handover',bay==='East lobby'?'West arch':'East lobby','classification','The clerk’s amendment leaves the venue’s recorded handover point unchanged.'],
  ['ld-custodian','Submitted key custodian',venue,'lr-holder',holder+'e','custody','The key may be released only by the custodian named in the Venue register extract.'],
  ['ld-effective','Effective booking date entered',amendment,'lr-date',n%2===0?originalDate:draftDate,'date','Use the exact amended effective date. The original venue date and the unsigned planning date do not govern the addendum.'],
  ['ld-lock','Key condition entered',amendment,'lr-lock','Ordinary key counter release','policy','Only the current signed amendment controls the special key condition.'],
  ['ld-amendment','Amendment reference entered',amendment,'lr-amendment',amendmentRef+'-D','reference','Cite the signed and filed amendment, not the superseded planning note.']
 ];
 const troublesome=specs.filter(([key])=>key!=='ld-effective').map(([key])=>key);
 const wrong=new Set(['ld-effective',troublesome.splice(int(r,troublesome.length),1)[0]]);
 if(n%3===0)wrong.add(troublesome[int(r,troublesome.length)]);
 const checks=[];
 const lines=specs.map(([key,title,doc,ref,bad,kind,reason])=>{
  const correct=doc.lines.find(l=>l.key===ref).value;
  const found=wrong.has(key)?bad:correct;
  checks.push({key,kind,rule:'exact',ref,refPage:doc.id,group:'linked',reference:doc.name,title,found,correct,reason});
  if(wrong.has(key))c.answers[key]={kind,reason,found,want:correct,correct};
  return val(key,title,found);
 });
 const sheet={id:'linked-addendum',name:'Linked booking & key-release addendum',type:'Submitted annex',
  intro:'This sheet combines details from two separate folders. The values were transcribed at intake and are not independently approved. Cross-reference the attached sources before trusting the transmittal.',
  p:['Open the Venue Records folder for the source venue reference, handover point and named custodian. Read the Clerk Amendments folder to establish which document is the current signed authority.',
   'Check the amendment’s source venue reference to ensure it belongs to this booking. Compare the effective day and key condition against the signed amendment only. The original application review and its date-window rules still apply separately.',
   'Use sticky tabs on useful evidence in both reference folders. On the report, write one combined finding that connects the folder references and identifies any outdated entries. Do not separately scan the reference folders.'],
  lines};
 return {sheet,refs:[venue,amendment,draft],checks};
}
function officeCirculars(c,n){
 const ms=86400000, folder='Circulars Register', r=rng((n^0xac866128)>>>0);r();
 const e=c.pages[0].lines.find(l=>l.key==='received').value;
 const registered=Date.parse(e+' UTC'), y=new Date(registered).getUTCFullYear();
 // Each department publishes one consistent annual transition. Another
 // dossier from the same department and year cites the same signed dates.
 const calendar={parks:[4,1,3,6],market:[5,15,4,8],post:[3,17,5,7],library:[6,5,6,9]}[c.cat.key];
 const [month,dayOfMonth,oldDays,newDays]=calendar;
 const cutover=Date.UTC(y,month,dayOfMonth);
 const d=m=>fmt(new Date(m).toISOString().slice(0,10));
 const cohort=int(r,5)===0?'Protected carry-over':'New intake';
 const oldCode='PB-CIR-'+c.cat.code+'-'+y+'-01', newCode='PB-CIR-'+c.cat.code+'-'+y+'-02';
 const venue=c.cat.name, subject=c.cat.caseType;
 const dept={
  parks:['Steward counterfoil','Plot-use custody card','Glasshouse review shelf','Parks compliance tray'],
  market:['Stall counterfoil','Market perimeter checklist','Market review shelf','Licensing control tray'],
  post:['Holding counterfoil','Parcel seals checklist','Sorting review shelf','Hold-control tray'],
  library:['Loans counterfoil','Collection condition sheet','Reading room review shelf','Collections control tray']
 }[c.cat.key];
 const oldData={code:oldCode,issued:Date.UTC(y-1,11,19),effective:Date.UTC(y,0,1),evidence:dept[0],shelf:dept[2],days:oldDays,label:'Previous signed issue',condition:'Governs verified original receipts before the replacement date and protected carry-over files, even when those arrive later.'};
 const newData={code:newCode,issued:cutover-9*ms,effective:cutover,evidence:dept[1],shelf:dept[3],days:newDays,label:'Replacement signed issue',condition:'Governs ordinary intake received on or after the listed effective day, including on that day. Protected carry-over is expressly excluded.'};
 const issue=(id,title,x,prefix)=>({id,name:title,type:'Signed circular · desk copy only',folder,
  intro:'Petalbrook Circulars Register · signed instructions for '+venue+' clerks who handle '+subject.toLowerCase()+' files. Do not copy this desk sheet into the dispatch.',
  p:[x.condition,'The issue date records when the notice was signed. The effective day determines when it starts to govern new intake. Do not decide using the service date, the day you review the file, or the arrival day of a returned revision.','Count calendar days from verified original intake. Add the full number of days shown below; the intake day is day zero. Do not skip weekends.'],
  lines:[val(prefix+'code','Filed circular identifier',x.code),val(prefix+'signed','Signed issue date',d(x.issued)),val(prefix+'effective','Effective day',d(x.effective)),
   val(prefix+'scope','Service desk',venue),val(prefix+'status','Signature and register status','Signed and entered · '+x.label),
   val(prefix+'evidence','Required bureau evidence label',x.evidence),val(prefix+'shelf','Temporary routing shelf',x.shelf),
   val(prefix+'days','Days to set the internal review date',x.days)]});
 const old=issue('circular-old','Signed circular 01 · continuing orders',oldData,'c-old-');
 const next=issue('circular-new','Signed circular 02 · replacement orders',newData,'c-new-');
 const index={id:'circular-index',name:'Circulars index & intake confirmation',type:'Authoritative register · desk copy only',folder,
  intro:'This index keeps the original clock for a whole circulation chain. Reception verified the original intake date and whether the file qualified for the carry-over exception. Those entries continue to apply if the applicant sends a corrected copy.',
  p:['Use the new signed issue only if the confirmed intake is on or after its effective day and the verified class is New intake. Protected carry-over keeps issue 01. If neither condition points to the replacement, continue using issue 01.','A circular with a later issue number or a proposed earlier start date has no authority if it is still unsigned. The draft is retained so you can explain why it did not apply.','The required bureau evidence label on this addendum is separate from the applicant signature receipt. The routing shelf is not the final delivery address.'],
  lines:[val('c-index-intake','Confirmed original intake date',d(registered)),val('c-index-class','Verified intake class',cohort),val('c-index-dept','Authority scope',venue),
   val('c-index-previous','Continuing signed issue',oldCode),val('c-index-replacement','Replacement signed issue',newCode),val('c-index-draft','Retained but never effective',newCode+'-D')]};
 const draft={id:'circular-draft',name:'Unsigned proposal · retained for context',type:'Draft only · desk copy',folder,
  intro:'A planning group drafted a faster switch. The release box below was never countersigned. A different effective date in this document does not override the signed register.',
  p:['Use this sheet only to understand where a copied error might have come from. You can bookmark it as context, but mark inaccurate entries on the submitted addendum, not here.'],
  lines:[val('c-draft-code','Proposed circular identifier',newCode+'-D'),val('c-draft-date','Proposed switch date',d(cutover-3*ms)),val('c-draft-status','Signature status','Unsigned · no authority'),val('c-draft-shelf','Proposed shelf','Planning intake rack')]};
 const useNew=registered>=cutover&&cohort==='New intake', active=useNew?newData:oldData, alt=useNew?oldData:newData, activeDoc=useNew?next:old, prefix=useNew?'c-new-':'c-old-';
 const specifications=[
   ['cd-code','Declared governing circular','code',active.code,n%3===0?newCode+'-D':alt.code,'reference','Use the signed issue that applies to the confirmed original receipt and class. Do not use the draft or the newer issue just because it is newer.'],
   ['cd-effective','Effective day quoted','effective',d(active.effective),d(alt.effective),'date','Quote the governing issue’s effective day, not its signature date or an unsigned proposal.'],
   ['cd-evidence','Bureau evidence label copied','evidence',active.evidence,alt.evidence,'attachment','Copy the bureau evidence label from the governing issue. This separate line does not replace the ordinary evidence receipt.'],
   ['cd-shelf','Temporary routing shelf copied','shelf',active.shelf,alt.shelf,'policy','Copy the shelf from the governing issue. Do not use a routing destination or wording from a draft.'],
   ['cd-days','Calendar days allowed','days',String(active.days),String(alt.days),'policy','Copy the calendar-day interval from the governing issue.'],
   ['cd-review','Internal review date calculated','days',d(registered+active.days*ms),d(registered+(n%2?active.days-1:alt.days)*ms),'date','Add the governing issue’s full calendar-day interval to the verified original intake date. The intake day counts as zero.']
 ];
 const varied=['cd-effective','cd-evidence','cd-shelf','cd-days'];const wrong=new Set(['cd-code','cd-review',varied[int(r,varied.length)]]);
 const checks=[],lines=specifications.map(([key,title,field,correct,bad,kind,reason])=>{
  const found=wrong.has(key)?bad:correct;
  checks.push({key,kind,rule:'exact',ref:prefix+field,refPage:activeDoc.id,policyLine:field,policyDate:key==='cd-review',group:'circulars',reference:'Signed circulars ↔ verified intake index',title,found,correct,reason});
  if(wrong.has(key))c.answers[key]={kind,reason,found,want:correct,correct};
  return val(key,title,found);
 });
 const sheet={id:'circular-addendum',name:'Policy compliance & handover addendum',type:'Submitted annex',
  intro:'A temporary clerk prefilled the version and handling fields before the correct version was confirmed. Nothing on this submitted addendum proves which circular applies.',
  p:['Open Circulars Register and look up the verified original intake date and intake class. Use those entries to decide which signed version governs. Compare the six submitted boxes against that version.','Quote the source’s effective day, not the date it was signed. For the review date, count calendar days from the original intake date, even if this copy has a revised cover. Use the exception as printed; do not assume the newer notice always wins.','Record the governing issue and review date on the worksheet and explain the selection in your ordinary report. Keep all circulars at the desk and include this submitted addendum when scanning.'],
  lines};
 return {sheet,refs:[index,old,next,draft],checks};
}
const routeFields=[['recipient','Recipient’s full name'],['team','Receiving department'],['building','Building / site'],['room','Room code'],['mailbox','Internal mailbox ID'],['channel','Routing network'],['copy','Copy to'],['subject','Subject / case reference']];
const steps=['Sort & tidy','Read & mark','Write report','Scan & send'];
function defaults(){return {next:5,active:1,queue:[1,2,3,4],cases:{},history:[],prefs:{focus:false,large:false,contrast:false,sound:false}}}
function initial(c){return {category:'',packet:c.packet.map(x=>({...x})),discarded:[],pins:{},doc:c.packet[0].id,step:0,memo:{findings:'',advice:'',follow:'',outcome:''},route:{},dispatch:'',scan:null}}
function clean(c,d){const a=d.packet, target=c.pages.map(p=>p.id);return {junk:a.filter(x=>x.kind!=='source').length,rotated:a.filter(x=>x.kind==='source'&&x.angle!==0).length,order:a.filter(x=>x.kind==='source').map(x=>x.id).join('|')===target.join('|')}}
function audit(c,d){
 const missed=Object.keys(c.answers).filter(k=>!d.pins[k]),extra=Object.keys(d.pins).filter(k=>!c.answers[k]),wrong=Object.keys(d.pins).filter(k=>c.answers[k]&&c.answers[k].kind!==d.pins[k].type);
 const expected=Object.keys(c.answers).length?'corrections':'release';return {missed,extra,wrong,expected,disposition:d.memo.outcome===expected,ok:!missed.length&&!extra.length&&!wrong.length&&d.memo.outcome===expected}
}
function reportCheck(d){return ['findings','advice','follow'].filter(k=>!d.memo[k]?.trim()).concat(d.memo.outcome?[]:['outcome'])}
function routeCheck(c,d){return routeFields.filter(([k])=>norm(d.route[k])!==norm(c.route[k])).map(([k])=>k)}
return {categories,issueTypes,routeFields,steps,makeCase,makePacket,profiles,defaults,initial,clean,audit,reportCheck,routeCheck};
});
