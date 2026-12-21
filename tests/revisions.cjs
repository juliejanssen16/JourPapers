'use strict';
const assert=require('node:assert/strict');
const path=require('node:path');
const src=process.argv[2]??path.join(__dirname,'..');
const G=require(path.join(src,'prime-logic.js'));
const B=require(path.join(src,'bureau-reference.js'));
const R=require(process.argv[3]??'../jp-revisions.js');

const mock=(c,outcome=Object.keys(c.answers).length?'corrections':'release')=>({
 n:c.n,id:c.id,memo:{outcome,findings:'Prior findings',advice:'Prior advice',follow:'Prior follow-up'},
 pins:Object.fromEntries(Object.entries(c.answers).map(([k,a])=>[k,{type:a.kind,note:'Prior note'}]))
});
const schedule=(c,entry)=>{const game={...G.defaults(),next:c.n+1};return [game,R.schedule(G,game,c,entry)]};
const badByReference=c=>B.pairs(c).filter(r=>!r[5]).map(r=>r[0]).sort();
const cases=500, reached=new Set();
for(let i=1;i<=cases;i++){
 const c=G.makeCase(i), entry=mock(c), [game,r]=schedule(c,entry);
 if(!Object.keys(c.answers).length){assert.equal(r,null);continue;}
 assert.deepEqual(r.fixed.concat(r.remaining).sort(),Object.keys(c.answers).sort());
 for(const key of r.fixed)reached.add(key);
 assert.equal(r.n,i+1);assert.equal(r.rootN,c.n);assert.equal(r.previousN,c.n);
 assert.equal(r.previousId,c.id);assert.equal(r.source,'resubmission');assert.equal(r.revision,2);
 assert.equal(game.queue.at(-1),r.n);assert.equal(game.next,r.n+1);
 assert.equal(R.schedule(G,game,c,entry),null,'double scheduling the same dispatch');
 const persisted=JSON.parse(JSON.stringify(game));
 const rev=R.createCase(G,r.n,persisted);
 assert.deepEqual(R.createCase(G,r.n,game),rev);
 assert.deepEqual(rev.refs,c.refs);assert.equal(rev.nm,c.nm);assert.equal(rev.cat.key,c.cat.key);
 assert.equal(rev.event,c.event);assert.equal(rev.id,c.id+'-R2');
 assert.equal(rev.route.subject,rev.id+' / '+c.cat.code);
 assert.equal(rev.pages.at(-1).lines.find(l=>l.key==='packetID').value,rev.id);
 assert.deepEqual(badByReference(rev),Object.keys(rev.answers).sort(),'reference pairs and answer map disagree');
 const draft=G.initial(rev);assert.equal(draft.memo.findings,'');assert.equal(draft.memo.advice,'');assert.deepEqual(draft.pins,{});
 assert(G.audit(rev,mock(rev)).ok);assert.equal(entry.memo.findings,'Prior findings');
 assert.equal(G.clean(rev,draft).junk,2);assert.equal(G.clean(rev,draft).rotated,1);
 const r3=R.schedule(G,game,rev,mock(rev));
 if(r.remaining.length){
  assert(r3);assert.equal(r3.rootN,i);assert.equal(r3.previousN,rev.n);assert.equal(r3.revision,3);assert.equal(r3.remaining.length,0);
  const final=R.createCase(G,r3.n,JSON.parse(JSON.stringify(game)));
  assert.equal(final.id,c.id+'-R3');assert.deepEqual(final.answers,{});assert.deepEqual(badByReference(final),[]);
  assert.equal(G.audit(final,mock(final)).expected,'release');
  assert.equal(R.schedule(G,game,final,mock(final,'corrections')),null);
 }else assert.equal(r3,null);
}
const original=G.makeCase(1), [g,rev2]=schedule(original,mock(original));
assert.equal(Object.keys(original.answers).length,3);assert.equal(rev2.fixed.length,2);assert.equal(rev2.remaining.length,1);
assert.deepEqual(R.createCase(G,1,g),original);
assert.equal(R.schedule(G,G.defaults(),original,{...mock(original),pins:{}}),null);
assert.equal(R.schedule(G,G.defaults(),original,mock(original,'release')),null);
assert(reached.has('eventDate'));assert(reached.has('qty'));
console.log('Returning dossiers: 500 deterministic cases; grading and register comparisons agree through R3.');
