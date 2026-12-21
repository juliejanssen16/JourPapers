const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const src=fs.existsSync(path.resolve(__dirname,'../dist/index.html'))?'../dist':'..';
const G=require(src+'/prime-logic.js'),B=require(src+'/bureau-reference.js'),R=require(src+'/jp-revisions.js'),P=require(src+'/jp-psychology.js'),Names=require(src+'/jp-case-names.js');
const data={queue:[3],next:9,caseProfiles:{3:'linked'}};
P.start(data);
assert.equal(data.psychFrom,9);
const legacy=R.createCase(G,3,data);
assert.equal(P.apply(legacy,data),legacy);
const fresh=P.start({queue:[3],next:4,caseProfiles:{3:'linked'}},true);
assert.equal(fresh.psychFrom,1);
assert.deepEqual(P.categories.map(x=>x.key),G.categories.map(x=>x.key));
let checked=0;
for(const profile of G.profiles){
 for(let n=1;n<=60;n++){
  const g=Names.start(P.start({caseProfiles:{[n]:profile},queue:[n],next:n+1},true),true);
  let title='',client='',dept='';
  while(g.queue.length){
   const num=g.queue.shift(), original=Names.apply(R.createCase(G,num,g),g), c=P.apply(original,g);
   assert(c.psychology);
   assert.equal(original.cat.key,c.cat.key);
   assert.notEqual(original.cat.name,c.cat.name);
   assert.equal(c.pages.length,original.pages.length);
   assert.deepEqual(c.packet,original.packet);
   assert.equal(c.route.subject,original.route.subject);
   assert.notEqual(c.route.team,original.route.team);
   assert.equal(c.nm,original.nm);
   if(title){assert.equal(title,c.event);assert.equal(client,c.nm);assert.equal(dept,c.cat.name);}
   else{title=c.event;client=c.nm;dept=c.cat.name;}
   assert.deepEqual(Object.keys(c.answers).sort(),P.pairs(c,B.pairs(c)).filter(p=>!p[5]).map(p=>p[0]).sort());
   assert.equal(B.checkWorksheet(c,{...B.values(c),sourceNote:'Checked the official clinic register.'}).ok,true);
   assert.equal(P.worksheet(c,B.fieldsFor(c)).length,B.fieldsFor(c).length);
   assert.deepEqual(G.routeCheck(c,{route:c.route}),[]);
   assert.match(c.pages[0].name,/Psychology/);
   assert.match(c.refs[0].name,/Clinic intake/);
   assert.doesNotMatch(JSON.stringify([...c.pages,...c.refs]),/Market Hall|Garden Registry|Parcel Control|seed trays|stall application|Clinical Clinical/);
   if(c.linked)assert.equal(c.refs.find(p=>p.id==='linked-venue').folder,'Appointment Schedule folder');
   if(c.circulars)assert.equal(c.refs.find(p=>p.id==='circular-index').folder,'Clinical Circulars Register');
   const pins=Object.fromEntries(Object.entries(c.answers).map(([k,a])=>[k,{type:a.kind}]));
   const d={pins,memo:{outcome:Object.keys(c.answers).length?'corrections':'release'}};
   assert.equal(G.audit(c,d).ok,true);
   R.schedule(G,g,c,d);
   checked++;
  }
 }
}
assert(checked>=700);
console.log(checked+' psychology dossiers and resubmissions preserve grading, worksheet, routing and packet structure.');
