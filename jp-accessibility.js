(() => {
 'use strict';
 for(const name of ['accessibility','progress']){
  const toggle=document.getElementById('jp-'+name+'-toggle'),options=document.getElementById('jp-'+name+'-options');
  if(!toggle||!options)continue;
  const root=toggle.closest('.jp-accessibility');
  function setOpen(open){
   toggle.setAttribute('aria-expanded',String(open));
   options.hidden=!open;
  }
  toggle.addEventListener('click',()=>setOpen(options.hidden));
  options.addEventListener('click',e=>{
   if(e.target.closest('button'))queueMicrotask(()=>{
    if(name==='progress'&&options.contains(document.activeElement))toggle.focus({preventScroll:true});
    setOpen(false);
   });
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
 }
})();
