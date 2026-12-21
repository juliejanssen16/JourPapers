(function(root,factory){
 const api=factory();
 if(typeof module==='object'&&module.exports)module.exports=api;
 else root.JPDeskReset=api.install(root.document);
})(globalThis,function(){
 'use strict';
 const colors=['rose','lilac','honey'];
 const names=['Rose','Lilac','Honey'];
 const trays=['Inbox','Review','Outbox'];
 const spots=['Left','Middle','Right'];
 const stations=[
  {id:'tabs',title:'Peel the tabs',label:'Peel the old tabs',icon:'tab',max:3,help:'Lift the loose tabs and drop them into the recycling cup, one at a time. Bookmarks inside your dossiers stay where you left them.'},
  {id:'ink',title:'Refill the ink',label:'Refill the stamp pad',icon:'ink',max:5,help:'Flip the lid open, use the rose ink dropper on each dry spot, then close the lid.'},
  {id:'paper',title:'Feed the scanner',label:'Restock the scanner',icon:'paper',max:5,help:'Open the feed tray, then slide in three fresh sheets. Roll them into place to finish.'},
  {id:'trays',title:'Line up the trays',label:'Straighten the trays',icon:'tray',max:3,help:'Give the inbox, review tray, and outbox their own marked spot on the desk mat.'}
 ];
 const total=stations.reduce((sum,s)=>sum+s.max,0);
 const model=()=>({station:'tabs',held:null,done:new Set()});
 const range=(prefix,n=3)=>Array.from({length:n},(_,i)=>prefix+i);
 const counts=(m,p)=>[...m.done].filter(x=>x.startsWith(p+'-')).length;
 const count=(m)=>m.done.size;
 const complete=(m,station)=>counts(m,station.id)===station.max;
 function toolsFor(m){
  if(m.station==='tabs')return range('tab').filter((_,i)=>!m.done.has('tabs-'+i));
  if(m.station==='ink')return m.done.has('ink-open')&&counts(m,'ink')<4?['bottle']:[];
  if(m.station==='paper')return m.done.has('paper-open')?range('sheet').filter((_,i)=>!m.done.has('paper-'+i)):[];
  if(m.station==='trays')return range('tray').filter((_,i)=>!m.done.has('trays-'+i));
  return [];
 }
 function actionsFor(m){
  if(m.station==='ink'){
   if(!m.done.has('ink-open'))return ['ink-open'];
   if(!m.done.has('ink-close')&&counts(m,'ink')===4)return ['ink-close'];
  }
  if(m.station==='paper'){
   if(!m.done.has('paper-open'))return ['paper-open'];
   if(!m.done.has('paper-roll')&&counts(m,'paper')===4)return ['paper-roll'];
  }
  return [];
 }
 const actions={
  'ink-open':['Flip open the lid','The stamp pad is open. Pick up the dropper.'],
  'ink-close':['Close the ink pad','Click. The ink pad is full and closed.'],
  'paper-open':['Open the feed tray','The feed tray is open. Slip in the sheets one at a time.'],
  'paper-roll':['Roll the paper into place','The roller catches the stack. Scanner ready.']
 };
 const moves=[
  ...range('tab').map((tool,i)=>({station:'tabs',tool,where:'cup',id:'tabs-'+i,note:names[i]+' tab tucked into the recycling cup.'})),
  ...range('well').map((where,i)=>({station:'ink',tool:'bottle',where,id:'ink-'+i,note:spots[i]+' spot soaked in rose ink.'})),
  ...range('sheet').map((tool,i)=>({station:'paper',tool,where:'feed',id:'paper-'+i,note:'Sheet '+(i+1)+' slid into the scanner.'})),
  ...range('tray').map((tool,i)=>({station:'trays',tool,where:'slot'+i,id:'trays-'+i,note:trays[i]+' tray snapped onto its mark.'}))
 ];
 const validStation=id=>stations.some(s=>s.id===id);
 function station(m,id){
  if(!validStation(id))return false;
  m.station=id;m.held=null;return true;
 }
 function act(m,id){
  if(!actionsFor(m).includes(id))return {ok:false,note:'That step is not ready yet.'};
  m.done.add(id);m.held=null;return {ok:true,note:actions[id][1]};
 }
 function place(m,tool,target){
  const found=moves.find(x=>x.station===m.station&&x.tool===tool&&x.where===target);
  if(!tool||!toolsFor(m).includes(tool))return {ok:false,note:'Pick up an item first, or drag it to its spot.'};
  if(found&&m.done.has(found.id))return {ok:false,note:'That spot is already filled. Try another one.'};
  if(!found)return {ok:false,note:m.station==='trays'?'Match the tray’s label to the same label on the mat.':'Try dropping it on the outlined spot.'};
  m.done.add(found.id);m.held=tool==='bottle'&&toolsFor(m).includes(tool)?tool:null;
  return {ok:true,note:found.note};
 }

 const pictos={
  tab:'<path d="M7 3h7l4 4v14l-5-3-6 3z"/><path d="M14 3v5h4"/>',
  ink:'<path d="M11 3h3v7l4 5c1 4-2 6-5.5 6S6 19 7 15l4-5z"/><path d="M10 3h5m-6 12 6 1"/>',
  paper:'<rect x="4" y="12" width="17" height="8" rx="2"/><path d="M7 12V4h10v8M8 16h9m-8 4v2h7v-2"/>',
  tray:'<path d="M3 9h6l2 3h4l2-3h4l-2 10H5zM5 6h14"/><path d="M3 9l2-3m16 3-2-3"/>',
  cup:'<path d="M7 8h10l-1 13H8zM5 8h14M9 5h6m-5 6v6m4-6v6"/>',
  lid:'<path d="M3 12l18-6M5 14h14v5H5z"/><path d="M9 16h6"/>',
  drop:'<path d="M12 3c-1 3-5 6-5 10a5 5 0 0 0 10 0c0-4-4-7-5-10z"/><path d="M10 14c0 1 .8 2 2 2"/>',
  sheet:'<path d="M6 3h8l4 4v14H6z"/><path d="M14 3v5h4m-9 4h6m-6 3h6m-6 3h4"/>',
  seal:'<circle cx="12" cy="12" r="8"/><path d="m8 12 3 3 5-6"/>'
 };
 const icon=(name)=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">'+pictos[name]+'</svg>';
 const toolLabel=(id)=>{
  if(id==='bottle')return 'Rose ink dropper';
  const i=Number(id.at(-1));
  return id.startsWith('tab')?names[i]+' tab':id.startsWith('sheet')?'Fresh sheet '+(i+1):trays[i]+' tray';
 };
 const toolBtn=(m,id,kind,dye)=>'<button type="button" class="jp-reset-tool dye-'+dye+'" data-reset-tool="'+id+'" aria-pressed="'+(m.held===id)+'">'+icon(kind)+'<span>'+toolLabel(id)+'</span></button>';
 const token=(label,kind,css)=>'<span class="jp-reset-token '+(css||'')+'">'+icon(kind)+'<span>'+label+'</span></span>';
 const target=(id,label,art,classes='',filled=false)=>'<button type="button" class="jp-reset-target '+classes+'" data-reset-drop="'+id+'"'+(filled?' aria-disabled="true"':'')+'>'+art+'<span>'+label+'</span></button>';
 function scene(m){
  if(m.station==='tabs'){
   const n=counts(m,'tabs'),st=t=>m.done.has(t);
   return '<div class="jp-reset-bench jp-reset-tabs"><div class="jp-reset-yard" aria-label="Loose tabs">'+range('tab').map((id,i)=>st('tabs-'+i)?token('Recycled','seal','jp-reset-empty'):toolBtn(m,id,'tab',colors[i])).join('')+'</div>'+
    target('cup','Recycle tabs · '+n+'/3',icon('cup')+'<span class="jp-reset-cup-fill" aria-hidden="true">'+range('tab').map((_,i)=>'<i'+(st('tabs-'+i)?' class="is-in"':'')+'></i>').join('')+'</span>','jp-reset-cup '+(n?'is-warm':''),n===3)+'</div>';
  }
  if(m.station==='ink'){
   const opened=m.done.has('ink-open'),closed=m.done.has('ink-close');
   const bottle=toolsFor(m).includes('bottle')?toolBtn(m,'bottle','ink','rose'):token(closed?'Ink pad sealed':'Rose ink dropper','ink','jp-reset-empty');
   return '<div class="jp-reset-bench jp-reset-inks"><div class="jp-reset-yard">'+bottle+'</div><div class="jp-reset-pad '+(closed?'is-closed':opened?'is-open':'')+'">'+
    '<div class="jp-reset-pad-top" aria-hidden="true">'+icon('lid')+'<span>ROSE INK</span></div>'+
    (opened&&!closed?'<div class="jp-reset-wells">'+range('well').map((id,i)=>{const wet=m.done.has('ink-'+i);return target(id,spots[i]+(wet?' filled':' dry spot'),icon('drop'),wet?'is-filled':'',wet);}).join('')+'</div>':'<div class="jp-reset-pad-seal">'+(closed?'Ready for the next stamp':'Closed pad')+'</div>')+'</div></div>';
  }
  if(m.station==='paper'){
   const opened=m.done.has('paper-open'),rolled=m.done.has('paper-roll'),n=range('paper-').filter(id=>m.done.has(id)).length;
   return '<div class="jp-reset-bench jp-reset-paper"><div class="jp-reset-yard" aria-label="Fresh paper">'+range('sheet').map((id,i)=>m.done.has('paper-'+i)?token('Loaded','seal','jp-reset-empty'):opened?toolBtn(m,id,'sheet','paper'):token('Fresh sheet '+(i+1),'sheet','jp-reset-empty')).join('')+'</div>'+
    '<div class="jp-reset-machine '+(rolled?'is-rolled':'')+'">'+(opened?target('feed','Feed slot · '+n+'/3',icon('paper')+'<span class="jp-reset-paper-feed" aria-hidden="true">'+Array.from({length:n},()=>'<i></i>').join('')+'</span>','jp-reset-feed',n===3):token('Feed tray closed','paper','jp-reset-empty'))+
    '<div class="jp-reset-machine-base"><i aria-hidden="true"></i><span>'+ (rolled?'Paper set':'PaperScan')+'</span></div></div></div>';
  }
  return '<div class="jp-reset-bench jp-reset-trays"><div class="jp-reset-yard" aria-label="Desk trays">'+range('tray').map((id,i)=>m.done.has('trays-'+i)?token('Placed','seal','jp-reset-empty'):toolBtn(m,id,'tray',colors[i])).join('')+'</div><div class="jp-reset-tray-slots">'+range('slot').map((id,i)=>{const set=m.done.has('trays-'+i);return target(id,trays[i]+(set?' aligned':' spot'),icon('tray'),'dye-'+colors[i]+(set?' is-set':''),set);}).join('')+'</div></div>';
 }
 function board(m){
  const s=stations.find(s=>s.id===m.station),status=counts(m,s.id);
  return '<div class="jp-reset-station-head"><div class="jp-reset-badge" aria-hidden="true">'+icon(s.icon)+'</div><div><h3 id="jp-reset-station-title">'+s.label+'</h3><p>'+s.help+'</p></div><span class="jp-reset-pill">'+status+' / '+s.max+'</span></div>'+
   scene(m)+'<div class="jp-reset-station-actions">'+actionsFor(m).map(id=>'<button type="button" class="secondary" data-reset-act="'+id+'">'+actions[id][0]+'</button>').join('')+
   (complete(m,s)?'<span class="jp-reset-done">'+icon('seal')+' Station tidy</span>':'')+'</div>';
 }
 function install(doc){
  const selector='[data-jp-desk-reset]';
  let dialog,origin,m=model(),drag,suppressUntil=0,credited=false;
  const $=sel=>dialog.querySelector(sel);
  function status(note=''){
   const n=count(m),boardCount=stations.filter(s=>complete(m,s)).length;
   $('.jp-reset-tally').textContent=boardCount+' / '+stations.length+' stations tidy';
   $('.jp-reset-progress').value=n;
   $('.jp-reset-finish').hidden=n!==total;
   if(n===total&&!credited){credited=true;doc.dispatchEvent(new CustomEvent('jp-desk-reset-complete'));}
   $('.jp-reset-restart').hidden=n===0;
   const helper=m.held?'Holding '+toolLabel(m.held)+'. Choose a destination.':'';
   $('.jp-reset-status').textContent=[note,helper].filter(Boolean).join(' ')||(n===total?'All four stations are tidy.':'Nothing changes your casework.');
  }
  function paint(note='',focus){
   const scroll=dialog.scrollTop;
   $('.jp-reset-nav').innerHTML=stations.map(s=>'<button type="button" data-reset-station="'+s.id+'" aria-current="'+(s.id===m.station?'true':'false')+'">'+icon(s.icon)+'<span>'+s.title+'</span><small>'+counts(m,s.id)+'/'+s.max+'</small></button>').join('');
   $('.jp-reset-work').innerHTML=board(m);
   $('.jp-reset-work').classList.toggle('has-tool',Boolean(m.held));
   status(note);
   dialog.scrollTop=scroll;
   if(focus){
    const target=(Array.isArray(focus)?focus:[focus]).map($).find(Boolean)||$('#jp-reset-station-title');
    if(target.id==='jp-reset-station-title')target.tabIndex=-1;
    target.focus({preventScroll:true});
   }
  }
  function pick(id,keyboard=false){
   if(!toolsFor(m).includes(id))return;
   m.held=m.held===id?null:id;
   const item='[data-reset-tool="'+id+'"]';
   paint(m.held?'':'Item put back.',keyboard&&m.held?['[data-reset-drop]:not([aria-disabled="true"])',item]:item);
  }
  function placeUI(id,target,fromDrag=false){
   const out=place(m,id,target);
   if(out.ok){
    const next=fromDrag?null:(m.held?'[data-reset-drop]:not([aria-disabled="true"])':
      ['[data-reset-act]','[data-reset-tool]','[data-reset-station="'+m.station+'"]']);
    paint(out.note,next);
    const el=$('[data-reset-drop="'+target+'"]');
    if(el){el.classList.add('just-set');el.addEventListener('animationend',()=>el.classList.remove('just-set'),{once:true});}
   }else status(out.note);
  }
  function makeDialog(){
   const el=doc.createElement('dialog');
   el.id='jp-desk-reset';
   el.setAttribute('aria-labelledby','jp-reset-title');
   el.setAttribute('aria-describedby','jp-reset-intro');
   el.innerHTML='<header class="jp-reset-heading"><div><p class="jp-reset-kicker">PETALBROOK RECORDS BUREAU</p><h2 id="jp-reset-title" tabindex="-1">A little desk reset</h2></div><button type="button" class="jp-reset-exit" data-reset-close aria-label="Close Desk Reset">×</button></header>'+
    '<p id="jp-reset-intro">Make the desk yours again. Drag an item to its spot, or select the item and then select the spot. Touch and keyboard work too. There’s no timer, and all four stations are optional.</p>'+
    '<div class="jp-reset-progress-line"><label for="jp-reset-progress" class="jp-reset-tally"></label><progress id="jp-reset-progress" class="jp-reset-progress" max="'+total+'" value="0"></progress></div>'+
    '<nav class="jp-reset-nav" aria-label="Desk reset stations"></nav><section class="jp-reset-work" aria-labelledby="jp-reset-station-title"></section>'+
    '<p class="jp-reset-status" role="status" aria-atomic="true"></p><div class="jp-reset-finish" hidden>'+icon('seal')+'<div><strong>Desk ready</strong><span>Fresh paper, full ink, and everything in its place.</span></div></div>'+
    '<footer class="jp-reset-footer"><button class="jp-reset-restart secondary" type="button" data-reset-restart hidden>Start the ritual over</button><button type="button" class="primary" data-reset-close>Back to paperwork</button></footer>';
   el.addEventListener('click',e=>{
    const b=e.target.closest?.('button');if(!b)return;
    const d=b.dataset;
    if(d.resetClose!==undefined){el.close();return;}
    if(d.resetRestart!==undefined){m=model();credited=false;paint('The desk mat is ready to tidy again.','[data-reset-station="tabs"]');return;}
    if(d.resetStation&&station(m,d.resetStation)){paint('','[data-reset-station="'+m.station+'"]');return;}
    if(d.resetTool){if(Date.now()<suppressUntil&&e.detail>0){suppressUntil=0;return;}pick(d.resetTool,e.detail===0);return;}
    if(d.resetDrop){placeUI(m.held,d.resetDrop);return;}
    if(d.resetAct){
     const out=act(m,d.resetAct);
     if(out.ok)paint(out.note,['[data-reset-tool]','[data-reset-station="'+m.station+'"]']);else status(out.note);
    }
   });
   el.addEventListener('pointerdown',e=>{
    const b=e.target.closest?.('[data-reset-tool]');
    if(!b||e.button!==0||!e.isPrimary||drag)return;
    suppressUntil=0; // A new physical press is intentional, not the click generated by a prior drag.
    drag={id:e.pointerId,tool:b.dataset.resetTool,b,x:e.clientX,y:e.clientY,moved:false,ghost:null,over:null};
    b.setPointerCapture?.(e.pointerId);
   });
   const detect=(x,y)=>doc.elementFromPoint(x,y)?.closest?.('[data-reset-drop]');
   el.addEventListener('pointermove',e=>{
    if(!drag||drag.id!==e.pointerId)return;
    if(!drag.moved&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<7)return;
    if(!drag.moved){
     drag.moved=true;m.held=drag.tool;drag.b.classList.add('is-carried');
     drag.b.setAttribute('aria-pressed','true');$('.jp-reset-work').classList.add('has-tool');
     drag.ghost=doc.createElement('div');drag.ghost.className=drag.b.className.replace('is-carried','')+' jp-reset-ghost';
     drag.ghost.innerHTML=drag.b.innerHTML;drag.ghost.setAttribute('aria-hidden','true');el.append(drag.ghost);
    }
    drag.ghost.style.left=e.clientX+'px';drag.ghost.style.top=e.clientY+'px';
    const target=detect(e.clientX,e.clientY);
    if(target!==drag.over){drag.over?.classList.remove('is-hovered');drag.over=target;target?.classList.add('is-hovered');}
   });
   function cleanDrag(){
    if(!drag)return;
    drag.over?.classList.remove('is-hovered');drag.b.classList.remove('is-carried');drag.ghost?.remove();drag=null;
   }
   function endDrag(e,canceled=false){
    if(!drag||drag.id!==e.pointerId)return;
    const {tool,moved}=drag,drop=moved&&!canceled?detect(e.clientX,e.clientY)?.dataset.resetDrop:null;
    cleanDrag();
    if(!moved)return;
    suppressUntil=Date.now()+320;
    if(drop){placeUI(tool,drop,true);return;}
    m.held=null;paint('Item set back down.');
   }
   el.addEventListener('pointerup',e=>endDrag(e));
   el.addEventListener('pointercancel',e=>endDrag(e,true));
   el.addEventListener('lostpointercapture',e=>endDrag(e,true));
   el.addEventListener('cancel',e=>{
    if(m.held){e.preventDefault();cleanDrag();m.held=null;paint('Item set back down.','[data-reset-station="'+m.station+'"]');}
   });
   el.addEventListener('close',()=>{
    cleanDrag();
    if(origin?.isConnected)origin.focus({preventScroll:true});
    origin=null;
   });
   doc.body.append(el);
   return el;
  }
  function open(trigger){
   dialog??=makeDialog();
   if(dialog.open)return;
   origin=trigger??doc.activeElement;
   m=model();credited=false;suppressUntil=0;paint();
   dialog.showModal();
   $('#jp-reset-title').focus({preventScroll:true});
   dialog.scrollTop=0;
  }
  doc.addEventListener('click',e=>{
   const trigger=e.target.closest?.(selector);
   if(!trigger)return;
   e.preventDefault();open(trigger);
  });
  return Object.freeze({open});
 }
 return {model,count,counts,complete,station,act,place,toolsFor,actionsFor,board,install,stations,total};
});
