'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const base=fs.existsSync(__dirname+'/../dist/prime-logic.js')?'../dist':'..';
const G=require(base+'/prime-logic.js');
const B=require(base+'/bureau-reference.js');
const R=require(base+'/jp-revisions.js');
const profileSizes={quiet:[14,26],standard:[16,32],deep:[18,38]};
const sorted=a=>[...a].sort();
const keyset=c=>sorted(Object.keys(c.answers));
const detected=c=>sorted(B.pairs(c).filter(r=>!r[5]).map(r=>r[0]));
const verified=c=>({...B.values(c),sourceNote:'Filed with relevant supporting ledger'});
const perfect=c=>({pins:Object.fromEntries(Object.entries(c.answers).map(([k,a])=>[k,{type:a.kind}])),
 memo:{outcome:Object.keys(c.answers).length?'corrections':'release',findings:'Read the records',advice:'Follow the ledger',follow:'File the submission'}});
const makeup=new Set(),byDepartment=new Map(),foundKeys=new Set(),types=new Set();
for(const profile of G.profiles.filter(p=>!['linked','circulars'].includes(p))){
 for(let n=1;n<=120;n++){
  const c=G.makeCase(n,{profile}), d=G.initial(c), level=c.complexity;
  assert.equal(c.profile,profile);
  assert.deepEqual(G.makeCase(n,{profile}),c);
  if(profile==='surprise'){
   makeup.add(level);
   if(!byDepartment.has(c.cat.key))byDepartment.set(c.cat.key,new Set());
   byDepartment.get(c.cat.key).add(level);
  }else assert.equal(level,profile);
  const [papers,checks]=profileSizes[level], D=Object.keys(c.answers).length;
  assert.equal(c.pages.length,papers);assert.equal(c.refs.length,3);assert.equal(B.pairs(c).length,checks);
  assert.equal(B.fieldsFor(c).length,14);
  assert.equal(c.pages.find(p=>p.id==='send').type,'Outgoing cover · '+papers);
  assert.match(c.pages.find(p=>p.id==='safe').p[2],new RegExp('all '+papers+' numbered source pages'));
  const all=[...c.pages,...c.refs].flatMap(p=>p.lines).map(l=>l.key);
  assert.equal(new Set(all).size,all.length);
  const primary=c.pages.flatMap(p=>p.lines), grades=B.pairs(c);
  for(const [key,group,title,submitted,expected,pass,ref] of grades){
   assert(primary.some(l=>l.key===key),key);
   assert(B.groupsFor(c).some(g=>g[0]===group));
   assert(title&&submitted&&expected&&ref&&typeof pass==='boolean');
  }
  assert.equal(new Set(c.packet.map(p=>p.id)).size,c.packet.length);
  assert.equal(c.packet.filter(p=>p.kind==='source').length,papers);
  assert(c.packet.filter(p=>p.kind==='duplicate').every(p=>c.pages.some(source=>source.id===p.src)));
  assert.deepEqual(detected(c),keyset(c),'Independent compare result must match supervisor answers');
  assert(G.audit(c,perfect(c)).ok);
  for(const [key,a] of Object.entries(c.answers)){
   assert.equal(primary.find(l=>l.key===key).value,a.found);
   assert(a.reason&&a.want&&a.want!==a.found);
   foundKeys.add(key);
   types.add(a.kind);
  }
  assert(B.checkWorksheet(c,verified(c)).ok);
  assert.deepEqual(B.checkWorksheet(c,{...verified(c),approvedSlot:'incorrect'}).wrong,['approvedSlot']);
  assert.deepEqual(B.checkWorksheet(c,{...verified(c),feeSubtotal:''}).missing,['feeSubtotal']);
  assert(B.checkWorksheet(c,{...verified(c),feeSubtotal:verified(c).feeSubtotal.replace('.',',')}).ok);
  const status=G.clean(c,d);
  if(level==='quiet'){assert(D>=0&&D<=3);assert(D>0||n%7===0);assert(status.junk<=1&&status.rotated<=1);}
  if(level==='standard'){assert(D>=4&&D<=8);assert.equal(status.junk,2);assert(status.rotated>=1&&status.rotated<=2);}
  if(level==='deep'){assert(D>=9&&D<=13);assert.equal(status.junk,3);assert(status.rotated>=3&&status.rotated<=4);}
  d.packet=c.pages.map(p=>({id:p.id,src:p.id,kind:'source',angle:0}));
  assert.deepEqual(G.clean(c,d),{junk:0,rotated:0,order:true});
  if(D){
   const game={...G.defaults(),next:n+1,caseProfiles:{[n]:profile}};
   assert.deepEqual(R.createCase(G,n,game),c);
   const rev=R.schedule(G,game,c,perfect(c));
   assert.equal(rev.profile,profile);
   assert.equal(rev.fixed.length+rev.remaining.length,D);
   const stored=JSON.parse(JSON.stringify(game));
   // Revisions remember the profile even if the current choice is changed.
   delete stored.caseProfiles;
   stored.shiftProfile=profile==='deep'?'quiet':'deep';
   const returned=R.createCase(G,rev.n,stored);
   assert.equal(returned.id,c.id+'-R2');
   assert.equal(returned.profile,profile);assert.equal(returned.complexity,level);
   assert.deepEqual(returned.refs,c.refs);assert.equal(returned.pages.length,papers);
   assert.deepEqual(detected(returned),keyset(returned));
   assert.deepEqual(detected(returned),sorted(rev.remaining));
   assert(G.audit(returned,perfect(returned)).ok);
   assert(B.checkWorksheet(returned,verified(returned)).ok);
   if(rev.remaining.length){
    const third=R.schedule(G,stored,returned,perfect(returned));
    const final=R.createCase(G,third.n,stored);
    assert.deepEqual(detected(final),[]);
    assert.deepEqual(final.answers,{});
    assert.equal(final.profile,profile);
    assert.equal(final.pages.length,papers);
   }
  }
 }
}
assert.deepEqual(sorted(makeup),['deep','quiet','standard']);
for(const modes of byDepartment.values())assert.deepEqual(sorted(modes),sorted(makeup));
assert.equal(foundKeys.size,38,'Every target actually appears as a discrepancy across generated cases');
for(const kind of ['time','custody','policy','stock'])assert(types.has(kind));
const legacy=G.makeCase(1);
assert.deepEqual(G.makeCase(1,{profile:'invalid'}),legacy);
assert.deepEqual(R.createCase(G,1,{shiftProfile:'deep'}),legacy);
assert.equal(legacy.pages.length,8);assert.equal(B.fieldsFor(legacy).length,10);assert.equal(B.groupsFor(legacy).length,4);
console.log('360 expanded folders: 14–18 pages, 26–38 cross-checks, independent audit, filing counts, and deterministic returns passed.');
