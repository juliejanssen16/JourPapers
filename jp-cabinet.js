(function(root,factory){
 const moduleApi=factory();
 if(typeof module==='object'&&module.exports)module.exports=moduleApi;
 else root.JPCabinet=moduleApi;
})(typeof window==='undefined'?globalThis:window,function(){
 'use strict';
 const colors=[['rose','Petal pink'],['lavender','Lavender'],['sage','Sage'],['cream','Vanilla'],['blue','Powder blue']];
 const validColor=value=>colors.some(x=>x[0]===value);
 const quote=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 function defaults(){return {drawers:[{id:'d1',name:'Follow-up',color:'lavender'},{id:'d2',name:'Filed copies',color:'rose'}],files:{},selected:'all',next:3};}
 function cabinet(game){const c=game.cabinet;return c&&Array.isArray(c.drawers)&&c.files&&typeof c.files==='object'?c:defaults();}
 function ensure(game){const c=cabinet(game);if(c!==game.cabinet)game.cabinet=c;return c;}
 function history(game){return (Array.isArray(game.history)?game.history:[]).filter(f=>Number.isSafeInteger(f?.n)&&f.n>0);}
 function fileFor(c,n){return Object.prototype.hasOwnProperty.call(c.files,n)?c.files[n]||{}:{};}
 function cleanLabel(name){return String(name??'').trim().replace(/\s+/g,' ').slice(0,40);}
 function drawerId(c,id){return c.drawers.some(d=>d.id===id);}
 const matching=(c,selected)=>selected==='all'||selected==='inbox'||drawerId(c,selected);
 function choose(c,id){if(!matching(c,id))return false;c.selected=id;return true;}
 function nextDrawer(c,name,color){
  name=cleanLabel(name);
  if(!name||!validColor(color)||c.drawers.length>=20)return null;
  let next=Number.isSafeInteger(c.next)&&c.next>0?c.next:1;
  while(drawerId(c,'d'+next))next++;
  const d={id:'d'+next,name,color};c.next=next+1;c.drawers.push(d);return d;
 }
 function editDrawer(c,id,name,color){
  const d=c.drawers.find(row=>row.id===id);
  name=cleanLabel(name);
  if(!d||!name||!validColor(color))return false;
  d.name=name;d.color=color;return true;
 }
 function moveFile(c,n,drawer){
  if(drawer&&!drawerId(c,drawer))return false;
  const previous=fileFor(c,n);c.files[n]={...previous,drawer};return true;
 }
 function tabFile(c,n,color){
  if(color&&!validColor(color))return false;
  const previous=fileFor(c,n);c.files[n]={...previous,color};return true;
 }
 function render(game,esc=quote){
  const c=cabinet(game), all=history(game), selected=matching(c,c.selected)?c.selected:'all';
  const actualDrawer=f=>{const id=fileFor(c,f.n).drawer;return drawerId(c,id)?id:'';};
  const drawer=c.drawers.find(d=>d.id===selected);
  const stack=all.filter(f=>selected==='all'||(selected==='inbox'?!actualDrawer(f):actualDrawer(f)===selected)).slice().reverse();
  const options=(xs,value)=>xs.map(([id,label])=>'<option value="'+esc(id)+'"'+(id===value?' selected':'')+'>'+esc(label)+'</option>').join('');
  function drawerBtn(id,name,count,color){
   return '<button type="button" class="jp-cab-drawer" data-cab-drawer="'+esc(id)+'" data-cab-color="'+esc(validColor(color)?color:'rose')+'" aria-pressed="'+(selected===id)+'"><span class="jp-cab-handle" aria-hidden="true"></span><span class="jp-cab-drawer-label">'+esc(name)+'</span><span class="jp-cab-drawer-count">'+count+' '+(count===1?'folder':'folders')+'</span></button>';
  }
  const filters=drawerBtn('all','All folders',all.length,'rose')+drawerBtn('inbox','Unsorted',all.filter(f=>!actualDrawer(f)).length,'cream')+c.drawers.map(d=>drawerBtn(d.id,d.name,all.filter(f=>actualDrawer(f)===d.id).length,d.color)).join('');
  const forms='<div class="jp-cab-form-wrap">'+
   (c.drawers.length<20?'<details class="jp-cab-form"><summary>New drawer</summary><form data-cab-form="add"><label>Drawer label <input name="name" maxlength="40" placeholder="E.g. Town hall replies" required></label><label>Drawer color <select name="color">'+options(colors,'rose')+'</select></label><button class="primary" type="submit">Add drawer</button></form></details>':'<p class="quiet">All 20 drawer slots are in use.</p>')+
   (drawer?'<details class="jp-cab-form"><summary>Edit drawer</summary><form data-cab-form="edit" data-cab-id="'+esc(drawer.id)+'"><label>Drawer label <input name="name" maxlength="40" value="'+esc(drawer.name)+'" required></label><label>Drawer color <select name="color">'+options(colors,drawer.color)+'</select></label><button class="primary" type="submit">Save label</button></form></details>':'')+'</div>';
  const items=stack.map(f=>{
   const tag=fileFor(c,f.n).color, title=String(f.id??f.n), label=title+' · '+String(f.event??'Filed dossier');
   return '<article class="jp-cab-file" data-cab-color="'+esc(validColor(tag)?tag:'rose')+'"><div class="jp-cab-file-tab">'+esc(title)+'</div><div class="jp-cab-file-body"><h4>'+esc(f.event??'Filed dossier')+'</h4><p>'+[f.nm,f.receipt].filter(Boolean).map(esc).join(' · ')+'</p>'+
    '<button class="secondary" type="button" data-cab-open="'+f.n+'" aria-label="Pull out '+esc(label)+'">Pull out folder</button>'+
    '<div class="jp-cab-file-options"><label>Drawer <select data-cab-move="'+f.n+'" aria-label="Drawer for '+esc(title)+'">'+options([['','Unsorted'],...c.drawers.map(d=>[d.id,d.name])],actualDrawer(f))+'</select></label>'+
    '<label>Tab color <select data-cab-tab="'+f.n+'" aria-label="Tab color for '+esc(title)+'">'+options([['','Default'],...colors],validColor(tag)?tag:'')+'</select></label></div></div></article>';
  }).join('');
  return '<section class="jp-cabinet panel" aria-labelledby="jp-cabinet-title"><div class="jp-cab-heading"><div class="eyebrow">PETALBROOK CIVIC OFFICE · RECORDS STORAGE</div><h2 id="jp-cabinet-title">Filing cabinet</h2><p>Label drawers, sort filed folders, and pull a copy onto your desk to read.</p></div><div class="jp-cab-layout"><section class="jp-cab-drawers" aria-label="Cabinet drawers">'+filters+forms+'</section>'+
   '<section class="jp-cab-stack" aria-labelledby="jp-cab-stack-title"><div class="jp-cab-stack-heading"><div><div class="eyebrow">DRAWER CONTENTS</div><h3 id="jp-cab-stack-title">'+esc(drawer?.name??(selected==='inbox'?'Unsorted':'All folders'))+'</h3></div><span class="pill">'+stack.length+' '+(stack.length===1?'folder':'folders')+'</span></div>'+
   (items?'<div class="jp-cab-files">'+items+'</div>':'<div class="jp-cab-empty"><span aria-hidden="true">⌑</span><p>'+(!all.length?'File a packet to put your first folder here.':'This drawer is empty. Choose a drawer on any filed folder to move it here.')+'</p></div>')+'</section></div></section>';
 }
 function handle(event,ctx){
  const {game,save,render:refresh,openRecord,announce}=ctx;
  const say=text=>announce?.(text);
  const focus=selector=>{if(typeof document!=='undefined')document.querySelector(selector)?.focus({preventScroll:true});};
  const update=(text,selector)=>{save();refresh();if(selector)focus(selector);say(text);};
  if(event.type==='click'){
   const b=event.target.closest?.('[data-cab-drawer],[data-cab-open]');
   if(!b)return false;
   if(b.dataset.cabDrawer!==undefined){
    const c=ensure(game), id=b.dataset.cabDrawer;
    if(choose(c,id))update('Opened cabinet drawer.','[data-cab-drawer="'+id+'"]');
   }else{
    const n=Number(b.dataset.cabOpen);
    if(history(game).some(f=>f.n===n))openRecord(n);
   }
   return true;
  }
  if(event.type==='change'){
   const field=event.target;
   const move=field.dataset?.cabMove;
   const tab=field.dataset?.cabTab;
   if(move===undefined&&tab===undefined)return false;
   const n=Number(move??tab),c=ensure(game);
   if(!history(game).some(f=>f.n===n))return true;
   if(move!==undefined){
    if(moveFile(c,n,field.value)){
     const selected=c.selected;
     const stillVisible=selected==='all'||(selected==='inbox'?!field.value:field.value===selected);
     update(field.value?'Folder filed in '+c.drawers.find(d=>d.id===field.value).name+'.':'Folder moved to Unsorted.',stillVisible?'[data-cab-move="'+n+'"]':'[data-cab-drawer][aria-pressed=true]');
    }
   }else if(tabFile(c,n,field.value))update('Folder tab updated.','[data-cab-tab="'+n+'"]');
   return true;
  }
  if(event.type==='submit'){
   const form=event.target,action=form.dataset?.cabForm;
   if(!action)return false;
   event.preventDefault();
   const c=ensure(game), {name,color}=Object.fromEntries(new FormData(form));
   if(action==='add'){
    const d=nextDrawer(c,name,color);
    if(d){choose(c,d.id);update('Added drawer '+d.name+'.','[data-cab-drawer="'+d.id+'"]');}
   }else if(action==='edit'&&editDrawer(c,form.dataset.cabId,name,color)){
    update('Saved drawer label.','[data-cab-drawer][aria-pressed=true]');
   }
   return true;
  }
  return false;
 }
 return {render,handle,defaults,nextDrawer,editDrawer,moveFile,tabFile};
});
