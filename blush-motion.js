/* Presentation only. Never accesses case, draft, or save data. */
(() => {
  'use strict';
  const lowMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const active = new Set();
  const el = (s) => document.querySelector(s);
  const allow = () => !lowMotion.matches && !document.body?.classList.contains('focus-bureau');
  const animate = (element, frames, options, done) => {
    if (!element || !allow() || typeof element.animate !== 'function') {done?.();return;}
    const run = element.animate(frames,{easing:'cubic-bezier(.22,.71,.24,1)',...options});
    active.add(run);
    const deactivate=()=>{active.delete(run);done?.()};
    run.addEventListener('finish',deactivate,{once:true});
    run.addEventListener('cancel',deactivate,{once:true});
  };
  lowMotion.addEventListener?.('change',()=>{if(lowMotion.matches)for(const run of active)run.cancel()});
  const settle = (target, amount=5, ms=355, sideways=0) => animate(target,[
    {opacity:.82,transform:'translate('+sideways+'px,'+amount+'px)'},
    {opacity:1,transform:'translate(0,0)'}
  ],{duration:ms});
  const flecks=[
    [-30,-14,-34,6,'#dc9fbe',0],
    [24,-25,59,7,'#c38fb5',43],
    [39,5,71,6,'#e7a5c1',25],
    [-12,-34,-62,5,'#c990b6',82],
    [-42,15,-74,5,'#e7a9c7',105],
  ];
  function flourish(target,variant='small'){
    if(!target||!allow())return;
    // Replace any earlier linger when the same action is clicked repeatedly.
    target.querySelector(':scope > .blush-flourish')?.remove();
    const nest=document.createElement('span');
    nest.className='blush-flourish';nest.setAttribute('aria-hidden','true');
    target.classList.add('motion-nest');
    target.append(nest);
    const choose=variant==='receipt'?flecks:flecks.slice(0,variant==='scan'?3:2);
    let remaining=choose.length;
    const finish=()=>{if(--remaining===0)nest.remove()};
    for(const [x,y,turn,size,color,delay] of choose){
      const f=document.createElement('i');
      const heart=variant==='receipt'&&size===7;
      f.className='blush-fleck'+(heart?' heart':'');
      f.style.setProperty('--sz',size+'px');f.style.setProperty('--tint',color);
      f.style.setProperty('--lx',variant==='receipt'?'82%':'73%');
      f.style.setProperty('--ly',variant==='receipt'?'29%':'50%');
      nest.append(f);
      animate(f,[
        {opacity:0,transform:'translate(-50%,-50%) scale(.55) rotate('+ (heart?45:0)+'deg)'},
        {opacity:.76,transform:'translate('+(x*.43)+'px,'+(y*.49)+'px) scale(1) rotate('+(heart?48:turn*.5)+'deg)',offset:.27},
        {opacity:.38,transform:'translate('+(x*.78)+'px,'+(y*.93)+'px) scale(.91) rotate('+(heart?52:turn*.84)+'deg)',offset:.61},
        {opacity:0,transform:'translate('+x+'px,'+(y+11)+'px) scale(.65) rotate('+(heart?60:turn)+'deg)'}
      ],{duration:variant==='receipt'?910:660,delay},finish);
    }
  }
  document.addEventListener('click', event => {
    const button = event.target.closest('button');
    if (!button || !allow()) return;
    if (button.matches('[data-case], #addIntake')) {
      settle(el('#workhead .case-head'),5,365);
      settle(el('#screen .stage'),6,410);
      animate(el('.tray-folder.active .folder-glyph'),[
        {transform:'translateY(0) rotate(0)'},
        {transform:'translateY(-3px) rotate(-8deg)',offset:.44},
        {transform:'translateY(0) rotate(0)'}
      ],{duration:420});
    } else if (button.matches('[data-step], #compareOpen, #compareClose, [data-page]')) {
      settle(el('#screen .stage'),4,345);
    } else if (button.id === 'loadScanner' && el('.scan-ready')) {
      const slot=el('.scanner-slot');
      animate(el('.scanner-sheet'),[
        {transform:'translateY(-13px) rotate(-3deg)'},
        {transform:'translateY(7px) rotate(-2deg)',offset:.61},
        {transform:'translateY(0) rotate(-2deg)'}
      ],{duration:625});
      slot?.classList.add('soft-scan');
      slot?.addEventListener('animationend',()=>slot.classList.remove('soft-scan'),{once:true});
      flourish(el('.scanner-unit'),'scan');
    } else if (button.id === 'sendPacket' && el('dialog[open] .receipt-stamp')) {
      flourish(el('.receipt'),'receipt');
    } else if (button.matches('[data-tidy]')) {
      settle(el('.desk-clean .quiet'),2,360);
      flourish(el('.desk-clean .desk-mat'));
    } else if (button.id==='verifySheet' && el('#verifyStatus')?.textContent.startsWith('All worksheet fields checked')) {
      flourish(el('#verifyStatus'));
    }
  });
  document.addEventListener('change',event=>{
    if(event.target.id==='docPage')settle(el('.bureau-paper'),4,390,5);
    if(document.body?.classList.contains('focus-bureau'))for(const run of active)run.cancel();
  });
  document.addEventListener('submit', event=>{
    if(event.target.id!=='markForm'||!allow())return;
    const key=event.target.dataset.line;
    if(!key)return;
    const mark=Array.from(document.querySelectorAll('.pin-card [data-jump]')).find(x=>x.dataset.jump===key)?.closest('.pin-card');
    animate(mark,[
      {opacity:.78,transform:'translateX(5px)',boxShadow:'0 0 0 3px #f2cee4'},
      {opacity:1,transform:'translateX(0)',boxShadow:'0 0 0 0 transparent'}
    ],{duration:430});
    flourish(mark);
  });
  if(typeof MutationObserver!=='undefined'&&el('#screen')){
    const signedBefore=new WeakSet();
    new MutationObserver(records=>{
      for(const entry of records){
        const pill=entry.target;
        if(!pill.matches?.('[data-ink-status]'))continue;
        if(!pill.textContent.startsWith('✓ ')){signedBefore.delete(pill);continue}
        if(signedBefore.has(pill))continue;
        signedBefore.add(pill);
        flourish(pill.closest('.signature-header'));
      }
    }).observe(el('#screen'),{childList:true,subtree:true});
  }
})();
