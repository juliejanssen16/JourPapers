const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=fs.existsSync(path.resolve(__dirname,'../dist/index.html'))?'../dist':'..';
const G=require(root+'/prime-logic'), B=require(root+'/bureau-reference'), P=require(root+'/jp-psychology'), DX=require(root+'/jp-diagnostic'), H=require(root+'/jp-desk-brief');
DX.install(G,B);
assert.deepEqual(Object.keys(H.issues).filter(x=>x!=='other').sort(),Object.keys(G.issueTypes).sort());
assert.deepEqual(Object.keys(H.disposition),['release','corrections']);
assert.deepEqual(Object.keys(H.severities),['routine','important','blocking']);
let verified=0;
for(const profile of G.profiles)for(let n=1;n<40;n++){
 const c=P.apply(G.makeCase(n,{profile}),{psychFrom:1}),d=G.initial(c);
 for(const [k] of B.fieldsFor(c)){
  const links=H.worksheetSources(c,k);
  if(k!=='sourceNote')assert.ok(links.length,profile+' '+k);
  for(const p of links){assert.ok([...c.pages,...c.refs].some(x=>x.id===p.id&&x.name===p.name));assert.deepEqual(Object.keys(p).sort(),['id','name']);}
  verified++;
 }
 for(const [k,a] of Object.entries(c.answers)){
  assert.ok(H.issues[a.kind]);assert.ok(H.markSources(c,k).length,profile+' '+k);
 }
 if(c.ruling)assert.equal(H.worksheetSources(c,'dxRuling').length,5);
 for(let i=0;i<5;i++){d.step=i;assert.match(H.brief(c,d),new RegExp('Step '+(i+1)+' of 5'));}
}
const caseStub={id:'<X>',nm:'A & B',context:'<script>unsafe</script>',pages:[]};
assert.doesNotMatch(H.brief(caseStub,{step:0,packet:[]}),/<script>/);
const html=fs.readFileSync(path.resolve(__dirname,root,'index.html'),'utf8');
assert.ok(html.indexOf('jp-desk-brief.js')<html.indexOf('prime.js'));
assert.match(html,/jp-desk-brief\.css\?v=1/);
const script=fs.readFileSync(path.resolve(__dirname,root,'prime.js'),'utf8');
assert.match(script,/sourceReturn=\{n:c.n,key\}/);
assert.match(script,/JPDeskBrief/);
assert.match(script,/unclassified queries in the error log/);
assert.match(script,/data-jp-brief-return/);
console.log(verified+' worksheet source mappings checked; mark sources, existing labels, escaped brief, all five stage instructions intact.');
