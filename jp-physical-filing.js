(function(root,factory){
 const api=factory();
 if(typeof module==='object'&&module.exports)module.exports=api;
 else root.JPPhysicalFiling=api;
})(typeof window==='undefined'?globalThis:window,function(){
 'use strict';
 const drawers=[
  {id:'parks',label:'Parks & Gardens',icon:'✿',code:'PK',cross:'market',reason:'Shared public-space bookings'},
  {id:'post',label:'Post & Parcels',icon:'▣',code:'PP',cross:'library',reason:'Public pickup records'},
  {id:'library',label:'Library & Records',icon:'▤',code:'LR',cross:'post',reason:'Collection handover records'},
  {id:'market',label:'Markets & Events',icon:'⌂',code:'ME',cross:'parks',reason:'Shared outdoor events'}
 ];
 const guideNames=['Aster','Hart','Reed','Wren'];
 const drawer=id=>drawers.find(d=>d.id===id);
 const psychologyDrawers={
  parks:['Appointments','Shared schedules and group bookings'],
  post:['Referral Intake','Referral handoffs and records transfer'],
  library:['Consent & Records','Consent records and referral handover'],
  market:['Group Programs','Group bookings and appointment scheduling']
 };
 const drawerName=(d,clinical)=>clinical?(psychologyDrawers[d.id]?.[0]??d.label):d.label;
 const quote=s=>String(s??'').replace(/[<>&"']/g,c=>({'<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;',"'":'&#39;'}[c]));
 const idOk=n=>Number.isSafeInteger(n)&&n>0;
 const norm=s=>String(s??'').trim().replace(/\s+/gu,' ').toUpperCase();
 function history(game){
  return new Map((Array.isArray(game.history)?game.history:[]).filter(f=>idOk(f?.n)&&drawer(f.category)).map(f=>[f.n,f]));
 }
 function state(game,h=history(game)){
  const s=game.physicalFiling??{};
  const ids=x=>Array.isArray(x)?[...new Set(x.filter(n=>h.has(n)))]:[];
  const filed=ids(s.filed),filedSet=new Set(filed),pending=ids(s.pending).filter(n=>!filedSet.has(n));
  const active=pending.includes(s.active)?s.active:pending[0]??null;
  const draft=s.draft?.n===active&&active!==null?s.draft:null;
  return {pending,filed,active,last:filed.includes(s.last)?s.last:null,
   draft:{n:active,drawer:drawer(draft?.drawer)?.id??'',slot:idOk(draft?.slot)?draft.slot:0,
    cross:drawer(draft?.cross)?.id??'',pointer:typeof draft?.pointer==='string'?draft.pointer.slice(0,40):''}};
 }
 function enqueue(game,record){
  const h=history(game),n=record?.n;
  if(!h.has(n))return false;
  const s=state(game,h);
  if(s.pending.includes(n)||s.filed.includes(n))return false;
  s.pending.push(n);
  if(s.active===null){s.active=n;s.draft.n=n;}
  game.physicalFiling=s;
  return true;
 }
 function crossFor(f){
  const d=drawer(f?.category);
  if(!d||!idOk(f.n)||f.n%3!==0)return null;
  const destination=drawer(d.cross);
  return {drawer:destination,reason:f.psychology?(psychologyDrawers[d.id]?.[1]??d.reason):d.reason};
 }
 const collator=new Intl.Collator('en',{sensitivity:'base',numeric:true});
 function entry(f,kind='folder'){
  const name=String(f.nm??'').trim().replace(/\s+/gu,' '),words=name?name.split(' '):[];
  return {n:f.n,id:f.id??f.n,surname:words.pop()??'Unknown',given:words.join(' '),kind,record:f};
 }
 const compare=(a,b)=>collator.compare(a.surname,b.surname)||collator.compare(a.given,b.given)||a.n-b.n;
 const label=e=>e.given?e.surname+', '+e.given:e.surname;
 function shelf(h,s,d){
  if(!drawer(d))return [];
  const guides=guideNames.map(surname=>({n:0,surname,given:'',kind:'guide'}));
  const records=s.filed.flatMap(n=>{
   const f=h.get(n);
   if(!f)return [];
   if(f.category===d)return [entry(f)];
   return crossFor(f)?.drawer.id===d?[entry(f,'cross')]:[];
  });
  return [...guides,...records].sort(compare);
 }
 function slotFor(f,stack){const idx=stack.findIndex(other=>compare(entry(f),other)<0);return idx<0?stack.length:idx;}
 function select(s,n){
  if(!s.pending.includes(n))return false;
  if(n!==s.active){s.active=n;s.draft={n,drawer:'',slot:0,cross:'',pointer:''};}
  return true;
 }
 function finish(game){
  const h=history(game),s=state(game,h),f=h.get(s.active);
  if(!f)return {ok:false,message:'There is no original on the filing mat.'};
  const d=s.draft,target=drawer(f.category),cross=crossFor(f),stack=shelf(h,s,d.drawer);
  if(d.drawer!==target.id)return {ok:false,message:'Check the department on the cover tab and choose its matching drawer.',focus:'#jp-file-drawer'};
  if(d.slot!==slotFor(f,stack))return {ok:false,message:'The cover tab belongs elsewhere in this drawer. Sort by surname, then given name; older dossier numbers go first when names match.',focus:'#jp-file-slot'};
  if(cross&&d.cross!==cross.drawer.id)return {ok:false,message:'Use the secondary index drawer printed on the cross-reference instruction.',focus:'#jp-file-cross'};
  if(cross&&norm(d.pointer)!==norm(f.id))return {ok:false,message:'Copy the original dossier number onto the slip so the other drawer points to this folder.',focus:'#jp-file-pointer'};
  s.filed.push(f.n);s.last=f.n;s.pending=s.pending.filter(n=>n!==f.n);s.active=s.pending[0]??null;
  s.draft={n:s.active,drawer:'',slot:0,cross:'',pointer:''};
  game.physicalFiling=s;
  return {ok:true,message:'Original filed in '+drawerName(target,f.psychology)+(cross?' with a slip in '+drawerName(cross.drawer,f.psychology):'')+'.'};
 }
 function undo(game){
  const s=state(game);
  if(s.last===null)return false;
  const n=s.last;s.filed=s.filed.filter(x=>x!==n);s.pending=[n,...s.pending];s.last=null;select(s,n);
  game.physicalFiling=s;return true;
 }
 function options(values,selected){
  return values.map(([value,name])=>'<option value="'+quote(value)+'"'+(String(value)===String(selected)?' selected':'')+'>'+quote(name)+'</option>').join('');
 }
 function render(game){
  const h=history(game),s=state(game,h),f=h.get(s.active);
  const card=(item)=>'<li class="jp-file-shelf-card" data-file-kind="'+item.kind+'"><strong>'+quote(label(item))+'</strong><span>'+quote(item.kind==='guide'?'Index divider':item.kind==='cross'?'See '+drawerName(drawer(item.record.category),item.record.psychology)+' · '+item.id:item.id)+'</span></li>';
  const stacks=drawers.map(d=>{
   const title=drawerName(d,Number.isSafeInteger(game.psychFrom));
   const materials=shelf(h,s,d.id).filter(e=>e.kind!=='guide');
   const count=materials.length;
   return '<details class="jp-file-drawer-preview"><summary><span aria-hidden="true">'+d.icon+'</span> '+quote(title)+' <small>'+count+' '+(count===1?'entry':'entries')+'</small></summary>'+
    (count?'<ol class="jp-file-shelf" aria-label="'+quote(title)+' alphabetic index">'+materials.map(card).join('')+'</ol>':'<p class="quiet">Only the guide tabs are in this drawer so far.</p>')+'</details>';
  }).join('');
  const head='<section id="physicalFiling" class="jp-physical-filing panel" aria-labelledby="jp-physical-filing-title"><header class="jp-file-mast"><div><div class="eyebrow">RECORDS STORAGE · PAPER ORIGINALS</div><h2 tabindex="-1" id="jp-physical-filing-title">File the originals</h2><p>After dispatch, slide the paper original into its department drawer. Your dispatched copies stay below.</p></div><span class="pill">'+s.pending.length+' to file</span></header>';
  const status='<p id="jp-file-status" class="jp-file-status" role="status" tabindex="-1"></p>';
  const undoButton=s.last!==null?'<button type="button" class="secondary" data-physical-action="undo">Undo last filing</button>':'';
  if(!f)return head+'<div class="jp-file-mat">'+status+'<p class="jp-file-empty">No originals are waiting. Dispatch a newly accepted packet to add one.</p>'+undoButton+'</div><div class="jp-file-drawer-cards">'+stacks+'</div></section>';
  const d=s.draft,source=drawer(f.category),cross=crossFor(f),stack=shelf(h,s,d.drawer),slot=Math.min(d.slot,stack.length);
  const picked=entry(f),key=label(picked),slotNames=stack.map(e=>label(e)+(e.kind==='guide'?' (divider)':' · '+e.id));
  const slots=Array.from({length:stack.length+1},(_,i)=>[i,!i?'Before '+slotNames[0]:i===stack.length?'After '+slotNames[i-1]:'Between '+slotNames[i-1]+' and '+slotNames[i]]);
  const preview=d.drawer?'<div class="jp-file-placement"><p class="quiet">Order by <strong>surname, then given name</strong>. If both match, the smaller dossier number goes first.</p>'+
    '<label for="jp-file-slot">Shelf position</label><select data-physical-field="slot" id="jp-file-slot">'+options(slots,slot)+'</select>'+
    '<ul class="jp-file-shelf" aria-label="Placement preview">'+(slot>0?card(stack[slot-1]):'')+'<li class="jp-file-shelf-card jp-file-this"><strong>'+quote(key)+'</strong><span>Original in your hand · '+quote(f.id)+'</span></li>'+(slot<stack.length?card(stack[slot]):'')+'</ul>'+
    '<div class="jp-file-actions"><button type="button" class="secondary" data-physical-action="earlier"'+(!slot?' disabled':'')+'>Move earlier</button><button type="button" class="secondary" data-physical-action="later"'+(slot===stack.length?' disabled':'')+'>Move later</button></div></div>':'';
  const slip=cross?'<fieldset class="jp-file-slip"><legend>Write a cross-reference slip</legend><p>'+quote(cross.reason)+' also require a locator in <strong>'+quote(drawerName(cross.drawer,f.psychology))+'</strong>. Leave the original in its own department; the slip tells the other drawer where to find it.</p><div class="jp-file-slip-fields">'+
   '<label>Secondary drawer <select data-physical-field="cross" id="jp-file-cross">'+options([['','Choose a drawer'],...drawers.map(r=>[r.id,drawerName(r,f.psychology)])],d.cross)+'</select></label>'+
   '<label>Original dossier number <input data-physical-field="pointer" id="jp-file-pointer" value="'+quote(d.pointer)+'" maxlength="40" type="text" autocomplete="off" spellcheck="false"></label></div></fieldset>':
   '<p class="quiet jp-file-no-slip">One home drawer is enough for this original; no secondary slip is needed.</p>';
  return head+'<div class="jp-file-mat"><label for="jp-file-pending">Original from the pending tray</label><select id="jp-file-pending" data-physical-field="active">'+options(s.pending.map(n=>[n,(h.get(n).id??n)+' · '+h.get(n).event]),s.active)+'</select>'+
   '<article class="jp-file-original"><div class="eyebrow">COVER TAB · '+quote(f.id)+'</div><h3>'+quote(key)+'</h3><p>'+quote(f.event)+' · <strong>'+quote(drawerName(source,f.psychology))+'</strong></p></article>'+
   '<form data-physical-file><label for="jp-file-drawer">Home drawer</label><select id="jp-file-drawer" data-physical-field="drawer">'+options([['','Choose a department drawer'],...drawers.map(r=>[r.id,drawerName(r,f.psychology)])],d.drawer)+'</select>'+
   preview+slip+status+'<div class="jp-file-actions"><button type="submit" class="primary">File original</button>'+undoButton+'</div></form></div><div class="jp-file-drawer-cards">'+stacks+'</div></section>';
 }
 function handle(event,ctx){
  const {game,save,render:refresh,announce}=ctx;
  const focus=selector=>{if(typeof document!=='undefined')document.querySelector(selector)?.focus({preventScroll:true});};
  function show(message,bad=false){
   const el=typeof document==='undefined'?null:document.getElementById('jp-file-status');
   if(el){el.textContent=message;el.dataset.fileError=String(bad);}
   if(!el||!bad)announce?.(message);
  }
  function update(s,message,selector){
   if(s)game.physicalFiling=s;
   save();refresh();
   if(selector)focus(selector);
   if(message)show(message);
  }
  if(event.type==='change'){
   const t=event.target,k=t.dataset?.physicalField;
   if(!['active','drawer','slot','cross','pointer'].includes(k))return false;
   const h=history(game),s=state(game,h),v=t.value,d=s.draft;
   if(k==='active'){if(select(s,Number(v)))update(s,'Original moved to the filing mat.','#jp-file-pending');return true;}
   if(!h.has(s.active))return true;
   if(k==='pointer'){d.pointer=String(v??'').slice(0,40);game.physicalFiling=s;save();return true;}
   if(k==='drawer'){d.drawer=drawer(v)?.id??'';d.slot=0;}
   if(k==='cross')d.cross=drawer(v)?.id??'';
   if(k==='slot'){const n=Number(v);d.slot=Number.isSafeInteger(n)?Math.min(Math.max(0,n),shelf(h,s,d.drawer).length):0;}
   const id=k==='slot'?'#jp-file-slot':k==='cross'?'#jp-file-cross':'#jp-file-drawer';
   update(s,'',id);return true;
  }
  if(event.type==='click'){
   const b=event.target.closest?.('[data-physical-action]');
   if(!b)return false;
   const action=b.dataset.physicalAction;
   if(action==='undo'){
    if(undo(game))update(null,'The last original and its reference slip were returned to the pending tray.','#jp-file-pending');
    return true;
   }
   if(!['earlier','later'].includes(action))return false;
   const h=history(game),s=state(game,h),d=s.draft;
   if(!s.active||!d.drawer)return true;
   const total=shelf(h,s,d.drawer).length;
   d.slot=Math.max(0,Math.min(total,d.slot+(action==='earlier'?-1:1)));
   const atEdge=d.slot===0||d.slot===total;
   update(s,'Shelf position '+(d.slot+1)+' of '+(total+1)+'.',atEdge?'#jp-file-slot':'[data-physical-action="'+action+'"]');
   return true;
  }
  if(event.type==='submit'&&event.target.matches?.('form[data-physical-file]')){
   event.preventDefault();
   const s=state(game),pointer=event.target.querySelector('#jp-file-pointer');
   if(pointer){s.draft.pointer=String(pointer.value??'').slice(0,40);game.physicalFiling=s;}
   const result=finish(game);
   if(result.ok)update(null,result.message,'#jp-physical-filing-title');
   else {show(result.message,true);focus(result.focus??'#jp-file-status');}
   return true;
  }
  return false;
 }
 return {enqueue,render,handle,state,crossFor,shelf,slotFor,finish,undo};
});
