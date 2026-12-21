const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const src=fs.existsSync(path.resolve(__dirname,'../dist/logic.js'))?'../dist/':'../';
const C=require(src+'logic.js');
const labels=new Set();
for(let s=0;s<120;s++)for(let i=0;i<6;i++){
 const classic=C.makeCase(s,i),clinical=C.makeCase(s,i,true);
 labels.add(clinical.m.desk);
 assert.equal(clinical.key,classic.key);
 assert.equal(clinical.number,classic.number);
 assert.equal(clinical.form.name,classic.form.name);
 assert.equal(clinical.reference.name,classic.reference.name);
 assert.equal(clinical.clinical,true);
 assert.equal(classic.clinical,undefined);
 const marks=x=>C.rules(x).filter(y=>y.broken).map(y=>y.key);
 assert.deepEqual(marks(clinical),marks(classic));
 assert(C.grade(clinical,marks(clinical).length?'return':'approve',marks(clinical)).correct);
}
assert.deepEqual([...labels].sort(),['Appointments','Consent & Records','Group Programs','Referral Intake'].sort());
const game=fs.readFileSync(path.resolve(__dirname,src,'game.js'),'utf8');
assert.equal(C.defaults().clinicalFromShift,0);
assert.match(game,/q\.clinicalFromShift:q\.shift\+1/);
assert.match(game,/c=caseAt\(s,i\)/);
console.log('Classic: all 720 psychology-office cases preserve the classic grading masks and case identifiers; saved shifts remain on their original edition.');
