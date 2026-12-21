const assert=require('node:assert/strict'),fs=require('node:fs');
const src=fs.existsSync(__dirname+'/../dist/index.html')?'../dist':'..';
const Wiki=require(src+'/jp-psych-wiki.js'),Study=require(src+'/jp-psych-study.js');
const G=require(src+'/prime-logic.js'),B=require(src+'/bureau-reference.js'),D=require(src+'/jp-diagnostic.js');
const Shift=require(src+'/jp-shifts.js'),R=require(src+'/jp-revisions.js'),A=require(src+'/jp-achievements.js');
D.install(G,B);
assert.equal(Wiki.keys.length,11);
for(const [id,t] of Object.entries(Wiki.topics)){
 assert(t[3].length>=4,id);
 assert(t[3].every(([_,p])=>p.length>100),id);
 assert(t[6].every(k=>Object.hasOwn(Wiki.sources,k)),id);
 assert.match(Wiki.render(id),/Reveal the reasoning/);
 assert.match(Wiki.render(id),/https:\/\//);
}
assert(Wiki.search('dyscalculia').includes('dsm-math'));
assert(Wiki.search('reality testing').includes('dsm-did'));
assert.deepEqual(Wiki.search('paper dragons'),[]);
assert(!Wiki.render('constructor','<script>').includes('<script>'));
let tested=0;const covered=new Set(),positions=new Set();
for(const [key,,oldProfile] of D.collections){
 for(const n of [...Array.from({length:110},(_,i)=>i+1),4294967408]){
  const game={next:n,queue:[],history:[],shiftProfile:'diagnostic'};
  assert.equal(Shift.queue(game,{confirmDiagnostic:true,collection:key}),n);
  const c=R.createCase(G,n,game);
  const old=G.makeCase(n,{profile:oldProfile});
  assert.equal(old.study,undefined);
  assert.deepEqual(Study.check(old,{}),{missing:[],wrong:[]});
  assert.equal(c.pages.length,24);
  assert.equal(c.study.length,4);
  assert.equal(c.ruling,old.ruling);
  assert.deepEqual(c.study,R.createCase(G,n,game).study);
  assert.equal(Study.check(c,{}).missing.length,8);
  const report={dxSupport:'F-1 and F-4 contain the most relevant and contrasting evidence in the fictional case.',
   dxDifferential:'The competing explanation needs the documented signed evidence.',
   dxNext:'Record the conclusion and evidence limits for fictional follow-up.',
   dxRuling:c.ruling,outcome:Object.keys(c.answers).length?'corrections':'release'};
  for(const q of c.study){
   assert.equal(new Set(q.choices).size,4);
   assert(q.choices[q.correct]);
   assert.equal(Study.label(q.id),Study.fields.find(([id])=>id===q.id)[1]);
   positions.add(q.correct);
   report[q.id]=String(q.correct);
  }
  assert.deepEqual(Study.check(c,report),{missing:[],wrong:[]});
  assert(Study.check(c,{...report,dxSupport:'F-1 and F-1 are the same source.'}).missing.includes('dxCitations'));
  assert(Study.check(c,{...report,dxDifferential:'Nope'}).missing.includes('dxDifferential'));
  assert.deepEqual(Study.check(c,{...report,dxCourse:String((+report.dxCourse+1)%4)}).wrong,['dxCourse']);
  assert.equal(Study.value(c,report,'dxCourse'),c.study[1].choices[+report.dxCourse]);
  assert.match(Study.render(c,{memo:report}),/Study in the Psych Wiki/);
  const rec={n,id:c.id,category:c.cat.key,receipt:'PB-R00001',diagnostic:true,memo:report,
   pins:Object.fromEntries(Object.entries(c.answers).map(([k,a])=>[k,{type:a.kind}]))};
  game.history.push(rec);assert.equal(A.metrics(game).opinions,1);
  const m=R.schedule(G,game,c,rec);
  if(m)assert.deepEqual(R.createCase(G,m.n,game).study,c.study);
  covered.add(c.ruling);
  tested++;
 }
}
assert.equal(covered.size,12);
assert.equal(positions.size,4);
console.log(tested+' study dossiers: verified four keyed arguments, citations, article coverage, preserved editions and consistent revisions.');
