(() => {
  'use strict';
  // Keep the native anchor as a fallback and animate only this control.
  document.querySelector('.jp-footer-top[href="#jp-top"]')?.addEventListener('click',e=>{
    if(e.defaultPrevented||e.button!==0||e.altKey||e.ctrlKey||e.metaKey||e.shiftKey)return;
    const top=document.querySelector('#jp-top .brand');
    if(!top||typeof window.scrollTo!=='function')return;
    e.preventDefault();
    if(window.JPMotion){window.JPMotion.top(top);return;}
    top.focus({preventScroll:true});
    const reduced=window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({top:0,behavior:reduced?'instant':'smooth'});
  });
  // Reuse the existing disclaimer and bring the existing opt-in control into view.
  document.getElementById('jp-footer-disclaimer')?.addEventListener('click',()=>{
    document.getElementById('open-jp-disclaimer')?.click();
  });
  document.getElementById('jp-footer-saving')?.addEventListener('click',e=>{
    const button=document.getElementById('jp-saving-toggle');
    if(!button)return;
    e.preventDefault();
    if(window.JPMotion){window.JPMotion.to(button,'center',true);return;}
    button.focus({preventScroll:true});
    button.scrollIntoView({block:'center'});
  });
})();
