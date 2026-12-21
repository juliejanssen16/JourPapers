const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const src=fs.existsSync(path.resolve(__dirname,'../dist/index.html'))?'../dist':'..';
const G=require(src+'/prime-logic.js'),B=require(src+'/bureau-reference.js'),R=require(src+'/jp-revisions.js');
const P=require(src+'/jp-psychology.js'),Names=require(src+'/jp-case-names.js');
const D=require(src+'/jp-diagnostic.js');
const ordinaryCases=G.profiles.flatMap(profile=>Array.from({length:10},(_,i)=>G.makeCase(i+1,{profile})));
const ordinaryData=ordinaryCases.map(c=>[c,B.pairs(c),B.fieldsFor(c),B.groupsFor(c),B.values(c)]);
D.install(G,B);
D.install(G,B);
assert.equal(G.profiles.filter(p=>p==='diagnostic').length,1);
for(const [c,comparison,fields,groups,values] of ordinaryData){
 const again=G.makeCase(c.n,{profile:c.profile});
 assert.deepEqual(again,c);
 assert.deepEqual(B.pairs(again),comparison);
 assert.deepEqual(B.fieldsFor(again),fields);
 assert.deepEqual(B.groupsFor(again),groups);
 assert.deepEqual(B.values(again),values);
}
let checked=0,cleanFolders=0,revisedFolders=0;
const activatedIssues=new Set();
for(const n of [...Array.from({length:180},(_,i)=>i+1),4294967408,24000000001]){
 const g=Names.start(P.start({caseProfiles:{[n]:D.profile},queue:[n],next:n+1},true),true);
 let previous,first;
 while(g.queue.length){
  const num=g.queue.shift(), candidate=Names.apply(R.createCase(G,num,g),g), c=P.apply(candidate,g);
  assert.deepEqual(c,Names.apply(R.createCase(G,num,g),g),'regeneration is stable');
  assert.equal(c,candidate,'psychology overlay leaves the dedicated content intact');
  assert(c.diagnostic&&c.psychology);
  assert.equal(c.cat.key,'post');
  assert.equal(c.pages.length,20);
  assert.equal(c.refs.length,6);
  assert.equal(c.complexity,'deep');
  assert.match(c.pages[0].intro,/fictional diagnostic|invented|this is submission/i);
  assert.match(c.pages.find(p=>p.id==='safe').intro,/Do not diagnose/i);
  const target=c.pages.map(p=>({id:p.id,src:p.id,kind:'source',angle:0}));
  const messy=G.clean(c,G.initial(c));
  assert(messy.junk>0&&messy.rotated>0&&!messy.order);
  assert.deepEqual(G.clean(c,{packet:target}),{junk:0,rotated:0,order:true});
  const docs=[...c.pages,...c.refs];
  const keys=docs.flatMap(p=>p.lines).map(l=>l.key);
  assert.equal(new Set(keys).size,keys.length,'every field identifies exactly one document line');
  const fails=B.pairs(c).filter(p=>!p[5]);
  assert(B.pairs(c).length>=24);
  assert(B.groupsFor(c).length>=7);
  assert.deepEqual(Object.keys(c.answers).sort(),fails.map(p=>p[0]).sort());
  fails.forEach(([key,, ,value,expected])=>{
   const a=c.answers[key];
   activatedIssues.add(key);
   assert.equal(value,a.found);
   assert.equal(expected,a.want);
   assert(a.reason.length>15);
   assert(G.issueTypes[a.kind]);
  });
  const worksheet={...B.values(c),sourceNote:'Compared the registered referral to the submitted referral and cited the signed intake register.'};
  assert.equal(B.fieldsFor(c).length,15);
  assert.equal(B.checkWorksheet(c,worksheet).ok,true);
  assert.deepEqual(B.checkWorksheet(c,{...worksheet,dxClient:'',dxTotal:'wrong'}),{ok:false,missing:['dxClient'],wrong:['dxTotal']});
  assert.deepEqual(G.routeCheck(c,{route:c.route}),[]);
  const pins=Object.fromEntries(Object.entries(c.answers).map(([k,a])=>[k,{type:a.kind}]));
  const d={pins,memo:{outcome:Object.keys(c.answers).length?'corrections':'release',findings:'Document identifiers verified.',advice:'Revise the listed fields.',follow:'Retain the signed desk copies.'}};
  assert(G.audit(c,d).ok);
  assert.deepEqual(G.reportCheck(d),[]);
  if(previous){
   assert(c.revision);
   assert.equal(c.revision.rootId,first.id);
   assert.equal(c.nm,first.nm);
   assert.equal(c.event,first.event);
   assert.deepEqual(c.refs,first.refs);
   assert.equal(c.route.subject,c.id+' / RI');
   assert(Object.keys(c.answers).length<Object.keys(previous.answers).length);
   revisedFolders++;
  }else{
   first=c;
   if(!Object.keys(c.answers).length)cleanFolders++;
  }
  R.schedule(G,g,c,d);
  previous=c;
  checked++;
 }
}
assert(cleanFolders>=10);
assert(revisedFolders>=300);
assert(activatedIssues.size>=24);
console.log(checked+' dedicated diagnostic dossiers/resubmissions checked; '+activatedIssues.size+' distinct discrepancies; legacy cases unchanged.');

