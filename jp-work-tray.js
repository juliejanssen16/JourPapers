(() => {
  'use strict';
  const tray=document.getElementById('jp-work-tray');
  const grid=document.getElementById('deskGrid');
  const shortcut=grid?.querySelector('.jp-tray-shortcuts');
  const specialist=document.getElementById('jp-open-specialists');
  if(!tray||!grid||!shortcut||!specialist)return;
  const wide=window.matchMedia('(min-width:701px)');
  shortcut.querySelector('[data-jp-tray-jump]').addEventListener('click',()=>{
    const target=wide.matches?grid:tray;
    if(wide.matches)grid.tabIndex=-1;
    if(window.JPMotion)window.JPMotion.to(target,'start',true);
    else {target.focus({preventScroll:true});target.scrollIntoView({block:'start'});}
  });
  let frame=0;
  function refresh(){
    frame=0;
    const rect=tray.getBoundingClientRect(), button=specialist.getBoundingClientRect(), desk=grid.getBoundingClientRect();
    const fallback=wide.matches&&!grid.hidden&&desk.bottom>110&&desk.top<0&&button.top<8;
    if(fallback){
      shortcut.style.setProperty('--jp-tray-left',rect.left+'px');
      shortcut.style.setProperty('--jp-tray-width',rect.width+'px');
    }
    shortcut.classList.toggle('jp-tray-fallback',fallback);
  }
  function schedule(){if(!frame)frame=requestAnimationFrame(refresh);}
  window.addEventListener('scroll',schedule,{passive:true});
  window.addEventListener('resize',schedule,{passive:true});
  new MutationObserver(schedule).observe(grid,{attributes:true,attributeFilter:['hidden']});
  if('ResizeObserver' in window)new ResizeObserver(schedule).observe(grid);
  schedule();
})();
