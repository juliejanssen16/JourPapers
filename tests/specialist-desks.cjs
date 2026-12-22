const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const dir=fs.existsSync(path.resolve(__dirname,'../dist/index.html'))?'../dist':'..';
const M=require(dir+'/jp-specialist-desks.js');
const game={cases:{1:{memo:'Do not overwrite'}},history:[{n:2}]};
const checks=(fields,d)=>{ for(const f of fields)d.values[f.key]=f.answer; };
function goodNotes(notes,d){for(const f of notes)d.notes[f.key]=f.sample;}
for(let n=0;n<120;n++){
 for(const kind of M.order){
  const c=M.getCase(kind,n),s=M.state(game,kind),d=s.draft;
  assert.equal(s.next,n);
  assert.match(c.id,/(REC|SCH|REV)-\d{4}/);
  assert.ok(M.file(game,kind).errors.length,'an empty draft cannot be filed');
  if(kind==='schedule'){
   const solutions=M.scheduleSolutions(c.p.allowed);
   assert.ok(solutions.length);
   for(const p of solutions)assert(p.includes(c.p.cancel),'cancellation always belongs to a booked client');
   c.clients.forEach((v,i)=>{d.values['slot'+i]=String(solutions[0][i]);});
   const pair=c.clients.flatMap((v,i)=>c.clients.slice(i+1).flatMap((b,j)=>v.allowed.filter(x=>b.allowed.includes(x)).map(x=>[i,j+i+1,x])))[0];
   d.values['slot'+pair[0]]=d.values['slot'+pair[1]]=String(pair[2]);
   assert.ok(M.checkPlan(c,d.values).errors.length,'two queued requests compete for a room block');
   solutions.at(-1).forEach((slot,i)=>{d.values['slot'+i]=String(slot);});
   d.notes.planReason='This assignment keeps each client within the available room blocks.';
   assert.deepEqual(M.book(c,d),[]);
   const first=d.plan.slice();
   assert.ok(M.book(c,d).length,'cannot alter original week after committing');
   assert.ok(M.file(game,kind).errors.length,'amendment required');
   d.values.newSlot=String(c.p.cancel);
   d.values.originalStatus='cancelled';d.values.pending='standby';
   d.notes.notice='Offer the standby appointment, requesting confirmation by the office.';
   d.notes.contact='Original client acknowledged cancellation; the new client is pending.';
   const result=M.file(game,kind);
   assert.deepEqual(result.errors,[]);
   assert.deepEqual(result.item.draft.plan,first);
   assert.equal(result.item.draft.values.newSlot,String(c.p.cancel));
  } else {
   checks(c.fields,d);goodNotes(c.notes,d);
   if(kind==='reconcile'){
    assert.equal(c.docs.find(p=>p.title==='Signed replacement').id,d.values.authority);
    assert.notEqual(d.values.original,d.values.adjusted);
    d.values.retention='overwrite';assert.ok(M.file(game,kind).errors.length,'archived originals are protected');
    d.values.retention='keep';
   }else{
    assert.ok(M.file(game,kind).errors.some(x=>x.includes('initials')));
    for(let i=0;i<c.claims.length;i++){
     if(c.claims[i][1]==='source'){
      const key='citation'+i;
      delete d.values[key];assert.ok(M.file(game,kind,true).errors.some(x=>x.includes('supporting record')));
      d.values[key]='';
     }
    }
   }
   const result=M.file(game,kind,kind==='review');
   assert.deepEqual(result.errors,[]);
   assert.equal(result.item.signed,kind==='review');
   assert.equal('ink' in result.item,false);
   d.notes.summary='not archived';
   assert.notEqual(result.item.draft.notes.summary,'not archived');
  }
  assert.equal(M.state(game,kind).next,n+1);
 }
}
assert.deepEqual(game.cases,{1:{memo:'Do not overwrite'}});
assert.deepEqual(game.history,[{n:2}]);
const reloaded=JSON.parse(JSON.stringify(game));
for(const k of M.order)assert.equal(M.state(reloaded,k).ledger.length,120);
const html=fs.readFileSync(path.resolve(__dirname,dir,'index.html'),'utf8');
assert.match(html,/jp-specialist-desks\.js[^>]+><\/script><script defer src="prime\.js/);
assert.match(html,/id="jp-open-specialists"/);
assert.match(html,/id="guide-new-desks"/);
const app=fs.readFileSync(path.resolve(__dirname,dir,'prime.js'),'utf8');
assert.match(app,/JPSpecialistDesks\.mount\(\{document,getGame:\(\)=>game,save\}\)/);
console.log('360 specialist filings: correct routing, schedule conflicts and retained originals, signed reviews, independent saved ledgers.');
