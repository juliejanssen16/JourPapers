const assert=require('node:assert/strict'),fs=require('node:fs');
const src=fs.existsSync(__dirname+'/../dist/index.html')?'../dist':'..';
const G=require(src+'/prime-logic.js'),B=require(src+'/bureau-reference.js'),D=require(src+'/jp-diagnostic.js');
const R=require(src+'/jp-revisions.js'),A=require(src+'/jp-clinical-reports.js');
D.install(G,B);
const kinds=new Set();let tested=0;
for(const profile of ['diagnostic-dsm','diagnostic-dsm-mixed','diagnostic-study-mixed','diagnostic-study-learning','diagnostic-study-development','diagnostic-study-presentations']){
 for(const n of [...Array.from({length:104},(_,i)=>i+1),4294967408]){
  const original=G.makeCase(n,{profile}),c=G.makeCase(n,{profile});
  assert.equal(A.apply(original,false).fullClinicalReport,undefined,'old filed copy stays original');
  assert.equal(c.pages.find(p=>p.id==='dx-observation').name,'F-3 · Clinical interview summary');
  A.apply(c,true);
  assert(c.fullClinicalReport);
  assert.equal(c.id,original.id);
  assert.deepEqual(c.packet,original.packet);
  assert.deepEqual(c.pages.map(p=>[p.id,p.lines]),original.pages.map(p=>[p.id,p.lines]),'do not change page IDs, grading lines, or sticky-tab keys');
  assert.deepEqual(c.answers,original.answers);
  assert.deepEqual(B.pairs(c),B.pairs(original));
  assert.deepEqual(c.study,original.study);
  assert.equal(c.ruling,original.ruling);
  const f3=c.pages.find(p=>p.id==='dx-observation');
  assert.equal(f3.name,'F-3 · Psychologist’s interview report');
  assert(f3.p.join(' ').split(/\s+/).length>=190);
  assert(f3.p.every(p=>p.length>45));
  assert(f3.p.some(p=>p.includes(c.clinicalStory.observation)));
  for(const [id] of A.sheets){
   assert(c.pages.find(p=>p.id===id).p.length>=3);
  }
  assert(!f3.p.join(' ').includes(D.rulingLabel(c.ruling)),'leave the diagnosis for the player');
  const clone=JSON.stringify(c);
  assert.equal(JSON.stringify(A.apply(c)),clone);
  const g={caseProfiles:{[n]:profile},queue:[n],next:n+1};
  const rev=R.schedule(G,g,c,{memo:{outcome:Object.keys(c.answers).length?'corrections':'release'},pins:Object.fromEntries(Object.entries(c.answers).map(([k,a])=>[k,{type:a.kind}]))});
  if(rev)assert.deepEqual(A.apply(R.createCase(G,rev.n,g)).pages.find(p=>p.id==='dx-observation'),f3);
  kinds.add(c.ruling);tested++;
 }
}
assert.equal(kinds.size,12);
const old=G.makeCase(20,{profile:D.rulingProfile});
assert.equal(A.apply(old).fullClinicalReport,undefined);
const p=fs.readFileSync(__dirname+'/'+src+'/prime.js','utf8');
assert.match(p,/original.fullClinicalReport===true/);
assert.match(p,/fullClinicalReport:true/);
assert.match(p,/aria-label="Clinical evidence"/);
console.log(tested+' substantive psychologist reports across 12 outcomes; original packet order, checks, revisions, and filed copies preserved.');
