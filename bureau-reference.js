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
const groups=[['all','All verification lines'],['intake','Identity & dates'],['support','Evidence & capacity'],['finance','Finance & revision']];
const label=(c,documents,k)=>documents.flatMap(p=>p.lines).find(l=>l.key===k)?.value??'';
function values(c){
 const fromReg=k=>label(c,c.refs,k), fromFile=k=>label(c,c.pages,k);
 const total=amount(fromFile('budgetQty'))*amount(fromFile('fee'))+amount(fromFile('extras'))+amount(fromFile('vat'));
 return {legalName:fromReg('r-name'),officialRef:fromReg('r-id'),area:fromReg('r-area'),earliest:fromReg('r-from'),latest:fromReg('r-to'),capacity:fromReg('r-qty'),recomputed:total.toFixed(2),revision:fromReg('r-rev'),evidence:fromReg('r-proof')};
}
function pairs(c){
 const v=values(c), f=k=>label(c,c.pages,k), rDate=parseDay(f('eventDate'));
 return [
 ['name','intake','Applicant name',f('name'),v.legalName,co(f('name'))===co(v.legalName),'Application ↔ Register'],
 ['reference','intake','Register reference',f('reference'),v.officialRef,co(f('reference'))===co(v.officialRef),'Application ↔ Register'],
 ['eventDate','intake','Requested service date',f('eventDate'),v.earliest+' through '+v.latest,rDate>=parseDay(v.earliest)&&rDate<=parseDay(v.latest),'Application ↔ inclusive register dates'],
 ['area','intake','Requested area',f('area'),v.area,co(f('area'))===co(v.area),'Application ↔ Register'],
 ['evidence','support','Supporting evidence',f('evidence'),v.evidence,co(f('evidence'))==='signed original attached','Evidence receipt ↔ Register'],
 ['qty','support','Final quantity',f('qty')+' '+c.cat.unit,'Maximum '+v.capacity,Number(f('qty'))<=Number(v.capacity),'Supply request ↔ Register'],
 ['total','finance','Declared estimate',f('total'),'✿ '+v.recomputed,amount(f('total'))===amount(v.recomputed),'Estimate worksheet lines 01–04 → declared total'],
 ['revision','finance','Transmittal revision',f('revision'),v.revision,co(f('revision'))===co(v.revision),'Transmittal ↔ Register'],
 ];
}
function checkWorksheet(c,w={}){
 const expected=values(c), wrong=[],missing=[];
 for(const [k] of fields){
  const entered=w[k];if(!co(entered)){missing.push(k);continue}
  if(k==='sourceNote')continue;
  const valid=k==='earliest'||k==='latest'?parseDay(entered)===parseDay(expected[k]):k==='capacity'||k==='recomputed'?amount(entered)===amount(expected[k]):co(entered)===co(expected[k]);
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
return {fields,groups,values,pairs,checkWorksheet,validInk};
});
