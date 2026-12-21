(() => {
 'use strict';
 const toggle=document.getElementById('jp-accessibility-toggle'),options=document.getElementById('jp-accessibility-options');
 if(!toggle||!options)return;
 const root=toggle.closest('.jp-accessibility');
 function setOpen(open){
  toggle.setAttribute('aria-expanded',String(open));
  options.hidden=!open;
 }
 toggle.addEventListener('click',()=>setOpen(options.hidden));
 options.addEventListener('click',e=>{
  if(e.target.closest('button'))queueMicrotask(()=>setOpen(false));
 });
 document.addEventListener('click',e=>{
  if(!options.hidden&&!root.contains(e.target))setOpen(false);
 });
 document.addEventListener('focusin',e=>{
  if(!options.hidden&&!root.contains(e.target))setOpen(false);
 });
 document.addEventListener('keydown',e=>{
  if(e.key!=='Escape'||options.hidden)return;
  e.preventDefault();
  setOpen(false);
  toggle.focus({preventScroll:true});
 });
})();
