const assert=require('node:assert/strict'),fs=require('node:fs');
const src=fs.existsSync(__dirname+'/../dist/index.html')?'../dist':'..';
const W=require(src+'/jp-worked-review.js'),G=require(src+'/prime-logic.js'),B=require(src+'/bureau-reference.js');
const D=require(src+'/jp-diagnostic.js'),Study=require(src+'/jp-psych-study.js'),Close=require(src+'/jp-closeout.js'),JP=require(src+'/logic.js');
const Account=require(src+'/jp-account-core.js');D.install(G,B);
const use=(c)=>({G,B,DX:D,Study,Close,fields:B.fieldsFor(c),pairs:B.pairs(c),labels:k=>k});
for(const profile of ['quiet','deep','linked','circulars','diagnostic','diagnostic-ruling','diagnostic-dsm','diagnostic-study-mixed']){
 for(const n of [1,13,20,78]){
  const c=G.makeCase(n,{profile}),g=G.defaults(),pins=Object.fromEntries(Object.entries(c.answers).map(([k,a])=>[k,{type:a.kind,note:'Fictional note'}]));
  const r={n,id:c.id,receipt:'PB-R00001',route:c.route,category:c.cat.key,scan:{id:'SCAN-00001',pages:c.pages.length+2},memo:{outcome:Object.keys(pins).length?'corrections':'release',findings:'<em>My findings</em>'},verify:{...B.values(c),sourceNote:'My evidence'},pins,sentAt:1000};
  g.history=[r];g.closingLogbook={[n]:{values:{attested:false},completedAt:null}};
  const before=JSON.stringify(r),key='prime:'+n;
  let m=W.prime(c,r,g,use(c));
  assert.equal(m[0].rows.some(x=>x.free&&x.yours===r.memo.findings),true);
  assert(m.find(x=>x.id==='checks').rows.length>=B.pairs(c).length);
  assert.equal(m.find(x=>x.id==='verify').rows.length,B.fieldsFor(c).length);
  assert.equal(m.find(x=>x.id==='routing').rows.length,G.routeFields.length+3);
  assert(!m.some(x=>x.id==='logbook'),'must lodge before seeing model logbook');
  if(c.study)assert.equal(m[0].rows.filter(x=>x.id.startsWith('study-')).length,4);
  const html=W.render(m,g,key,'<b>case</b>');
  assert(html.includes('Your filed work')&&html.includes('One worked answer'));
  assert(html.includes('&lt;em&gt;My findings'));
  assert(!html.includes('<em>My findings</em>'));
  assert.equal(W.total(m,g,key).graded,0);
  assert(W.edit(g,key,'memo-findings','note','<script>mine'));
  assert(W.edit(g,key,'memo-findings','grade','2'));
  assert(!W.edit(g,key,'memo-findings','grade','5'));
  assert(W.edit(g,key,'memo-follow','grade','0'));
  assert.deepEqual([W.total(m,g,key).graded,W.total(m,g,key).points,W.total(m,g,key).max],[2,2,4]);
  assert.equal(W.total(m,g,'prime:999').graded,0);
  assert(!W.render(m,g,key,'test').includes('<script>mine'));
  assert.equal(Account.readySnapshot(g,[]).game.workedReviews[key]['memo-findings'].note,'<script>mine');
  assert.equal(JSON.stringify(r),before,'keyed notes cannot modify the filed receipt');
  g.closingLogbook[n]={values:{...Close.expectedValues(r,c),attested:true,evidence:'My closing evidence'},completedAt:1};
  m=W.prime(c,r,g,use(c));
  const closure=m.find(x=>x.id==='logbook');
  assert.equal(closure.rows.length,Close.fields.length);
  assert.equal(closure.rows.find(x=>x.id==='close-evidence').yours,'My closing evidence');
 }
}
const c=JP.makeCase(0,0,false), grade=JP.grade(c,'approve'), old={key:c.key,issues:grade.expected,stamp:grade.wanted,note:'my classic note'};
const classic=W.classic(c,old,JP);
assert.equal(classic[1].rows.length,6);
assert.equal(classic[0].rows[0].yours,old.note);
assert(W.button('classic:'+c.key).includes('Compare worked answers'));
assert.equal(W.button('prime:bad'),'');
console.log('Worked examples checked across 32 main cases and Original Desk; optional grades, archive versions, escaped notes, and cloud round-trip passed.');
