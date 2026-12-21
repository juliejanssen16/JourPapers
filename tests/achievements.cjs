const assert=require('node:assert/strict'),fs=require('node:fs');
const src=fs.existsSync(__dirname+'/../dist/index.html')?'../dist':'..';
const A=require(src+'/jp-achievements.js'),G=require(src+'/prime-logic.js'),Core=require(src+'/jp-account-core.js');
const record=(n,memo={},extra={})=>({n,id:'JPX-'+n,category:'parks',receipt:'PB-R'+n,memo:{outcome:'release',...memo},pins:{},...extra});
const fresh=G.defaults();
assert.equal(A.catalog.length,30);
assert.equal(new Set(A.catalog.map(x=>x.id)).size,30);
assert.deepEqual(A.sync(fresh,1),[]);
assert.equal(A.snapshot(fresh).rows.filter(r=>r.earned).length,0);
fresh.history.push(record(1));
assert.deepEqual(A.sync(fresh,2).map(x=>x.id),['first-file','clean-first']);
assert.equal(fresh.achievementBook.earned['first-file'],2);
assert.deepEqual(A.sync(fresh,3),[]);
const imported=G.defaults();
imported.history=[
 record(1,{outcome:'corrections',linked:'notes'},{pins:{x:{},y:{}}}),
 record(2,{policy:'office rule'},{id:'JPX-2-R2',category:'post',debriefReview:{missed:['x']}}),
 record(3,{dxRuling:'defer',policy:'paperwork'},{category:'library',diagnostic:true}),
 record(3,{dxRuling:'defer'},{category:'library',diagnostic:true}),
 record(4,{},{category:'market'}),
 record(5,{policy:'old diagnostic memo'},{category:'post',diagnostic:true}),
 {n:6,category:'parks',receipt:'draft'}
];
imported.physicalFiling={filed:[1,1,2,3,4,99]};
imported.archiveRequests={ledger:[{seq:5},{seq:5},{seq:0}]};
imported.closingLogbook={2:{completedAt:1},3:{completedAt:null},99:{completedAt:2}};
imported.redactionDesk={history:[{n:2}]};
imported.shopPurchases={'ink:rose':12,'other:a':'10'};
const counts=A.metrics(imported);
assert.equal(counts.sent,5);assert.equal(counts.marks,2);assert.equal(counts.departments,4);
assert.equal(counts.clean,4);assert.equal(counts.recovered,1);assert.equal(counts.revisions,1);
assert.equal(counts.linked,1);assert.equal(counts.circulars,1);assert.equal(counts.opinions,1);
assert.equal(counts.deferrals,1);assert.equal(counts.specialties,3);
assert.equal(counts.filed,4);assert.equal(counts.drawers,4);assert.equal(counts.logs,1);
assert.equal(counts.supplies,1);assert.equal(counts.retrieval,1);assert.equal(counts.redaction,1);
assert.deepEqual(A.sync(imported,5),[],'backfill existing saves without a popup storm');
assert.equal(imported.achievementBook.earned['first-file'],0);
assert.equal(imported.achievementBook.earned['room-for-doubt'],0);
assert.match(A.render(imported,'earned'),/From existing progress/);
assert.doesNotMatch(A.render(imported,'earned'),/Rose Ink Reader/);
assert.match(A.render(imported,'audit'),/2 \/ 25/);
const isolated=G.defaults();A.sync(isolated,1);
A.resetCompleted(isolated);
assert.deepEqual(A.sync(isolated,4).map(x=>x.id),['reset']);
assert.equal(A.metrics(imported).resets,0);
for(let i=0;i<4;i++)A.resetCompleted(isolated);
A.mute(isolated,true);
assert.deepEqual(A.sync(isolated,7),[]);
assert.equal(isolated.achievementBook.earned['reset-five'],7);
assert.equal(Core.readySnapshot(isolated,[]).game.achievementBook.resets,5);
const restored=Core.bundle(Core.readySnapshot(isolated,[])).game;
assert.equal(A.state(restored).muted,true);
assert.equal(A.state(restored).earned['reset-five'],7);
imported.history=[];A.sync(imported,8);
assert.equal(A.state(imported).earned['first-file'],0,'earned stamps stay earned');
const html=fs.readFileSync(__dirname+'/'+src+'/index.html','utf8');
assert.match(html,/id="navAchievements"[^>]*aria-controls="achievementsView"/);
assert.match(html,/id="jp-ach-toast" role="status"/);
assert.match(html,/id="guide-achievements"/);
assert(html.indexOf('jp-achievements.js')<html.indexOf('prime.js?v=glide'));
console.log('30 unique stamps, accurate backfill, distinct receipts, specialist grading, settings, and cloud round-trip passed.');
