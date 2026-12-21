(function(root,make){const api=make();if(typeof module==='object')module.exports=api;else root.BureauRef=api})(globalThis,function(){
'use strict';
const co=s=>String(s??'').trim().replace(/\s+/g,' ').toLowerCase();
const amount=s=>Number(String(s??'').replace(/✿/g,'').trim().replace(',','.'));
const parseDay=s=>{const t=co(s);if(/^\d{4}-\d{2}-\d{2}$/.test(t))return Date.parse(t+'T00:00:00Z');if(!/^\d{1,2}\s+[a-z]{3,9}\s+\d{4}$/.test(t))return NaN;return Date.parse(t+' UTC')};
const fields=[
 ['legalName','Registered applicant','Copy the exact name from the active register.'],
 ['officialRef','Active register reference','Use the official reference, not the value typed by the applicant.'],
 ['area','Approved area','Copy the active register’s area or collection name.'],
 ['earliest','First eligible date','Example format: 03 Apr 2028. You can also use YYYY-MM-DD.'],
 ['latest','Last eligible date','Record the last allowed day, not the day after the window closes.'],
 ['capacity','Maximum allowed quantity','Enter only the number printed in the active register.'],
 ['recomputed','Recalculated estimate (petals)','Estimate quantity × unit rate + handling + other adjustments.'],
 ['revision','Current revision','Include the leading R, for example R3.'],
 ['evidence','Required evidence','Copy the evidence condition from the register. A different label on the receipt describes what arrived.'],
 ['sourceNote','Evidence trail / source citation','Write which page and line you used to support a decision.']
];
const extraFields=[
 ['approvedSlot','Reserved slot code','Copy the reserved slot code from the Operations approval ledger.'],
 ['authorizedKeeper','Authorized receiving officer','Copy the authorized receiving officer from the Custody & controls ledger.'],
 ['layoutCode','Approved layout code','Copy the approved layout code, not the queue bay, from the Operations approval ledger.'],
 ['feeSubtotal','Recalculated counter subtotal (petals)','On Fee credits & counter reconciliation, multiply fee-bearing entries by the rate, then subtract the credit.']
];
const linkedFields=[
 ['linkedVenue','Source venue register reference','Open the Venue Records folder; enter the venue register reference that the signed amendment cites.'],
 ['linkedAmendment','Signed amendment reference','Open the Clerk Amendments folder. Enter the filed reference, not the superseded draft ID.'],
 ['linkedEffective','Amended effective booking date','Copy the effective day from the signed amendment, not the original booking date or the superseded draft. Dates may also be entered as YYYY-MM-DD.']
];
const circularFields=[
 ['circularIssue','Governing signed circular','Read the original intake date and class before choosing between the signed issues. The unsigned draft never governs.'],
 ['circularEffective','Governing circular effective day','Use the effective day printed on the signed issue you selected, not the date it was signed.'],
 ['circularReviewBy','Correct internal review date','Add the governing issue’s calendar-day interval to the verified original intake date. The intake day is day zero.']
];
const expanded=c=>Array.isArray(c?.checks)&&c.checks.length>0;
const fieldsFor=c=>expanded(c)?[...fields.slice(0,-1),...extraFields,...(c.linked?linkedFields:[]),...(c.circulars?circularFields:[]),fields.at(-1)]:fields;
const groups=[['all','All verification lines'],['intake','Identity & dates'],['support','Evidence & capacity'],['finance','Finance & revision']];
const annexGroups=[['operations','Scheduling & operations'],['custody','Custody, safety & controls']];
const groupsFor=c=>expanded(c)?[...groups,...annexGroups,...(c.linked?[['linked','Cross-folder reconciliation']]:[]),...(c.circulars?[['circulars','Circulars & effective dates']]:[])]:groups;
const timeValue=s=>{const m=/^(\d{2}):(\d{2})$/.exec(s);return m&&+m[1]<24&&+m[2]<60?+m[1]*60+(+m[2]):NaN;};
const numberValue=s=>co(s)===''?NaN:amount(s);
function computed(rule,inputs){
 const [a,b,c]=inputs.map(numberValue);
 return rule==='multiply-subtract'?a*b-c:a-b;
}
const label=(c,documents,k)=>documents.flatMap(p=>p.lines).find(l=>l.key===k)?.value??'';
function governingCircular(c){
 const read=k=>label(c,c.refs,k), received=parseDay(read('c-index-intake'));
 const cutoff=parseDay(read('c-new-effective')), useNew=received>=cutoff&&read('c-index-class')==='New intake';
 const p=useNew?'c-new-':'c-old-';
 const interval=Number(read(p+'days'));
 const deadline=received+interval*86400000;
 const reviewDate=Number.isFinite(deadline)?new Intl.DateTimeFormat('en-GB',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'}).format(deadline):'';
 return {read:k=>read(p+k),reviewDate};
}
function values(c){
 const fromReg=k=>label(c,c.refs,k), fromFile=k=>label(c,c.pages,k);
 const total=amount(fromFile('budgetQty'))*amount(fromFile('fee'))+amount(fromFile('extras'))+amount(fromFile('vat'));
 const base={legalName:fromReg('r-name'),officialRef:fromReg('r-id'),area:fromReg('r-area'),earliest:fromReg('r-from'),latest:fromReg('r-to'),capacity:fromReg('r-qty'),recomputed:total.toFixed(2),revision:fromReg('r-rev'),evidence:fromReg('r-proof')};
 if(expanded(c)){
  Object.assign(base,{approvedSlot:fromReg('r-ext-slot'),authorizedKeeper:fromReg('r-ext-keeper'),layoutCode:fromReg('r-ext-layout'),
   feeSubtotal:computed('multiply-subtract',['ext-fee-count','ext-fee-rate','ext-credit-applied'].map(fromFile)).toFixed(2)});
 }
 if(c.linked)Object.assign(base,{linkedVenue:fromReg('lr-venue'),linkedAmendment:fromReg('lr-amendment'),linkedEffective:fromReg('lr-date')});
 if(c.circulars){
  const circular=governingCircular(c);
  Object.assign(base,{circularIssue:circular.read('code'),circularEffective:circular.read('effective'),circularReviewBy:circular.reviewDate});
 }
 return base;
}
function pairs(c){
 const v=values(c), f=k=>label(c,c.pages,k), rDate=parseDay(f('eventDate'));
 const base=[
 ['name','intake','Applicant name',f('name'),v.legalName,co(f('name'))===co(v.legalName),'Application ↔ Register'],
 ['reference','intake','Register reference',f('reference'),v.officialRef,co(f('reference'))===co(v.officialRef),'Application ↔ Register'],
 ['eventDate','intake','Requested service date',f('eventDate'),v.earliest+' through '+v.latest,rDate>=parseDay(v.earliest)&&rDate<=parseDay(v.latest),'Application ↔ inclusive register dates'],
 ['area','intake','Requested area',f('area'),v.area,co(f('area'))===co(v.area),'Application ↔ Register'],
 ['evidence','support','Supporting evidence',f('evidence'),v.evidence,co(f('evidence'))==='signed original attached','Evidence receipt ↔ Register'],
 ['qty','support','Final quantity',f('qty')+' '+c.cat.unit,'Maximum '+v.capacity,Number(f('qty'))<=Number(v.capacity),'Supply request ↔ Register'],
 ['total','finance','Declared estimate',f('total'),'✿ '+v.recomputed,amount(f('total'))===amount(v.recomputed),'Estimate worksheet lines 01–04 → declared total'],
 ['revision','finance','Transmittal revision',f('revision'),v.revision,co(f('revision'))===co(v.revision),'Transmittal ↔ Register'],
 ];
 if(!expanded(c))return base;
 const fromReg=k=>label(c,c.refs,k);
 const finance=new Set(['ext-counter-total','ext-credit-code','ext-voucher','ext-stock-left']);
 return base.concat(c.checks.map(check=>{
  const {key,rule,ref,title,reference,inputs}=check;
  const submitted=f(key), anchor=fromReg(ref), value=numberValue(submitted);
  const group=check.group??(finance.has(key)?'finance':reference==='Operations approval ledger'?'operations':'custody');
  let expected=anchor,pass=co(submitted)===co(anchor);
  if(check.policyLine&&c.circulars){
   const circular=governingCircular(c);
   expected=check.policyDate?circular.reviewDate:circular.read(check.policyLine);
   pass=co(submitted)===co(expected);
  }
  if(rule==='max'){expected='Maximum '+anchor;pass=value<=numberValue(anchor);}
  if(rule==='min'){expected='Minimum '+anchor;pass=value>=numberValue(anchor);}
  if(rule==='latest'){expected='No later than '+anchor;pass=timeValue(submitted)<=timeValue(anchor);}
  if(rule==='time-window'){
   const end=fromReg(ref+'-end'),at=timeValue(submitted);
   expected=anchor+' through '+end;pass=at>=timeValue(anchor)&&at<=timeValue(end);
  }
  if(inputs){
   const answer=computed(rule,inputs.map(f));
   expected=rule==='multiply-subtract'?'✿ '+answer.toFixed(2):String(answer);
   pass=value===answer;
  }
  return [key,group,title,submitted,expected,pass,reference];
 }));
}
function checkWorksheet(c,w={}){
 const expected=values(c), wrong=[],missing=[];
 for(const [k] of fieldsFor(c)){
  const entered=w[k];if(!co(entered)){missing.push(k);continue}
  if(k==='sourceNote')continue;
  const valid=k==='earliest'||k==='latest'||k==='linkedEffective'||k==='circularEffective'||k==='circularReviewBy'?parseDay(entered)===parseDay(expected[k]):k==='capacity'||k==='recomputed'||k==='feeSubtotal'?amount(entered)===amount(expected[k]):co(entered)===co(expected[k]);
  if(!valid)wrong.push(k);
 }
 return {missing,wrong,ok:!missing.length&&!wrong.length}
}
function validInk(strokes){
 if(!Array.isArray(strokes))return false;
 let length=0,all=[];
 for(const stroke of strokes){if(!Array.isArray(stroke))return false;for(let i=0;i<stroke.length;i++){
  const p=stroke[i];if(!Array.isArray(p)||p.length!==2||!p.every(x=>Number.isFinite(x)&&x>=0&&x<=1))return false;
  all.push(p); if(i){const q=stroke[i-1];length+=Math.hypot((p[0]-q[0])*2.4,p[1]-q[1]);}
 }}
 if(all.length<3||length<.19)return false;
 return Math.max(...all.map(x=>x[0]))-Math.min(...all.map(x=>x[0]))>=.05||Math.max(...all.map(x=>x[1]))-Math.min(...all.map(x=>x[1]))>=.17;
}
return {fields,fieldsFor,groups,groupsFor,values,pairs,checkWorksheet,validInk};
});
