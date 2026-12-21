const assert=require('node:assert/strict');
const G=require('../prime-logic.js');
const types=new Set(),roles=new Set();
for(let n=1;n<=1500;n++){
 const c=G.makeCase(n), d=G.initial(c);
 assert.deepEqual(G.makeCase(n),c);
 assert.equal(c.pages.length,8);
 assert.equal(c.refs.length,1);
 const keys=c.pages.flatMap(p=>p.lines.map(l=>l.key));
 assert.equal(new Set(keys).size,keys.length);
 for(const [key,a] of Object.entries(c.answers)){
  assert(keys.includes(key));assert.notEqual(a.want,a.found);types.add(a.kind);
  assert.equal(c.pages.flatMap(p=>p.lines).find(l=>l.key===key).value,a.found);
 }
 roles.add(c.cat.key);
 assert.deepEqual(G.clean(c,d),{junk:2,rotated:1,order:false});
 d.packet=c.pages.map(p=>({id:p.id,kind:'source',angle:0}));
 assert.deepEqual(G.clean(c,d),{junk:0,rotated:0,order:true});
 assert.equal(G.routeCheck(c,d).length,8);
 d.route=Object.fromEntries(Object.entries(c.route).map(([k,v])=>[k,' '+v.toLowerCase()+' ']));
 assert.deepEqual(G.routeCheck(c,d),[]);
 const expected=Object.keys(c.answers).length?'corrections':'release';
 assert(!G.audit(c,d).ok);
 assert.equal(G.reportCheck(d).length,4);
 d.memo={outcome:expected,findings:'My findings',advice:'My advice',follow:'My follow-up'};
 assert.deepEqual(G.reportCheck(d),[]);
 d.pins=Object.fromEntries(Object.entries(c.answers).map(([k,a])=>[k,{type:a.kind}]));
 assert(G.audit(c,d).ok);
 d.pins.nonexistent={type:'other'};assert(!G.audit(c,d).ok);
}
assert.equal(types.size,8);assert.equal(roles.size,4);
console.log('1,500 deterministic dossiers passed across all departments and all eight error categories.');
