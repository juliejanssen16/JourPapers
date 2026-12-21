const assert=require('node:assert/strict'),fs=require('node:fs');
const src=fs.existsSync(__dirname+'/../dist/index.html')?'../dist':'..';
const G=require(src+'/prime-logic.js'),B=require(src+'/bureau-reference.js'),D=require(src+'/jp-diagnostic.js');
const R=require(src+'/jp-revisions.js'),Shift=require(src+'/jp-shifts.js'),A=require(src+'/jp-achievements.js');
D.install(G,B);
const outcomes=new Set(),styles=new Set();let checked=0;
for(const n of [...Array.from({length:190},(_,i)=>i+1),4294967408,24000000001]){
 const g={next:n,queue:[],shiftProfile:'diagnostic',history:[]};
 assert.equal(Shift.queue(g,{confirmDiagnostic:true,collection:'anxiety'}),n);
 g.caseProfiles[n]=D.dsmProfile; // verify the preserved anxiety edition
 const casefile=R.createCase(G,n,g);
 assert.equal(casefile.profile,D.dsmProfile);
 assert.equal(Shift.describe(casefile),'Fictional diagnostic dossier');
 assert.equal(casefile.dsm,true);
 const optionNames=D.optionsFor(casefile).map(([,name])=>name);
 assert.deepEqual(optionNames.slice(0,3),['Panic Disorder','Social Anxiety Disorder','Specific Phobia']);
 assert(D.rulingLabel(casefile.ruling));
 assert.equal(casefile.pages.length,24);
 assert.equal(casefile.refs.length,7);
 assert.deepEqual(B.pairs(casefile).filter(x=>!x[5]).map(x=>x[0]).sort(),Object.keys(casefile.answers).sort());
 const paper=(p)=>casefile.pages.find(x=>x.id===p);
 const evidence=casefile.pages.filter(p=>p.name.startsWith('F-')).flatMap(p=>[p.intro,...p.p,...p.lines.map(l=>l.value)]).join(' ');
 assert.doesNotMatch(evidence,/Rose Echo|Silver Drift|Loopglass|projection artifact/);
 const outcome=/not yet established|Medical review pending|conflict on the main feared outcome/.test(evidence)?'defer':
   /A single unexpected panic attack|Ordinary nerves around/.test(evidence)?'dsm-none':
   /Several attacks began without a predictable cue/.test(evidence)?'dsm-panic':
   /Immediate fear almost every time/.test(evidence)?'dsm-phobia':'dsm-social';
 assert.equal(casefile.ruling,outcome);
 if(outcome==='dsm-phobia')styles.add(paper('dx-interview-extract').lines[0].value.split(' is encountered')[0]);
 const memo={dxRuling:outcome,dxSupport:'Cross-checked F-2 and F-3.',dxDifferential:'Reviewed F-4.',dxNext:'Document unresolved issues in the fictional file.',
  outcome:Object.keys(casefile.answers).length?'corrections':'release'};
 assert.deepEqual(D.rulingCheck(casefile,memo),{missing:[],wrong:false});
 assert.deepEqual(D.rulingCheck(casefile,{...memo,dxRuling:'rose'}).missing,['dxRuling']);
 const wrong=D.optionsFor(casefile).find(([key])=>key!==outcome)[0];
 assert.equal(D.rulingCheck(casefile,{...memo,dxRuling:wrong}).wrong,true);
 const record={n,id:casefile.id,category:casefile.cat.key,receipt:'PB-R00001',diagnostic:true,memo,
  pins:Object.fromEntries(Object.entries(casefile.answers).map(([k,a])=>[k,{type:a.kind}]))};
 g.history.push(record);
 assert.equal(A.metrics(g).opinions,1);
 assert.equal(A.metrics(g).deferrals,outcome==='defer'?1:0);
 const revise=R.schedule(G,g,casefile,record);
 if(revise){
  const next=R.createCase(G,revise.n,g);
  assert(next.dsm);
  assert.equal(next.ruling,outcome);
  assert.deepEqual(paper('dx-control'),next.pages.find(p=>p.id==='dx-control'));
 }
 const next=Shift.queue(g);
 assert.equal(g.caseProfiles[next],'surprise');
 outcomes.add(outcome);checked++;
}
assert.equal(outcomes.size,5);
assert.equal(styles.size,3);
const old=G.makeCase(23,{profile:D.rulingProfile});
assert.equal(D.optionsFor(old)[0][1],'Rose Echo Pattern');
assert.equal(D.rulingLabel('rose'),'Rose Echo Pattern');
assert.equal(old.dsm,undefined);
console.log(checked+' seeded DSM-5-TR cases, all 5 case outcomes, stable revisions, old saves, and achievements checked.');
