const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const base=fs.existsSync(path.resolve(__dirname,'../dist/prime-logic.js'))?'../dist/':'../';
const G=require(base+'prime-logic.js'),R=require(base+'jp-revisions.js'),N=require(base+'jp-case-names.js'),S=require(base+'jp-shifts.js');
const legacy=G.defaults(),before=JSON.stringify(G.makeCase(1));
N.start(legacy);
assert.equal(JSON.stringify(N.apply(R.createCase(G,1,legacy),legacy)),before,'active legacy folder must stay byte-for-byte identical');
const game=N.start(S.fresh(G.defaults()),true);
assert.equal(game.newNamesFrom,1);
const old=N.apply(R.createCase(G,1,game),game);
assert.equal(old.nm,N.name(1));
const unique=new Set();
for(let i=1;i<=2000;i++){
 const nm=N.name(i);
 assert.equal(nm,N.name(i));
 assert(/^[A-Za-z '\-]+$/.test(nm),'new applicant names use plain letters and keyboard punctuation');
 assert(/^[A-Za-z '\-]+$/.test(N.name(i,292)),'new intake staff names use the same style');
 unique.add(nm);
}
assert(unique.size>1750);
const oldAccentN=Array.from({length:300},(_,i)=>i+1).find(n=>/[^\x00-\x7F]/.test(N.name(n,0,false)));
const existingNames=N.start({...G.defaults(),newNamesFrom:1,next:oldAccentN+1});
assert.equal(existingNames.plainNamesFrom,oldAccentN+1);
assert.equal(N.apply(R.createCase(G,oldAccentN,existingNames),existingNames).nm,N.name(oldAccentN,0,false));
assert.equal(N.apply(R.createCase(G,oldAccentN+1,existingNames),existingNames).nm,N.name(oldAccentN+1));
assert(new Set(Array.from({length:400},(_,i)=>N.name(4*i+1).split(' ')[0])).size>85,'a department should not reuse only a small selection of first names');
for(const profile of G.profiles){
 const state={...N.start(G.defaults(),true),queue:[1],caseProfiles:{1:profile}};
 const initial=N.apply(R.createCase(G,1,state),state);
 const refName=initial.refs.flatMap(p=>p.lines).find(l=>l.key==='r-name').value;
 const submitted=initial.pages.flatMap(p=>p.lines).find(l=>l.key==='name').value;
 assert.equal(refName,initial.nm);
 assert.equal(submitted,initial.answers.name?.found??initial.nm);
 const pins=Object.fromEntries(Object.entries(initial.answers).map(([k,a])=>[k,{type:a.kind}]));
 const rev=R.schedule(G,state,initial,{memo:{outcome:'corrections'},pins});
 if(rev){
  const next=N.apply(R.createCase(G,rev.n,state),state);
  assert.equal(next.nm,initial.nm);
  assert.equal(next.refs.flatMap(p=>p.lines).find(l=>l.key==='r-name').value,next.nm);
 }
}
console.log('Versioned names remain diverse and stable across documents and revisions.');
