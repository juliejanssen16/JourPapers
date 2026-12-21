/* Fictional desk goods. Uses the existing game save; no payments or network calls. */
(function(root,make){
 const api=make(typeof module==='object'&&module.exports?require('./jp-stationery-catalog.js'):root.JPStationeryCatalog);
 if(typeof module==='object'&&module.exports)module.exports=api;else root.JPStationery=api;
})(globalThis,function(C){
 'use strict';
 const {groups,sets,details}=C;
 const seed=36, perDispatch=12, pageSize=12;
 const all=groups.flatMap(g=>g.options), collection=(id)=>sets.find(s=>s.id===id);
 const byKey=new Map(all.map(o=>[o.key+':'+o.id,o]));
 const group=key=>groups.find(g=>g.key===key);
 const count=game=>Array.isArray(game?.history)?game.history.length:0;
 const esc=s=>String(s??'').replace(/[<>&"']/g,k=>({'<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;',"'":'&#39;'}[k]));
 const purchased=game=>{
  const orders=game?.shopPurchases;
  if(!orders||typeof orders!=='object'||Array.isArray(orders))return {};
  return Object.fromEntries(Object.entries(orders).filter(([id,paid])=>byKey.get(id)?.price&&Number.isInteger(paid)&&paid>0&&paid<=100));
 };
 const uid=o=>o.key+':'+o.id;
 const earned=game=>seed+perDispatch*count(game);
 const spent=game=>Object.values(purchased(game)).reduce((a,b)=>a+b,0);
 const balance=game=>Math.max(0,earned(game)-spent(game));
 function owned(game,o){
  return o?.price?Object.hasOwn(game?.shopPurchases??{},uid(o))&&Number.isInteger(game.shopPurchases[uid(o)])&&game.shopPurchases[uid(o)]>0&&game.shopPurchases[uid(o)]<=100:
   Number.isInteger(o?.unlock)&&count(game)>=o.unlock;
 }
 function selected(game,key){
  const g=group(key);if(!g)return null;
  const o=byKey.get(key+':'+(game?.stationery?.[key]??''));
  return owned(game,o)?o:g.options[0];
 }
 const ink=game=>selected(game,'ink').color;
 const stamp=game=>selected(game,'stamp').label;
 const stampColor=game=>selected(game,'stamp').color;
 function buy(game,id){
  const o=byKey.get(id);
  if(!o?.price)return {ok:false,reason:'This supply is earned by filing, not purchased.'};
  if(owned(game,o))return {ok:false,reason:'Already on your shelf.'};
  if(balance(game)<o.price)return {ok:false,reason:'You need '+(o.price-balance(game))+' more desk tokens.'};
  game.shopPurchases={...purchased(game),[id]:o.price};
  return {ok:true,reason:o.name+' added to My shelf.'};
 }
 function equip(game,id){
  const o=byKey.get(id);
  if(!owned(game,o))return false;
  if(selected(game,o.key)?.id===o.id)return false;
  game.stationery={...game.stationery,[o.key]:o.id};return true;
 }
 function outfit(game,id){
  const pieces=all.filter(o=>o.collection===id&&owned(game,o));
  for(const o of pieces)equip(game,uid(o));
  return pieces.length;
 }
 function apply(game,body){
  if(!body?.style)return;
  const prop=(x,v)=>body.style.setProperty(x,v);
  const vars=['tab-light','tab-deep','tab-ink','tab-border','active-light','active-deep','active-border','active-ink'];
  const f=selected(game,'folder');
  vars.forEach((v,i)=>prop('--jp-folder-'+v,f.swatches[i]));
  prop('--jp-signature-ink',ink(game));
  body.dataset.jpStationeryFolder=f.id;
  for(const key of ['paper','mat','tabs','scanner']){
   const o=selected(game,key);
   body.dataset['jpSupply'+key[0].toUpperCase()+key.slice(1)]=o.id;
   for(const token of ['light','trim','color','edge'])prop('--jp-supply-'+key+'-'+token,o[token]);
   if(key==='mat')body.dataset.jpSupplyPattern=o.pattern;
  }
 }
 const symbols={
  ink:'<path d="M2 17c7-21 12-10 9-6-4 4-6 10-1 8 6-3 15-19 18-14s-9 13-7 14c2 2 11-2 17-5"/>',
  folder:'<path d="M4 5h10l4 4h16v13H4z"/><path d="M6 12h26"/>',
  paper:'<path d="M10 3h15l6 6v14H10z"/><path d="M25 3v6h6m-15 4h9m-9 4h10"/>',
  mat:'<rect x="3" y="4" width="32" height="18" rx="3"/><path d="M8 16l7-7m1 8 8-8m1 8 6-6"/>',
  tabs:'<path d="M9 4h7v17l-3.5-3-3.5 3zm9 2h7v15l-3.5-3-3.5 3zm9 2h6v13l-3-3-3 3z"/>',
  scanner:'<path d="M13 13V4h15v9m-17 0h19l4 4v5H7v-5zm3 6h10m3-2h1"/>'
 };
 const rawIcon=key=>'<svg viewBox="0 0 40 26" width="45" height="30" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">'+(symbols[key]??symbols.paper)+'</svg>';
 function glyph(o){
  return '<span class="jp-stn-art jp-stn-art-'+o.key+'" aria-hidden="true" style="--jp-sample:'+o.color+';--jp-sample-light:'+o.light+';--jp-sample-trim:'+o.trim+'">'+(o.key==='stamp'?esc(o.mark):rawIcon(o.key))+'</span>';
 }
 function sample(game,{piece,set}={}){
  const load=Object.fromEntries(groups.map(g=>[g.key,selected(game,g.key)]));
  if(set)for(const o of all.filter(o=>o.collection===set))load[o.key]=o;
  if(piece)load[piece.key]=piece;
  const {ink:i,stamp:s,folder:f,paper:p,mat:m,tabs:t,scanner:q}=load;
  const vars='--jp-preview-ink:'+i.color+';--jp-preview-folder:'+f.light+';--jp-preview-folder-edge:'+f.edge+';--jp-preview-paper:'+p.light+';--jp-preview-mat:'+m.light+';--jp-preview-mat-trim:'+m.trim+';--jp-preview-tab:'+t.trim+';--jp-preview-stamp:'+s.color+';--jp-preview-scan:'+q.trim+';--jp-preview-scan-ink:'+q.color;
  return '<div class="jp-stn-preview" data-pattern="'+m.pattern+'" style="'+vars+'" aria-label="Sample folder, signature, stamp, paper, tab, mat and scanner"><span class="jp-stn-preview-folder" aria-hidden="true"></span><div class="jp-stn-preview-sheet"><span class="jp-stn-preview-kicker">'+(piece||set?'SAMPLE ONLY':'YOUR DESK')+'</span><strong>Petalbrook</strong><span class="jp-stn-preview-stamp">'+esc(s.label)+'</span><i aria-hidden="true"></i></div><span class="jp-stn-preview-scanner" aria-hidden="true">'+rawIcon('scanner')+'</span></div>';
 }
 const queryKey=s=>String(s??'').trim().normalize('NFD').replace(/\p{M}/gu,'').toLowerCase();
 const filters={view:'shop',group:'all',collection:'all',access:'all',query:'',sort:'featured',page:1};
 function browse(game,f={}){
  const q=queryKey(f.query);let options=all.filter(o=>(!f.group||f.group==='all'||o.key===f.group)&&(!f.collection||f.collection==='all'||o.collection===f.collection)&&
    (f.view!=='shelf'||owned(game,o))&&(!q||queryKey([o.name,group(o.key).title,collection(o.collection)?.name,o.description].join(' ')).includes(q)));
  if(f.access==='available')options=options.filter(o=>owned(game,o)||o.price&&balance(game)>=o.price);
  if(f.access==='locked')options=options.filter(o=>!owned(game,o));
  if(f.access==='equipped')options=options.filter(o=>selected(game,o.key).id===o.id);
  if(f.sort==='low')options.sort((a,b)=>(a.price??0)-(b.price??0)||a.name.localeCompare(b.name));
  if(f.sort==='az')options.sort((a,b)=>a.name.localeCompare(b.name));
  return options;
 }
 const status=(game,o)=>owned(game,o)?selected(game,o.key).id===o.id?'Equipped':'On your shelf':o.price?o.price+' tokens':'Unlocks at '+o.unlock+' accepted dispatch'+(o.unlock===1?'':'es');
 const btn=(action,id,text,kind='secondary',more='')=>'<button type="button" class="'+kind+'" data-shop-action="'+action+'"'+(id?' data-shop-id="'+esc(id)+'"':'')+' '+more+'>'+esc(text)+'</button>';
 function action(game,o,inModal=false){
  const id=uid(o),on=owned(game,o)&&selected(game,o.key).id===o.id;
  if(on)return '<span class="jp-stn-equipped" role="status">Equipped</span>';
  if(owned(game,o))return btn('equip',id,'Equip','primary','aria-label="Equip '+esc(o.name)+'"');
  if(o.price&&balance(game)>=o.price)return btn('buy',id,inModal?'Buy for '+o.price+' tokens':'Buy · '+o.price,'primary','aria-label="Buy '+esc(o.name)+' for '+o.price+' desk tokens"');
  return '<span class="jp-stn-cost">'+(o.price?(o.price-balance(game))+' more tokens needed':esc(status(game,o)))+'</span>';
 }
 const menu=(id,label,rows,val)=>'<label>'+label+'<select id="'+id+'" data-shop-filter>'+rows.map(([k,l])=>'<option value="'+esc(k)+'" '+(k===val?'selected':'')+'>'+esc(l)+'</option>').join('')+'</select></label>';
 function filtersHtml(f){
  return '<form id="jp-stn-search-form" class="jp-stn-filters"><label class="jp-stn-search">Find a supply<input id="jp-stn-query" type="search" maxlength="70" value="'+esc(f.query)+'" placeholder="Try &quot;ribbon&quot; or &quot;scanner&quot;"></label><button class="secondary" type="submit">Search</button>'+
   menu('jp-stn-group','Type',[['all','All supplies'],...groups.map(g=>[g.key,g.title])],f.group)+
   menu('jp-stn-collection','Collection',[['all','All collections'],['bureau','Bureau originals'],...sets.map(s=>[s.id,s.name])],f.collection)+
   menu('jp-stn-access','Show',f.view==='shelf'?[['all','All owned supplies'],['equipped','Equipped']]:[['all','Everything'],['available','Available now'],['locked','Not owned'],['equipped','Equipped']],f.access)+
   menu('jp-stn-sort','Sort',[['featured','By supply type'],['low','Lowest token cost'],['az','Name A–Z']],f.sort)+'</form>';
 }
 function setsHtml(game,active){
  return '<details class="jp-stn-collections" '+(active?'open':'')+'><summary>Browse themed collections <span class="pill">'+sets.length+'</span></summary><div class="jp-stn-sets">'+sets.map(set=>{
   const pieces=all.filter(o=>o.collection===set.id),n=pieces.filter(o=>owned(game,o)).length;
   return '<div class="jp-stn-set" style="--jp-set-light:'+set.palette[0]+';--jp-set-trim:'+set.palette[1]+'"><h4>'+esc(set.name)+'</h4><p>'+esc(set.note)+'</p><small>'+n+' / '+pieces.length+' collected</small><div class="jp-stn-card-actions">'+btn('preview-set',set.id,'Preview look')+btn('browse-set',set.id,'See supplies')+'</div></div>';
  }).join('')+'</div></details>';
 }
 function render(game,_escape,f=filters){
  const result=browse(game,f),pages=Math.max(1,Math.ceil(result.length/pageSize)),page=Math.min(pages,Math.max(1,f.page||1)),items=result.slice((page-1)*pageSize,page*pageSize);
  const n=all.filter(o=>owned(game,o)).length,nx=all.filter(o=>o.unlock>count(game)).sort((a,b)=>a.unlock-b.unlock)[0];
  const equipped=groups.map(g=>{const o=selected(game,g.key);return '<li><span>'+esc(g.title)+'</span><strong>'+esc(o.name)+'</strong></li>';}).join('');
  return '<section class="jp-stationery panel" aria-labelledby="jp-stn-title"><header class="jp-stn-banner"><div><div class="eyebrow">PETALBROOK SUPPLY COUNTER</div><h2 id="jp-stn-title">Stationery shop</h2><p>Collect supplies and put together a desk that feels like yours. Preview any item before spending your desk tokens.</p><div class="jp-stn-wallet" aria-label="Desk token balance"><strong>'+balance(game)+' desk tokens</strong><span>36 starter tokens · +12 per accepted dispatch · No real money</span></div></div>'+sample(game)+'</header>'+
  '<div class="jp-stn-milestone"><strong>'+n+' of '+all.length+' collected</strong><span>'+count(game)+' accepted dispatch'+(count(game)===1?'':'es')+(nx?' · Next free Bureau unlock at '+nx.unlock:' · Bureau originals unlocked')+'</span><progress max="'+all.length+'" value="'+n+'" aria-label="Supplies collected"></progress></div>'+
  '<div class="jp-stn-shopfloor"><nav class="jp-stn-views" aria-label="Shop shelves">'+btn('view','shop','Browse shop',f.view==='shop'?'primary':'secondary','aria-current="'+(f.view==='shop')+'"')+btn('view','shelf','My shelf',f.view==='shelf'?'primary':'secondary','aria-current="'+(f.view==='shelf')+'"')+'</nav>'+
  (f.view==='shelf'?'<div class="jp-stn-current"><h3>Currently on your desk</h3><ul>'+equipped+'</ul><p>Desk tokens: '+earned(game)+' earned and granted · '+spent(game)+' spent. Buying puts an item here; equipping puts it on your desk.</p></div>':setsHtml(game,f.collection!=='all'))+
  filtersHtml(f)+'<div class="jp-stn-results" aria-live="polite"><span>'+result.length+' '+(result.length===1?'supply':'supplies')+(f.view==='shelf'?' on your shelf':'')+'</span>'+(f.query||f.group!=='all'||f.collection!=='all'||f.access!=='all'?btn('clear',null,'Clear filters','text-btn'):'')+'</div>'+
  '<div class="jp-stn-grid">'+(items.length?items.map(o=>'<article class="jp-stn-item">'+glyph(o)+'<div class="jp-stn-item-copy"><small>'+esc(group(o.key).title)+' · '+esc(collection(o.collection)?.name??'Bureau originals')+'</small><h3>'+esc(o.name)+'</h3><p>'+esc(status(game,o))+'</p></div><div class="jp-stn-card-actions">'+btn('preview',uid(o),'Preview','secondary','aria-label="Preview '+esc(o.name)+'"')+action(game,o)+'</div></article>').join(''):'<p class="quiet">No supplies match these filters. Try another word or clear your filters.</p>')+'</div>'+
  (pages>1?'<nav class="jp-stn-pages" aria-label="Shop pages">'+(page>1?btn('page',String(page-1),'Previous page'):'')+'<span>Page '+page+' of '+pages+'</span>'+(page<pages?btn('page',String(page+1),'Next page'):'')+'</nav>':'')+'</div></section>';
 }
 function preview(game,id,openModal,note=''){
  const o=byKey.get(id);if(!o||!openModal)return;
  openModal(o.name,'<div class="jp-stn-modal"><p class="eyebrow">'+esc(group(o.key).title)+' · '+esc(collection(o.collection)?.name??'Bureau originals')+'</p>'+
   sample(game,{piece:o})+'<p>'+esc(details[o.key])+'</p><p><strong>'+esc(status(game,o))+'</strong> · '+balance(game)+' tokens on hand</p>'+
   (note?'<p role="status">'+esc(note)+'</p>':'')+'<div class="jp-stn-card-actions">'+action(game,o,true)+'<button type="button" class="secondary" data-close>Back to shop</button></div></div>','jp-stn-modal-shell');
 }
 function previewSet(game,id,openModal,note=''){
  const set=collection(id);if(!set||!openModal)return;
  const pieces=all.filter(o=>o.collection===id),n=pieces.filter(o=>owned(game,o)).length;
  openModal(set.name,'<div class="jp-stn-modal"><p>'+esc(set.note)+'</p>'+sample(game,{set:id})+
   '<p><strong>'+n+' of '+pieces.length+' collected.</strong> The preview shows the full look. Equipping uses only pieces you already own.</p>'+
   '<ul class="jp-stn-set-list">'+pieces.map(o=>'<li>'+esc(o.name)+' <span>'+esc(status(game,o))+'</span></li>').join('')+'</ul>'+
   (note?'<p role="status">'+esc(note)+'</p>':'')+'<div class="jp-stn-card-actions">'+(n?btn('equip-set',id,'Equip owned pieces','primary'):'')+'<button type="button" class="secondary" data-close>Back to shop</button></div></div>','jp-stn-modal-shell');
 }
 const restore=sel=>typeof document!=='undefined'&&document.querySelector(sel)?.focus({preventScroll:true});
 const resetFilters=()=>Object.assign(filters,{group:'all',collection:'all',access:'all',query:'',sort:'featured',page:1});
 function handle(event,ctx){
  const {game,save,render:refresh,announce,openModal}=ctx;
  const t=event?.target;
  if(event?.type==='submit'&&t?.id==='jp-stn-search-form'){
   event.preventDefault();filters.query=t.querySelector('#jp-stn-query').value.slice(0,70);filters.page=1;refresh?.();restore('#jp-stn-query');return true;
  }
  if(event?.type==='change'&&t?.hasAttribute?.('data-shop-filter')){
   const prop=t.id.slice('jp-stn-'.length);
   if(['group','collection','access','sort'].includes(prop)){filters[prop]=t.value;filters.page=1;refresh?.();restore('#'+t.id);}
   return true;
  }
  if(event?.type!=='click')return false;
  const b=t?.closest?.('button[data-shop-action]');if(!b)return false;
  const name=b.dataset.shopAction,id=b.dataset.shopId;
  const inModal=Boolean(b.closest?.('#modal'));
  if(name==='preview'){preview(game,id,openModal);return true;}
  if(name==='preview-set'){previewSet(game,id,openModal);return true;}
  if(name==='buy'||name==='equip'||name==='equip-set'){
   const o=byKey.get(id),out=name==='buy'?buy(game,id):name==='equip-set'?outfit(game,id):equip(game,id);
   const ok=name==='buy'?out.ok:Boolean(out);
   const note=name==='buy'?out.reason:name==='equip-set'?(ok?out+' owned pieces equipped.':'No owned pieces in this set.'):(ok?o.name+' equipped.':'This item is not available to equip.');
   if(ok){save?.();refresh?.();}
   if(inModal){if(name==='equip-set')previewSet(game,id,openModal,note);else preview(game,id,openModal,note);}
   else if(ok&&o)restore('[data-shop-action="'+(name==='buy'?'equip':'preview')+'"][data-shop-id="'+uid(o)+'"]');
   announce?.(note);return true;
  }
  if(name==='view'&&['shop','shelf'].includes(id)){filters.view=id;resetFilters();refresh?.();restore('[data-shop-action="view"][data-shop-id="'+id+'"]');return true;}
  if(name==='browse-set'&&collection(id)){filters.view='shop';resetFilters();filters.collection=id;refresh?.();restore('#jp-stn-collection');return true;}
  if(name==='clear'){resetFilters();refresh?.();restore('#jp-stn-query');return true;}
  if(name==='page'){
   const n=Number(id);if(Number.isSafeInteger(n)&&n>0){filters.page=n;refresh?.();restore('#jp-stn-query');}
   return true;
  }
  return true;
 }
 return {render,handle,apply,ink,stamp,stampColor,selected,owned,buy,equip,outfit,browse,balance,earned,spent,all,groups,sets,sample};
});
