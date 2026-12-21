/* Pointer-based paper cleanup. The same stack model backs the existing keyboard buttons. */
(function(root,factory){
 const api=factory();
 if(typeof module==='object'&&module.exports)module.exports=api;else root.JPPaperDrag=api;
})(globalThis,function(){
 'use strict';
 function drop(packet,id,target){
  const from=packet.findIndex(p=>p.id===id);
  if(from<0||!target)return null;
  const paper=packet[from];
  if(target.type==='recycle'){
   if(paper.kind!=='duplicate'&&paper.kind!=='blank')return null;
   return {packet:packet.filter((_,i)=>i!==from),discard:paper,index:from};
  }
  if(target.type!=='relative'||id===target.id)return null;
  const to=packet.findIndex(p=>p.id===target.id);
  if(to<0)return null;
  const insertion=to+Number(target.after===true)-Number(from<to);
  if(insertion===from)return null;
  const updated=packet.slice();updated.splice(from,1);updated.splice(insertion,0,paper);
  return {packet:updated,index:insertion};
 }
 const icons={
  handle:'<svg viewBox="0 0 16 20" fill="currentColor" aria-hidden="true"><circle cx="5" cy="5" r="1.25"/><circle cx="11" cy="5" r="1.25"/><circle cx="5" cy="10" r="1.25"/><circle cx="11" cy="10" r="1.25"/><circle cx="5" cy="15" r="1.25"/><circle cx="11" cy="15" r="1.25"/></svg>',
  bin:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 9h18l-3 10H6L3 9zM3 9l2-4h14l2 4M9 13h6"/></svg>'
 };
 function install(doc,onDrop){
  const win=doc.defaultView;
  if(!win?.PointerEvent)return ()=>{};
  let drag=null,frame=0;
  const writing='button,select,input,textarea,a,summary,[contenteditable="true"]';
  const selector='[data-paper-row]';
  const hovered=(d,el,token)=>{
   if(d.targetElement===el&&d.token===token)return;
   if(d.targetElement)d.targetElement.classList.remove('jp-paper-before','jp-paper-after','jp-paper-over','jp-paper-nope');
   d.targetElement=el;d.token=token;
   if(el&&token)el.classList.add(token);
  };
  function locate(d){
   const el=doc.elementFromPoint(d.x,d.y),bin=el?.closest?.('[data-paper-bin]');
   if(bin&&bin.dataset.paperBin===d.list.dataset.paperCase){
    const permitted=d.row.dataset.paperKind==='blank'||d.row.dataset.paperKind==='duplicate';
    hovered(d,bin,permitted?'jp-paper-over':'jp-paper-nope');
    return {type:'recycle',permitted};
   }
   const row=el?.closest?.(selector);
   if(row&&row!==d.row&&row.closest('[data-paper-list]')===d.list){
    const bounds=row.getBoundingClientRect(),after=d.y>=(bounds.top+bounds.bottom)/2;
    hovered(d,row,after?'jp-paper-after':'jp-paper-before');
    return {type:'relative',id:row.dataset.paperRow,after};
   }
   hovered(d,null,'');return null;
  }
  function show(d){
   d.moved=true;
   d.list.classList.add('jp-paper-grabbed');
   d.row.classList.add('jp-paper-held');
   d.ghost=doc.createElement('div');d.ghost.className='jp-paper-ghost';d.ghost.setAttribute('aria-hidden','true');
   d.ghost.textContent=d.row.querySelector('.scan-item-label strong')?.textContent??'Paper';
   d.bin=doc.createElement('div');d.bin.className='jp-paper-float-bin';
   d.bin.dataset.paperBin=d.list.dataset.paperCase;d.bin.setAttribute('aria-hidden','true');
   d.bin.innerHTML=icons.bin+'<span><strong>Recycle scan</strong><small>Blank or duplicate only</small></span>';
   doc.body.append(d.ghost,d.bin);
  }
  function paint(d){
   d.ghost.style.left=Math.max(6,Math.min(d.x+12,win.innerWidth-d.ghost.offsetWidth-7))+'px';
   d.ghost.style.top=Math.max(4,Math.min(d.y+13,win.innerHeight-d.ghost.offsetHeight-5))+'px';
   return locate(d);
  }
  function wheel(){
   if(!drag?.moved)return;
   if(!drag.list.isConnected){cancel();return;}
   const d=drag, border=Math.min(105,win.innerHeight*.17);
   const target=locate(d);
   if(target?.type!=='recycle'&&d.x>=0&&d.x<=win.innerWidth&&d.y>=0&&d.y<=win.innerHeight){
    if(d.y<border)win.scrollBy({top:-Math.ceil((border-d.y)*.19),behavior:'instant'});
    if(d.y>win.innerHeight-border)win.scrollBy({top:Math.ceil((d.y-(win.innerHeight-border))*.19),behavior:'instant'});
   }
   frame=win.requestAnimationFrame(wheel);
  }
  function start(e){
   if(drag||!e.isPrimary||e.button!==0||e.target.closest?.(writing))return;
   const row=e.target.closest?.(selector), list=row?.closest?.('[data-paper-list]');
   if(!list||e.pointerType!=='mouse'&&!e.target.closest?.('[data-paper-handle]'))return;
   drag={pointer:e.pointerId,x:e.clientX,y:e.clientY,sx:e.clientX,sy:e.clientY,row,list,moved:false};
   // The grip owns touch gestures, leaving the rest of the list free to scroll.
   row.setPointerCapture?.(e.pointerId);
  }
  function move(e){
   const d=drag;if(!d||d.pointer!==e.pointerId)return;
   if(!d.list.isConnected){cancel();return;}
   d.x=e.clientX;d.y=e.clientY;
   if(!d.moved&&Math.hypot(d.x-d.sx,d.y-d.sy)<6)return;
   if(!d.moved){show(d);frame=win.requestAnimationFrame(wheel);}
   if(e.cancelable)e.preventDefault();
   paint(d);
  }
  function cancel(){
   if(!drag)return;
   const d=drag;drag=null;
   if(frame){win.cancelAnimationFrame(frame);frame=0;}
   hovered(d,null,'');d.row.classList.remove('jp-paper-held');d.list.classList.remove('jp-paper-grabbed');
   d.ghost?.remove();d.bin?.remove();
   if(d.row.hasPointerCapture?.(d.pointer))d.row.releasePointerCapture(d.pointer);
  }
  function finish(e){
   const d=drag;if(!d||d.pointer!==e.pointerId)return;
   d.x=e.clientX;d.y=e.clientY;
   const target=d.moved&&d.list.isConnected?locate(d):null;
   cancel();
   if(target)onDrop({caseKey:d.list.dataset.paperCase,id:d.row.dataset.paperRow,target});
  }
  const pointerCancel=e=>{if(drag?.pointer===e.pointerId)cancel();};
  doc.addEventListener('pointerdown',start);
  doc.addEventListener('pointermove',move,{passive:false});
  doc.addEventListener('pointerup',finish);
  doc.addEventListener('pointercancel',pointerCancel);
  doc.addEventListener('lostpointercapture',pointerCancel);
  doc.addEventListener('keydown',e=>{if(e.key==='Escape'&&drag){e.preventDefault();cancel();}});
  win.addEventListener('blur',cancel);
  return cancel;
 }
 return {drop,install,icons};
});
