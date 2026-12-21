const assert=require('node:assert/strict');
const {makeCase,rules,grade,defaults}=require('../logic.js');
const expected=[[0,2,8,0,1,20],[0,4,32,0,9,18],[0,5,16,34,0,44],[0,33,12,0,19,52]];
const seen=new Set(),modes=new Set();
for(let s=0;s<120;s++)for(let i=0;i<6;i++){
 const c=makeCase(s,i), rr=rules(c), broken=rr.filter(x=>x.broken);
 assert.equal(rr.length,6);
 assert(!seen.has(c.key));seen.add(c.key);modes.add(c.type);
 const ids=broken.map(x=>x.key), stamp=ids.length?'return':'approve';
 assert(grade(c,stamp,ids).correct);
 assert(!grade(c,stamp==='approve'?'return':'approve',ids).correct);
 if(ids.length)assert(!grade(c,stamp,ids.slice(1)).correct);
 const extra=rr.find(x=>!x.broken);if(extra)assert(!grade(c,stamp,[...ids,extra.key]).correct);
 if(s<4)assert.equal(rr.reduce((v,r,j)=>v+(r.broken?2**j:0),0),expected[s][i]);
}
const c=makeCase(0,0);
for(const day of [c.reference.dayFrom,c.reference.dayTo]){
 const variant={...c,form:{...c.form,day,amount:c.reference.amount,name:' '+c.reference.name.toUpperCase()+' '}};
 assert(grade(variant,'approve',[]).correct);
}
assert.equal(modes.size,4);assert(!defaults().prefs.sound);
console.log('720 dossiers, all 24 story-case answer keys, rule boundaries and stamp grading passed.');
