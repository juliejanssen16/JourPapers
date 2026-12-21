(function(root,factory){const game=factory();if(typeof module==='object')module.exports=game;else root.JP=game})(globalThis,function(){
'use strict';
const modes=[
{type:'Garden permit',tab:'Plot register',form:'Allotment Request',desk:'Parks & Growing',icon:'✿',code:'GDN',idLabel:'Plot ID',detailLabel:'Watering zone',amountLabel:'Seed trays',attachment:'Steward signature',good:['Rose','Fern','Clover'],refName:'Registered gardener',refDetail:'Assigned watering zone',refAmount:'Tray allowance',example:'Seed trays are capped per plot, not per person.'},
{type:'Parcel intake',tab:'Postal ledger',form:'Parcel Arrival Slip',desk:'Post & Parcels',icon:'▣',code:'PST',idLabel:'Locker ID',detailLabel:'Delivery route',amountLabel:'Parcels',attachment:'Intake seal',good:['Canal','Orchard','Station'],refName:'Registered recipient',refDetail:'Locker route',refAmount:'Locker capacity',example:'A delivery route must match the locker, even when the recipient is correct.'},
{type:'Library request',tab:'Borrower ledger',form:'Special Loan Request',desk:'Library & Records',icon:'▤',code:'LIB',idLabel:'Borrower ID',detailLabel:'Collection',amountLabel:'Items',attachment:'Reader signature',good:['Botany','Local history','Craft'],refName:'Cardholder',refDetail:'Approved collection',refAmount:'Loan allowance',example:'The requested collection needs its own authorization.'},
{type:'Market stall',tab:'Market map',form:'Pop-up Stall Application',desk:'Markets & Events',icon:'⌂',code:'MKT',idLabel:'Pitch ID',detailLabel:'Stall category',amountLabel:'Display tables',attachment:'Safety certificate',good:['Prints','Flowers','Textiles'],refName:'Registered trader',refDetail:'Approved category',refAmount:'Table allowance',example:'Stall categories are tied to the pitch on the map.'}
];
const clinicalModes=[
{type:'Appointment intake',tab:'Appointment register',form:'First Appointment Request',desk:'Appointments',icon:'✿',code:'INT',idLabel:'Booking ID',detailLabel:'Session format',amountLabel:'Proposed slots',attachment:'Scheduling consent',good:['In person','Video','Telephone'],refName:'Registered client',refDetail:'Authorized format',refAmount:'Proposed-slot allowance',example:'Compare scheduling authorization only. This desk does not decide care.'},
{type:'Referral coordination',tab:'Referral register',form:'Referral Routing Slip',desk:'Referral Intake',icon:'▣',code:'REF',idLabel:'Referral ID',detailLabel:'Routing desk',amountLabel:'Document copies',attachment:'Referral sharing consent',good:['Central Intakes','Access Desk','Support Liaison'],refName:'Registered client',refDetail:'Authorized routing desk',refAmount:'Copy limit',example:'A referral must match its registered routing desk even if its client name is correct.'},
{type:'Consent and records',tab:'Consent register',form:'Records Disclosure Request',desk:'Consent & Records',icon:'▤',code:'REC',idLabel:'Consent ID',detailLabel:'Disclosure scope',amountLabel:'Pages requested',attachment:'Signed release form',good:['Appointment details only','Attendance confirmation','Administrative summary'],refName:'Registered client',refDetail:'Approved disclosure scope',refAmount:'Page limit',example:'Consent to one scope does not authorize another.'},
{type:'Group registration',tab:'Group schedule',form:'Program Registration Form',desk:'Group Programs',icon:'⌂',code:'GRP',idLabel:'Program ID',detailLabel:'Program track',amountLabel:'Reserved places',attachment:'Participation consent',good:['Orientation session','Peer support group','Information session'],refName:'Registered participant',refDetail:'Approved program track',refAmount:'Place allowance',example:'Only the registered group and its listed maximum are authorized.'}
];
const clinicalShiftNames=['Intake orientation','Referral handovers','Consent records','Program registration'];
const people=['Alma Finch','Mina Vale','Rowan Moss','Juniper Bell','Iris Hart','Nora Thistle','Marin Reed','Cleo Brook','Nico Aster','Hazel Snow','Milo Rose','Etta June','Sage Lark','Orla Wren','Pearl Alder','Emery Fox','Theo Lane','Sylvie Hale','Lumi Wells','Faye Birch','Hugo Bloom','Nell Ivy','Kit Willow','Eva Fern','Ari Linden','Inez Cove','Remy Maple','Rue Firth','Tessa Wild','Willa March','Briar Coast','Otis Lake'];
const curated=[
 [[0,0],[0,2],[0,8],[0,0],[0,1],[0,20]],
 [[1,0],[0,4],[1,32],[1,0],[0,9],[1,18]],
 [[2,0],[1,5],[2,16],[0,34],[2,0],[2,44]],
 [[3,0],[2,33],[3,12],[1,0],[3,19],[3,52]]
];
const shiftNames=['Orientation','Canal Street deliveries','Library correspondence','Market day'];
const mod=(a,b)=>a%b;
const norm=s=>String(s).trim().replace(/\s+/g,' ').toLowerCase();
const date=day=>new Date(Date.UTC(2027,3,day)).toISOString().slice(0,10);
const fmt=d=>new Intl.DateTimeFormat('en-GB',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'}).format(new Date(d+'T00:00:00Z'));
function makeCase(shift,index,clinical=false){
 const seq=shift*6+index;
 const pair=curated[shift]?.[index]??[(shift+index*3)%4,[0,1,2,4,8,16,32,5,10,20,36,49,26,0,42][(shift*11+index*7)%15]];
 const [type,mask]=pair, m=(clinical?clinicalModes:modes)[type], person=people[seq%people.length], support='PB-'+m.code+'-'+String(102+seq).padStart(3,'0');
 const from=date(10+shift*2+(index%3)), to=date(13+shift*2+(index%3));
 const cap=3+mod(seq*3+type,6), detail=m.good[mod(index+shift,3)];
 const reference={name:person,id:support,dayFrom:from,dayTo:to,detail,amount:cap,signed:true};
 let [first,last]=person.split(' ');
 const wrongName=index%2?first+' '+last.slice(0,-1):first+' '+last+'e';
 const form={name:mask&1?wrongName:person,id:mask&2?support.slice(0,-1)+((Number(support.slice(-1))+3)%10):support,day:mask&4?date(14+shift*2+(index%3)):index%3===0?from:index%3===1?to:date(11+shift*2+(index%3)),detail:mask&32?m.good[(mod(index+shift,3)+1)%3]:detail,amount:mask&16?cap+1+(index%2):Math.max(1,cap-(index%3)),signed:!(mask&8)};
 const clinicNotes=['Fictional practice record. Check consent before confirming a booking.','Compare the submitted details against the authorized administrative register.','Compare the stated routing with the desk register. No clinical decision is needed.','An earlier copy is held in the fictional records cabinet.','Check only the current signed version and its sharing scope.','Last administrative request in this practice tray.'];
 const annotations=['Filed with the morning post. Check the original before stamping.','Please double-check the handwritten line against the register.','Delivered at the side counter just before tea.','An extra copy is already in the records drawer.','Clerk on duty: use the current registry page.','Last envelope in today’s tray.'];
 return {key:shift+'-'+index,number:'JP-'+String(seq+1).padStart(3,'0'),index,shift,type,m,form,reference,...(clinical?{clinical:true}:{}),annotation:(clinical?clinicNotes:annotations)[index]};
}
function rules(c){
 const {m,form:f,reference:r}=c;
 return [
 {key:'name',label:'Name mismatch',rule:'The name must match the registry. Case and extra spaces do not count as errors.',broken:norm(f.name)!==norm(r.name),detail:'Form: '+f.name+' · Registry: '+r.name},
 {key:'id',label:m.idLabel+' mismatch',rule:'Compare every letter and digit against the registry.',broken:norm(f.id)!==norm(r.id),detail:'Form: '+f.id+' · Registry: '+r.id},
 {key:'date',label:'Date outside window',rule:'The request date must be on or between the two registry dates. Both endpoints count.',broken:f.day<r.dayFrom||f.day>r.dayTo,detail:'Form: '+fmt(f.day)+' · Allowed: '+fmt(r.dayFrom)+' to '+fmt(r.dayTo)},
 {key:'attach',label:'Missing '+m.attachment.toLowerCase(),rule:'The form must include the '+m.attachment.toLowerCase()+'.',broken:!f.signed,detail:m.attachment+': '+(f.signed?'on file':'missing from the form')},
 {key:'qty',label:m.amountLabel+' over allowance',rule:'The requested number cannot exceed the registry allowance. An exact match is allowed.',broken:f.amount>r.amount,detail:'Requested: '+f.amount+' · Limit: '+r.amount},
 {key:'detail',label:m.detailLabel+' mismatch',rule:'The '+m.detailLabel.toLowerCase()+' must be the one listed in the registry.',broken:norm(f.detail)!==norm(r.detail),detail:'Form: '+f.detail+' · Registry: '+r.detail}
 ];
}
function grade(c,stamp,marked=[]){
 const all=rules(c), expected=all.filter(x=>x.broken).map(x=>x.key), wanted=expected.length?'return':'approve';
 const missed=expected.filter(x=>!marked.includes(x)), extra=marked.filter(x=>!expected.includes(x));
 return {expected,wanted,missed,extra,correct:stamp===wanted&&missed.length===0&&extra.length===0};
}
function defaults(){return {v:1,clinicalFromShift:0,shift:0,index:0,log:[],drafts:{},reviews:{},streak:0,best:0,prefs:{sound:false,focus:false,contrast:false,large:false,keys:true}}}
return {makeCase,rules,grade,defaults,fmt,shiftNames,modes,clinicalModes,clinicalShiftNames};
});
