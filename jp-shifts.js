(function(root,factory){
 const api=factory(typeof module==='object'&&module.exports?require('./jp-dsm-casebook.js'):root.JPDSMCasebook);
 if(typeof module==='object'&&module.exports)module.exports=api;else root.JPShift=api;
})(globalThis,function(Clinical){
 'use strict';
 const options=[
  ['surprise','Surprise Me','A mix of 14–18 source sheets, from tidy folders to demanding audits.'],
  ['quiet','Quiet Desk','14 source sheets, a tidier packet, and fewer things to flag.'],
  ['deep','Deep Audit','18 source sheets, more cleanup, and more cross-checks.'],
  ['linked','Linked Dossiers','19 source sheets and two separate records folders. Trace the approval and write one combined report.'],
  ['circulars','Office Circulars','19 source sheets. Investigate dated office rules, exceptions, and the correct review deadline.'],
  ['diagnostic','Fictional Diagnostic Dossiers','Compare real DSM-5-TR diagnoses for an invented client and write up your reasoning. A warning opens every time you add a new diagnostic dossier.']
 ];
 const allowed=new Set(options.map(([k])=>k));
 const diagnosticProfiles=new Map(Clinical.collections.map(([id,,profile])=>[id,profile]));
 const stored=new Set([...allowed,'diagnostic-ruling',...diagnosticProfiles.values(),...Clinical.collections.map(([id])=>'diagnostic-study-'+id)]);
 const current=game=>allowed.has(game?.shiftProfile)?game.shiftProfile:'surprise';
 const text=game=>options.find(([k])=>k===current(game))[2];
 function assign(game,n,requested=current(game)){
  if(!Number.isSafeInteger(n)||n<1)return null;
  if(!game.caseProfiles||typeof game.caseProfiles!=='object'||Array.isArray(game.caseProfiles))game.caseProfiles={};
  if(!stored.has(game.caseProfiles[n]))game.caseProfiles[n]=allowed.has(requested)?requested:'surprise';
  return game.caseProfiles[n];
 }
 function fresh(game){
  if(!game||game.caseProfiles)return game;
  for(const n of game.queue??[])assign(game,n,current(game)==='diagnostic'?'surprise':current(game));
  return game;
 }
 function queue(game,{confirmDiagnostic=false,collection='mixed',profile:requested}={}){
  const n=game.next++;
  const profile=allowed.has(requested)?requested:current(game);
  assign(game,n,profile==='diagnostic'&&confirmDiagnostic!==true?'surprise':profile);
  if(profile==='diagnostic'&&confirmDiagnostic===true)game.caseProfiles[n]='diagnostic-study-'+(diagnosticProfiles.has(collection)?collection:'mixed');
  game.queue.push(n);
  return n;
 }
 function describe(c){
  if(!c.profile)return 'Original-size packet';
  if(c.profile==='linked')return 'Linked Dossiers';
  if(c.profile==='circulars')return 'Office Circulars';
  if(c.profile==='diagnostic'||c.profile==='diagnostic-ruling'||[...diagnosticProfiles.values()].includes(c.profile)||c.profile.startsWith('diagnostic-study-'))return 'Fictional diagnostic dossier';
  if(c.complexity==='quiet')return 'Quiet Desk';
  if(c.complexity==='deep')return 'Deep Audit';
  return 'Standard audit';
 }
 return {options,current,text,assign,fresh,queue,describe};
});
