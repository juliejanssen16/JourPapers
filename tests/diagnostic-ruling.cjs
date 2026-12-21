const assert=require('node:assert/strict'),fs=require('node:fs');
const src=fs.existsSync(__dirname+'/../dist/index.html')?'../dist':'..';
const G=require(src+'/prime-logic.js'),B=require(src+'/bureau-reference.js');
const D=require(src+'/jp-diagnostic.js'),R=require(src+'/jp-revisions.js'),Shift=require(src+'/jp-shifts.js');
const ordinary=G.makeCase(13,{profile:'deep'});
D.install(G,B);
assert.deepEqual(G.makeCase(13,{profile:'deep'}),ordinary);
const old=G.makeCase(13,{profile:D.profile});
assert.equal(old.pages.length,20);
assert.equal(old.ruling,undefined);
assert.deepEqual(D.rulingCheck(old,{}),{missing:[],wrong:false});
const base={complete:true,conflict:false,fixture:false,days:4,settings:2,rose:true,silver:false,linked:false};
for(const [change,answer] of [
 [{},'rose'],[{rose:false,silver:true},'silver'],[{silver:true,linked:true},'loop'],
 [{silver:true},'defer'],[{complete:false,fixture:true},'defer'],[{conflict:true},'defer'],
 [{fixture:true},'none'],[{days:3},'none'],[{settings:1},'none'],[{rose:false},'none']
])assert.equal(D.evaluate({...base,...change}),answer);
const seen=new Set();let revisions=0;
for(const n of [...Array.from({length:260},(_,i)=>i+1),4294967408,24000000001]){
 const g={next:n,queue:[],shiftProfile:'diagnostic'};
 assert.equal(Shift.queue(g,{confirmDiagnostic:true}),n);
 g.caseProfiles[n]=D.rulingProfile; // archived invented edition, not the new default
 const c=R.createCase(G,n,g);
 assert.equal(c.pages.length,24);
 assert.equal(c.refs.length,7);
 assert.deepEqual(c,R.createCase(G,n,g));
 const line=(key)=>c.pages.flatMap(p=>p.lines).find(l=>l.key===key).value;
 const wrong=()=>D.rulings.find(([id])=>id!==c.ruling)[0];
 const eligible=+line('dx-rule-days')>=4&&line('dx-rule-settings').includes('garden booth');
 const rose=line('dx-rule-rose').startsWith('Pink');
 const silver=line('dx-rule-silver').startsWith('Shadow');
 const expected=line('dx-rule-attested')==='Missing'||line('dx-rule-conflict')==='Unresolved'?'defer':
 line('dx-rule-control')==='Confirmed projection artifact'||!eligible?'none':rose&&silver?
 (line('dx-rule-sequence')==='Observed in sequence'?'loop':'defer'):rose?'rose':silver?'silver':'none';
 assert.equal(c.ruling,expected,'the manual and printed evidence agree with the grader');
 seen.add(expected);
 assert.equal(D.rulingCheck(c,{}).missing.length,4);
 const memo={dxRuling:expected,dxSupport:'F-3 and F-4 are the decisive records.',dxDifferential:'The projection explanation was checked.',dxNext:'Record the conclusion internally.'};
 assert.deepEqual(D.rulingCheck(c,memo),{missing:[],wrong:false});
 assert.equal(D.rulingCheck(c,{...memo,dxRuling:wrong()}).wrong,true);
 assert.deepEqual(D.rulingCheck(c,{...memo,dxSupport:'  '}).missing,['dxSupport']);
 assert(B.checkWorksheet(c,{...B.values(c),sourceNote:'Check the referenced verification worksheet.'}).ok);
 const entry={pins:Object.fromEntries(Object.entries(c.answers).map(([k,a])=>[k,{type:a.kind}])),memo:{outcome:Object.keys(c.answers).length?'corrections':'release'}};
 const revision=R.schedule(G,g,c,entry);
 if(revision){
  const next=R.createCase(G,revision.n,g);
  assert.equal(next.ruling,c.ruling);assert.equal(next.profile,c.profile);
  assert.deepEqual(next.pages.filter(p=>p.id.startsWith('dx-')),c.pages.filter(p=>p.id.startsWith('dx-')));
  revisions++;
 }
}
assert.equal(seen.size,5);assert(revisions>100);
console.log('262 playable diagnostic cases, all five outcomes, and '+revisions+' stable revisions.');
