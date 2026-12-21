(() => {
  'use strict';
  // Reuse the existing disclaimer and bring the existing opt-in control into view.
  document.getElementById('jp-footer-disclaimer')?.addEventListener('click',()=>{
    document.getElementById('open-jp-disclaimer')?.click();
  });
  document.getElementById('jp-footer-saving')?.addEventListener('click',e=>{
    const button=document.getElementById('jp-saving-toggle');
    if(!button)return;
    e.preventDefault();
    button.focus({preventScroll:true});
    button.scrollIntoView({block:'center'});
  });
})();
