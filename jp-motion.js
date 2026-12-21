/* Presentation only. Set focus without a jump, then let the browser ease the scroll. */
(() => {
  'use strict';
  const reduce=window.matchMedia?.('(prefers-reduced-motion: reduce)');
  const active=new Map();
  const allowed=()=>!reduce?.matches&&!document.body?.matches('.focus-mode, .focus-bureau');
  const behavior=()=>allowed()?'smooth':'instant';
  const focus=node=>node?.focus({preventScroll:true});
  const top=(node)=>{focus(node);window.scrollTo({top:0,behavior:behavior()});};
  const to=(node,block='nearest',moveFocus=false)=>{
    if(!node)return;
    if(moveFocus)focus(node);
    node.scrollIntoView({block,inline:'nearest',behavior:behavior()});
  };
  function reveal(node,kind='panel'){
    if(!node)return;
    active.get(node)?.cancel();
    if(!allowed()||typeof node.animate!=='function')return;
    const run=node.animate([
      {opacity:kind==='paper'?.82:.87,transform:kind==='paper'?'translateX(5px)':'translateY(4px)'},
      {opacity:1,transform:'none'}
    ],{duration:kind==='paper'?270:310,easing:'cubic-bezier(.22,.71,.24,1)'});
    active.set(node,run);
    const cleanup=()=>{if(active.get(node)===run)active.delete(node);};
    run.addEventListener('finish',cleanup,{once:true});
    run.addEventListener('cancel',cleanup,{once:true});
  }
  function stopIfQuiet(){if(!allowed())for(const run of active.values())run.cancel();}
  reduce?.addEventListener?.('change',stopIfQuiet);
  document.addEventListener('change',e=>{if(e.target.matches?.('[data-pref="focus"],[data-setting="focus"]'))queueMicrotask(stopIfQuiet);});
  document.addEventListener('click',e=>{
    if(e.defaultPrevented||e.button!==0||e.altKey||e.ctrlKey||e.metaKey||e.shiftKey)return;
    const a=e.target.closest?.(':is(.guide-index,.guide-shortcuts) a[href^="#guide-"]');
    const hash=a?.getAttribute('href');
    if(!hash)return;
    const node=document.getElementById(hash.slice(1));
    if(!node)return;
    e.preventDefault();
    if(location.hash!==hash)history.pushState(null,'',hash);
    node.setAttribute('tabindex','-1');
    to(node,'start',true);
  });
  window.JPMotion={behavior,focus,top,to,reveal};
})();
