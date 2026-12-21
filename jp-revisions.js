(function(root,factory){
 const api=factory();
 if(typeof module==='object'&&module.exports)module.exports=api;
 else root.JPRevisions=api;
})(globalThis,function(){
'use strict';
const maxRevision=3;
const has=(record,key)=>Object.prototype.hasOwnProperty.call(record??{},key);
const from=(docs,key)=>docs.flatMap(page=>page.lines).find(line=>line.key===key)?.value;

function correctedValue(c,key){
 // Different fields have different verification rules. The "want" shown in the
 // audit is a human explanation for range and maximum rules, not a file value.
 if(key==='eventDate')return from(c.refs,'r-from');
 if(key==='qty')return from(c.pages,'budgetQty');
 return c.answers[key]?.correct??c.answers[key]?.want;
}

const profileOf=(G,game,n)=>G.profiles?.includes(game?.caseProfiles?.[n])?game.caseProfiles[n]:undefined;
const generate=(G,n,profile)=>profile?G.makeCase(n,{profile}):G.makeCase(n);
function createCase(G,n,game){
 const m=has(game?.revisions,n)?game.revisions[n]:null;
 if(!m||m.n!==n||!Number.isSafeInteger(m.rootN)||m.rootN<1||m.rootN>=n||
    m.revision<2||m.revision>maxRevision||!Array.isArray(m.remaining))return generate(G,n,profileOf(G,game,n));
 const profile=G.profiles?.includes(m.profile)?m.profile:profileOf(G,game,m.rootN);
 const root=generate(G,m.rootN,profile), id=root.id+'-R'+m.revision;
 const remaining=new Set(m.remaining);
 const context='A revised packet has returned for '+root.event.toLowerCase()+'. Compare it with the original review before choosing a disposition.';
 const pages=root.pages.map(page=>{
  let intro=page.intro, paragraphs=[...page.p];
  if(page.id==='cover'){
   intro='This is submission '+m.revision+' in the '+root.id+' case file. The applicant, service request, and active register stay the same.';
   paragraphs=[context,'Use the earlier clerk report as your checklist. A resubmission is not proof that every correction was made.',...paragraphs];
  }
  if(page.id==='letters'){
   intro='This transcript follows the earlier clerk review. The previous report remains available in the filing cabinet.';
   paragraphs=['09:25 — Front counter: “We received a replacement packet from '+root.nm+'. Please check it against the earlier finding and advice.”',
    '10:10 — Applicant: “Thanks for your note. I have sent a revised submission for the same request.”',
    ...paragraphs];
  }
  return {...page,intro,p:paragraphs,lines:page.lines.map(line=>{
   if(line.key==='packetID')return {...line,value:id};
   if(line.key==='coverNote')return {...line,value:'Resubmission '+m.revision+' · '+root.id};
   if(line.key==='messageThread')return {...line,value:'MSG-'+(3210+n)+' · '+root.id};
   if(has(root.answers,line.key)&&!remaining.has(line.key))return {...line,value:correctedValue(root,line.key)??line.value};
   return {...line};
  })};
 });
 const legacyPacket=()=>{
 const packet=pages.map((p,i)=>({id:p.id,src:p.id,kind:'source',angle:i===1+n%6?180:0}));
 packet.splice(1,0,{id:'dup',src:pages[2+n%4].id,kind:'duplicate',angle:0});
 packet.splice(5,0,{id:'blank',src:'blank',kind:'blank',angle:0});
 if(n%2===0)[packet[3],packet[4]]=[packet[4],packet[3]];
 else [packet[7],packet[8]]=[packet[8],packet[7]];
 return packet;
 };
 const packet=root.complexity?G.makePacket(pages,n,root.complexity):legacyPacket();
 return {...root,n,id,context,pages,packet,answers:Object.fromEntries(Object.entries(root.answers).filter(([key])=>remaining.has(key))),
  route:{...root.route,subject:id+' / '+root.cat.code},revision:m};
}

function schedule(G,game,c,entry){
 if(entry?.memo?.outcome!=='corrections'||!entry.pins||!G.audit(c,entry).ok)return null;
 const issues=Object.keys(c.answers);
 if(!issues.length||!Array.isArray(game.queue)||!Number.isSafeInteger(game.next)||game.next<=c.n)return null;
 const previous=has(game.revisions,c.n)?game.revisions[c.n]:null;
 const revision=(previous?.revision??1)+1;
 if(revision>maxRevision||Object.values(game.revisions??{}).some(r=>r?.previousN===c.n))return null;
 const rootN=previous?.rootN??c.n;
 const rootId=previous?.rootId??c.id;
 // Old folders retain the original one-issue return. Bigger expanded cases
 // preserve several outstanding corrections on the first return, then clear.
 const carry=c.profile?Math.max(1,Math.floor(issues.length/3)):1;
 const remaining=revision===2&&issues.length>1?issues.slice(-carry):[];
 const fixed=issues.filter(k=>!remaining.includes(k));
 const n=game.next++;
 const profile=previous?.profile??c.profile??profileOf(G,game,rootN);
 const m={n,rootN,rootId,previousN:c.n,previousId:c.id,revision,remaining,fixed,source:'resubmission',...(profile?{profile}:{})};
 game.revisions??={};
 game.revisions[n]=m;
 game.queue.push(n);
 return m;
}
return {createCase,schedule,maxRevision};
});
