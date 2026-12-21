const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const src=fs.existsSync(path.resolve(__dirname,'../dist/index.html'))?'../dist':'..';
const read=f=>fs.readFileSync(path.resolve(__dirname,src,f),'utf8');
const Shift=require(src+'/jp-shifts.js');
const game={next:8,queue:[7],shiftProfile:'diagnostic'};
Shift.fresh(game);
assert.equal(game.caseProfiles[7],'surprise');
const auto=Shift.queue(game);
assert.equal(game.caseProfiles[auto],'surprise');
assert.equal(Shift.current(game),'diagnostic','automatic intake does not change player preference');
const manual=Shift.queue(game,{confirmDiagnostic:true});
assert.equal(game.caseProfiles[manual],'diagnostic-study-mixed');
assert.equal(Shift.assign(game,manual),'diagnostic-study-mixed');
const later=Shift.queue(game);
assert.equal(game.caseProfiles[later],'surprise','approval does not carry forward');
const app=read('prime.js'), html=read('index.html');
assert.match(app,/if\(Shift\.current\(game\)==='diagnostic'\)\{openDiagnosticIntake\(\);return\}/);
assert.match(app,/diagnosticRequest!==game/);
assert.match(app,/#jp-diagnostic-ack'\)\?\.checked\)return;/);
assert.match(app,/id="confirmDiagnosticIntake" disabled/);
assert.match(html,/jp-diagnostic\.js\?v=reports-1/);
for(const file of ['index.html','classic.html']){
 const content=read(file);
 assert.match(content,/not a screening tool, psychological assessment, diagnosis, medical or legal advice/);
 assert.match(content,/Instruments|instruments, scoring, and office rules are made up/);
}
console.log('Diagnostic intake: manual consent only; fresh and automatic intake remain ordinary; disclaimer on both routes.');
