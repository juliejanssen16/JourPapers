const assert=require('node:assert/strict'),fs=require('node:fs');
const src=fs.existsSync(__dirname+'/../dist/index.html')?'../dist':'..';
const G=require(src+'/prime-logic.js'),B=require(src+'/bureau-reference.js'),D=require(src+'/jp-diagnostic.js'),A=require(src+'/jp-achievements.js');
const R=require(src+'/jp-revisions.js'),Shift=require(src+'/jp-shifts.js');
const C=require(src+'/jp-dsm-casebook.js');
D.install(G,B);
const mixed=new Set(),per=new Map();
for(const [collection,,profile] of C.collections){
 const outcomes=new Set();
 for(const n of [...Array.from({length:220},(_,i)=>i+1),4294967408,24000000001]){
  const g={next:n,queue:[],history:[],shiftProfile:'diagnostic'};
  assert.equal(Shift.queue(g,{confirmDiagnostic:true,collection}),n);
  assert.equal(g.caseProfiles[n],'diagnostic-study-'+collection);
  g.caseProfiles[n]=profile; // preserve the previously released edition
  const c=R.createCase(G,n,g);
  assert.equal(c.dsm,true); assert.equal(c.profile,profile);
  assert.equal(c.pages.length,24);assert.equal(c.refs.length,7);
  assert.equal(c.checks.length,27);
  assert.equal(Shift.describe(c),'Fictional diagnostic dossier');
  for(const name of ['dx-interview-extract','dx-day-log','dx-observation','dx-control'])assert(c.pages.some(p=>p.id===name));
  const evidence=c.pages.filter(p=>p.name.startsWith('F-')).flatMap(p=>[p.intro,...p.p,...p.lines.map(l=>l.value)]).join(' ');
  assert.doesNotMatch(evidence,/Rose Echo|Silver Drift|Loopglass/);
  const reference=c.refs.find(p=>p.id==='dx-rulebook');
  const chosen=D.optionsFor(c).find(([id])=>id===c.ruling);
  assert(chosen,'case answer offered');
  assert.equal(chosen[1],D.rulingLabel(c.ruling),'archive and case label match');
  const notes={dxSupport:'F-1 and F-2 support this opinion.',dxDifferential:'The relevant alternative was reviewed in F-4.',dxNext:'Record the conclusion and limits in the fictional file.'};
  const memo={...notes,dxRuling:c.ruling,outcome:Object.keys(c.answers).length?'corrections':'release'};
  assert.deepEqual(D.rulingCheck(c,memo),{missing:[],wrong:false});
  assert.equal(D.rulingCheck(c,{...memo,dxRuling:D.optionsFor(c).find(([id])=>id!==c.ruling)[0]}).wrong,true);
  assert(D.rulingCheck(c,{...memo,dxRuling:'rose'}).missing.includes('dxRuling'));
  if(C.ids[collection])assert.equal(D.optionsFor(c).length,C.ids[collection].length+2);
  if(C.notes[c.ruling]){
   assert(reference.p.includes(C.notes[c.ruling]));
   assert(!evidence.includes(chosen[1]),'evidence does not give the answer by name');
  }
  const record={n,id:c.id,category:c.cat.key,receipt:'PB-R00001',diagnostic:true,memo,
   pins:Object.fromEntries(Object.entries(c.answers).map(([k,a])=>[k,{type:a.kind}]))};
  g.history.push(record);assert.equal(A.metrics(g).opinions,1);
  const revise=R.schedule(G,g,c,record);
  if(revise){
   const next=R.createCase(G,revise.n,g);
   assert.equal(next.profile,profile);assert.equal(next.ruling,c.ruling);
   assert.deepEqual(next.pages.filter(p=>p.name.startsWith('F-')), c.pages.filter(p=>p.name.startsWith('F-')));
  }
  const auto=Shift.queue(g,{collection});assert.equal(g.caseProfiles[auto],'surprise');
  outcomes.add(c.ruling);
  if(collection==='mixed')mixed.add(c.ruling);
 }
 per.set(collection,outcomes);
}
assert(mixed.has('dsm-panic')&&mixed.has('dsm-phobia')&&mixed.has('dsm-social'));
for(const [key] of C.labels)assert(mixed.has(key),key);
for(const [k,v] of Object.entries(C.ids))assert.deepEqual([...per.get(k)].sort(),[...v,'defer','dsm-none'].sort());
const saved=G.makeCase(26,{profile:'diagnostic-dsm'});
assert.equal(saved.ruling,'dsm-social');
assert.equal(D.optionsFor(saved).length,5);
const g={next:9,queue:[],shiftProfile:'diagnostic'};
assert.equal(Shift.queue(g,{confirmDiagnostic:true,collection:'forged'}),9);
assert.equal(g.caseProfiles[9],'diagnostic-study-mixed');
console.log('1,110 cases across five collections; all ten diagnoses, defer/no match, stable revisions, and achievements.');
