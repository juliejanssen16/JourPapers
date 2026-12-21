(function(root,factory){
 const api=factory();
 if(typeof module==='object'&&module.exports)module.exports=api;
 else root.JPStickyTabs=api;
})(globalThis,function(){
'use strict';
const max=256;
const token=k=>typeof k==='string'&&k.length<=100&&/^[a-z0-9_-]+$/i.test(k);
const safe=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const arr=x=>Array.isArray(x)?x:[];
const same=(tab,page,line)=>tab.page===page&&tab.line===line;
const key=(page,line)=>page+':'+line;

function index(c){
 const items=new Map();
 function build(pages,reference){
  pages.forEach((p,pageIndex)=>{
   if(!token(p?.id))return;
   arr(p.lines).forEach((l,lineIndex)=>{
    if(!token(l?.key))return;
    items.set(key(p.id,l.key),{
     page:p.id,line:l.key,label:String(l.label??''),value:String(l.value??''),title:String(p.name??'Paper'),
     reference,folder:p.folder,pageNumber:pageIndex+1,lineNumber:lineIndex+1
    });
   });
  });
 }
 build(arr(c?.pages),false);
 build(arr(c?.refs),true);
 return items;
}

function read(c,d){
 const from=index(c), seen=new Set(), out=[];
 for(const raw of arr(d?.stickyTabs).slice(0,max*2)){
  if(!token(raw?.page)||!token(raw?.line))continue;
  const id=key(raw.page,raw.line);
  if(seen.has(id)||!from.has(id))continue;
  seen.add(id);out.push(from.get(id));
  if(out.length>=max)break;
 }
 return out;
}
function serialize(items){return items.map(({page,line})=>({page,line}));}
function toggle(c,d,page,line){
 if(!d||!token(page)||!token(line)||!index(c).has(key(page,line)))return 'missing';
 const items=read(c,d);
 if(items.some(t=>same(t,page,line))){
  d.stickyTabs=serialize(items.filter(t=>!same(t,page,line)));
  return 'removed';
 }
 if(items.length>=max)return 'full';
 d.stickyTabs=serialize(items).concat({page,line});
 return 'added';
}
function remove(c,d,page,line){
 if(!d)return false;
 const items=read(c,d),remaining=items.filter(t=>!same(t,page,line));
 if(items.length===remaining.length)return false;
 d.stickyTabs=serialize(remaining);
 return true;
}
function params(action,page,line){
 return ' data-sticky-action="'+action+'" data-sticky-page="'+safe(page)+'" data-sticky-line="'+safe(line)+'"';
}
function button(c,d,page,line){
 if(!line||page?.kind==='duplicate'||page?.kind==='blank')return '';
 const pageId=page?.src||page?.id;
 if(!token(pageId)||!token(line.key))return '';
 const saved=arr(d?.stickyTabs).some(t=>t?.page===pageId&&t?.line===line.key);
 return '<button type="button" class="jp-sticky-toggle"'+params('toggle',pageId,line.key)+
 ' aria-pressed="'+saved+'" aria-label="Sticky tab: '+safe(line.label)+'" title="Toggle sticky tab">'+
 '<svg aria-hidden="true" focusable="false" width="13" height="13" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"><path d="M4 2h8v12l-4-3-4 3z"/></svg>'+
 '<span>'+(saved?'Tabbed':'Tab')+'</span></button>';
}
const num=n=>String(n).padStart(2,'0');
function tray(c,d){
 const items=read(c,d);
 return '<details class="jp-sticky-tray" open><summary><span>Sticky tabs</span><span class="jp-sticky-count" aria-label="'+items.length+' bookmarked lines">'+items.length+'</span></summary>'+
 '<div class="jp-sticky-tray-body">'+(items.length?
 '<p class="quiet">Reference these lines while you write. Sticky tabs don’t count as errors or add anything to the scan.</p><ol class="jp-sticky-list" aria-label="Bookmarked evidence">'+items.map(t=>
  '<li><p class="jp-sticky-cite">'+(t.reference?safe(t.folder??'Desk reference'):'Page '+num(t.pageNumber))+' · Line '+num(t.lineNumber)+'<br>'+safe(t.title)+'</p>'+
  '<p class="jp-sticky-value"><strong>'+safe(t.label)+'</strong><span>'+safe(t.value)+'</span></p><div class="jp-sticky-actions">'+
  '<button type="button" class="tiny"'+params('jump',t.page,t.line)+' aria-label="Open bookmarked '+safe(t.label)+'">Open line</button>'+
  '<button type="button" class="tiny"'+params('remove',t.page,t.line)+' aria-label="Remove sticky tab for '+safe(t.label)+'">Remove tab</button></div></li>'
 ).join('')+'</ol>':
 '<p class="quiet jp-sticky-empty">No bookmarks yet. Choose <strong>Tab</strong> next to any useful line in a case document or desk reference. It will show here when you write your report.</p>')+'</div></details>';
}
return {read,toggle,remove,button,tray};
});
