const assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm');
const calls=[],handlers={},active=[];
function element(){
 const slots=new Set(), kids=[];
 return {slots,kids,style:{setProperty(){}},querySelector(){return kids.find(x=>x.className==='blush-flourish'&&!x.removed)},
   classList:{add:k=>slots.add(k),remove:k=>slots.delete(k),contains:k=>slots.has(k)},
   setAttribute(k,v){this[k]=v},append(x){kids.push(x)},remove(){this.removed=true},addEventListener(){},
   animate(frames, opts){calls.push(opts.duration);const e={},a={cancelled:false,cancel(){this.cancelled=true;e.cancel?.()},addEventListener(k,f){e[k]=f},finish(){e.finish?.()}};active.push(a);return a}};
}
const slot=element(), sheet=element(), scanner=element(),receipt=element(), body=element(), other=element();
let scanReady=false,receiptReady=false,change;
const low={matches:false,addEventListener(name,fn){change=fn}};
const document={
 body,createElement:()=>element(),
 querySelector(s){
   if(s==='.scan-ready')return scanReady?other:null;
   if(s==='dialog[open] .receipt-stamp')return receiptReady?other:null;
   return ({'.scanner-slot':slot,'.scanner-sheet':sheet,'.scanner-unit':scanner,'.receipt':receipt})[s]??other;
 },
 querySelectorAll(){return []},
 addEventListener(name,fn){handlers[name]=fn},
};
vm.runInNewContext(fs.readFileSync(require.resolve('../blush-motion.js'),'utf8'),{document,window:{matchMedia:()=>low}});
function click(id,selector=''){handlers.click({target:{closest:()=>({id,matches:s=>s===selector})}})}
click('','[data-case], #addIntake');
assert.deepEqual(calls,[365,410,420]);
click('loadScanner');assert(!slot.slots.has('soft-scan'));
scanReady=true;click('loadScanner');assert(slot.slots.has('soft-scan'));assert.deepEqual(calls.slice(-4),[625,660,660,660]);
assert.equal(scanner.kids[0].kids.length,3);assert.equal(scanner.kids[0]['aria-hidden'],'true');
click('sendPacket');assert.equal(receipt.kids.length,0);
receiptReady=true;click('sendPacket');assert.equal(receipt.kids[0].kids.length,5);assert.equal(calls.at(-1),910);
active.slice(-5).forEach(a=>a.finish());assert(receipt.kids[0].removed);
body.classList.add('focus-bureau');let count=calls.length;click('','[data-case], #addIntake');assert.equal(calls.length,count);body.classList.remove('focus-bureau');
low.matches=true;change();click('','[data-case], #addIntake');assert.equal(calls.length,count);assert(active.slice(0,-5).every(a=>a.cancelled));assert(scanner.kids[0].removed);
console.log('Folder, scan, receipt, cleanup, Focus and reduced-motion behavior passed.');
