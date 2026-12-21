(function(root,factory){
 const api=factory();
 if(typeof module==='object'&&module.exports)module.exports=api;else root.JPShift=api;
})(globalThis,function(){
 'use strict';
 const options=[
  ['surprise','Surprise Me','A mix of 14–18 source sheets, from tidy folders to demanding audits.'],
  ['quiet','Quiet Desk','14 source sheets, a tidier packet, and fewer things to flag.'],
  ['deep','Deep Audit','18 source sheets, more cleanup, and more cross-checks.'],
  ['linked','Linked Dossiers','19 source sheets and two separate records folders. Trace the approval and write one combined report.'],
  ['circulars','Office Circulars','19 source sheets. Investigate dated office rules, exceptions, and the correct review deadline.']
 ];
 const allowed=new Set(options.map(([k])=>k));
 const current=game=>allowed.has(game?.shiftProfile)?game.shiftProfile:'surprise';
 const text=game=>options.find(([k])=>k===current(game))[2];
 function assign(game,n){
  if(!Number.isSafeInteger(n)||n<1)return null;
  if(!game.caseProfiles||typeof game.caseProfiles!=='object'||Array.isArray(game.caseProfiles))game.caseProfiles={};
  if(!allowed.has(game.caseProfiles[n]))game.caseProfiles[n]=current(game);
  return game.caseProfiles[n];
 }
 function fresh(game){
  if(!game||game.caseProfiles)return game;
  for(const n of game.queue??[])assign(game,n);
  return game;
 }
 function queue(game){
  const n=game.next++;
  assign(game,n);
  game.queue.push(n);
  return n;
 }
 function describe(c){
  if(!c.profile)return 'Original-size packet';
  if(c.profile==='linked')return 'Linked Dossiers';
  if(c.profile==='circulars')return 'Office Circulars';
  if(c.complexity==='quiet')return 'Quiet Desk';
  if(c.complexity==='deep')return 'Deep Audit';
  return 'Standard audit';
 }
 return {options,current,text,assign,fresh,queue,describe};
});
