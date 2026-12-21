const assert=require('node:assert/strict');
const G=require('../prime-logic.js'),B=require('../bureau-reference.js');
for(let n=1;n<350;n++){
 const c=G.makeCase(n), v=B.values(c), w={...v,sourceNote:'Register and estimate are authoritative.'};
 assert.equal(B.pairs(c).length,8);
 for(const row of B.pairs(c))assert.equal(row[5],!Object.hasOwn(c.answers,row[0]),n+' '+row[0]);
 assert(B.checkWorksheet(c,w).ok);
 assert(!B.checkWorksheet(c,{...w,capacity:v.capacity+10}).ok);
 assert(!B.checkWorksheet(c,{...w,earliest:'not a date'}).ok);
 assert.deepEqual(B.checkWorksheet(c,{...w,legalName:' '}).missing,['legalName']);
}
assert(!B.validInk([]));assert(!B.validInk([[[.1,.1]]]));assert(!B.validInk([[[.1,.1],[.101,.102],[.102,.103]]]));
assert(B.validInk([[[.1,.3],[.2,.12],[.33,.44]]]));
assert(!B.validInk([[[.1,.3],[.2,-.12],[.33,.44]]]));
console.log('349 cross-checks, exact worksheet data, and signature thresholds passed.');
