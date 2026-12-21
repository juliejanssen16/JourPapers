const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const src=fs.existsSync(path.resolve(__dirname,'../dist/prime-logic.js'))?'../dist/':'../';
const G=require(src+'prime-logic'), B=require(src+'bureau-reference'), R=require(src+'jp-revisions'), S=require(src+'jp-shifts');
const cases=G.defaults(), dayMS=86400000;
cases.shiftProfile='circulars';
const next=S.queue(cases);
assert.equal(cases.caseProfiles[next],'circulars');
assert.equal(S.describe(R.createCase(G,next,cases)),'Office Circulars');
assert.equal(R.createCase(G,1,cases).profile,undefined,'never change queued legacy dossiers');
cases.shiftProfile='linked';
assert.equal(R.createCase(G,next,cases).profile,'circulars','arrival profile is persistent');
const accepted=c=>({pins:Object.fromEntries(Object.entries(c.answers).map(([k,a])=>[k,{type:a.kind}])),
 memo:{outcome:Object.keys(c.answers).length?'corrections':'release',findings:'Read the signed circular.',advice:'Use the effective day.',follow:'Retain the original receipt.'}});
const value=(p,k)=>p.lines.find(l=>l.key===k)?.value;
const toDate=s=>Date.parse(s+' UTC');
const printed=ts=>new Intl.DateTimeFormat('en-GB',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'}).format(ts);
const rules=new Map();
let oldCount=0,newCount=0,carryCount=0,cutoverCase=null;
for(let n=1;n<=220;n++){
 const c=G.makeCase(n,{profile:'circulars'});
 assert.equal(c.pages.length,19);
 assert.equal(c.refs.length,7);
 assert.equal(new Set([...c.pages,...c.refs].map(p=>p.id)).size,26);
 assert.deepEqual(G.makeCase(n,{profile:'circulars'}),c);
 const sheet=c.pages.find(p=>p.id===c.circulars.sheetId),r=c.refs.slice(-4);
 assert.equal(sheet.id,'circular-addendum');
 assert.equal(sheet.lines.length,6);
 assert(r.every(p=>p.folder==='Circulars Register'&&!c.packet.some(q=>q.src===p.id)));
 const [index,old,replacement,proposal]=r;
 for(const [doc,tag] of [[old,'c-old-'],[replacement,'c-new-']]){
  const code=value(doc,tag+'code'),signature=JSON.stringify(doc.lines);
  if(rules.has(code))assert.equal(rules.get(code),signature,'a signed circular must be identical across files it governs');
  rules.set(code,signature);
 }
 assert.equal(value(proposal,'c-draft-status'),'Unsigned · no authority');
 const intake=toDate(value(index,'c-index-intake')), cutoff=toDate(value(replacement,'c-new-effective'));
 const carry=value(index,'c-index-class')==='Protected carry-over';
 const useNew=intake>=cutoff&&!carry, active=useNew?replacement:old, prefix=useNew?'c-new-':'c-old-';
 if(useNew)newCount++;else oldCount++;
 if(carry&&intake>=cutoff)carryCount++;
 if(!carry&&intake===cutoff)cutoverCase=c;
 const comparison=B.pairs(c).filter(p=>p[1]==='circulars'), b=B.values(c);
 assert.equal(B.pairs(c).length,44);
 assert.equal(comparison.length,6);
 assert.equal(B.fieldsFor(c).length,17);
 assert.equal(b.circularIssue,value(active,prefix+'code'));
 assert.equal(b.circularEffective,value(active,prefix+'effective'));
 assert.equal(b.circularReviewBy,printed(intake+Number(value(active,prefix+'days'))*dayMS));
 assert(B.checkWorksheet(c,{...b,sourceNote:'Index date and signed instructions.'}).ok);
 assert.deepEqual(B.checkWorksheet(c,{...b,sourceNote:'Index date and signed instructions.',circularIssue:value(proposal,'c-draft-code')}).wrong,['circularIssue']);
 for(const [k,, ,found,want,pass] of comparison){
  assert.equal(pass,!Object.hasOwn(c.answers,k));
  if(!pass){assert.equal(found,c.answers[k].found);assert.equal(want,c.answers[k].correct);}
 }
 assert.equal(comparison.filter(p=>!p[5]).length,3);
 assert(G.audit(c,accepted(c)).ok);
 if(n<15){
  const game={...G.defaults(),next:n+1,caseProfiles:{[n]:'circulars'}};
  const rev2=R.schedule(G,game,c,accepted(c));
  assert.equal(rev2.profile,'circulars');
  const r2=R.createCase(G,rev2.n,JSON.parse(JSON.stringify(game)));
  assert.deepEqual(r2.refs,c.refs);assert.deepEqual(B.values(r2),B.values(c));
  const rev3=R.schedule(G,game,r2,accepted(r2));
  const r3=R.createCase(G,rev3.n,JSON.parse(JSON.stringify(game)));
  assert.equal(r3.profile,'circulars');
  assert.deepEqual(r3.refs,c.refs);
  assert(B.pairs(r3).every(pair=>pair[5]));
 }
}
assert(oldCount>20&&newCount>20&&carryCount>4);
if(!cutoverCase)cutoverCase=G.makeCase(1,{profile:'circulars'});
const [index,old,replacement]=cutoverCase.refs.slice(-4);
const change=(key,value)=>{index.lines.find(line=>line.key===key).value=value};
const effective=value(replacement,'c-new-effective');
change('c-index-class','New intake');
change('c-index-intake',effective);
assert.equal(B.values(cutoverCase).circularIssue,value(replacement,'c-new-code'),'the replacement controls on the effective date itself');
change('c-index-intake',printed(toDate(effective)-dayMS));
assert.equal(B.values(cutoverCase).circularIssue,value(old,'c-old-code'),'one day too early stays on continuing issue');
change('c-index-class','Protected carry-over');
change('c-index-intake',printed(toDate(effective)+dayMS));
assert.equal(B.values(cutoverCase).circularIssue,value(old,'c-old-code'),'protected class keeps continuing issue after cutover');
console.log('Office Circulars: 220 cases, stable signed editions, inclusive cutover, carry-over exception, calendar arithmetic, and resubmissions passed.');
