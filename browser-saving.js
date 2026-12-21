(() => {
  'use strict';
  const key='jourpapers-browser-saving-v1';
  const sanitize=v=>v==='allow'||v==='deny'?v:null;
  function persisted(){try{return {ok:true,value:sanitize(localStorage.getItem(key))}}catch{return {ok:false,value:null}}}
  let choice=persisted().value, dismissed=false;
  function allowed(){
    const current=persisted();
    return current.ok&&current.value==='allow';
  }
  window.JPPrivacy={allowed};

  const dlg=document.getElementById('jp-saving-dialog'), button=document.getElementById('jp-saving-toggle');
  const intro=document.getElementById('jp-saving-intro'), regular=document.getElementById('jp-saving-options');
  const alert=document.getElementById('jp-saving-status');
  const stateLabel=document.getElementById('jp-saving-state');
  if(!dlg||!button)return;

  function redraw(){
    const on=allowed();
    button.textContent=on?'Opt out of saving':'Opt in to saving';
    button.setAttribute('data-saving',on?'on':'off');
    stateLabel.textContent=on?'Browser saving on':'Browser saving off';
  }
  function show(first){
    intro.hidden=!first;regular.hidden=first;
    if(!dlg.open)dlg.showModal();
  }
  function updateChoice(next,mode){
    const was=allowed();
    try {localStorage.setItem(key,next);choice=next;}
    catch {choice=next;dismissed=true;}
    const now=allowed();redraw();
    if(was!==now)window.dispatchEvent(new CustomEvent('jp-saving-change',{detail:{enabled:now,restore:now&&mode==='restore',external:false}}));
    alert.textContent=now?'Browser saving is on.':next==='allow'?'Your browser blocked saving. You can still play in this tab.':'Saving is off. Any existing save stays in this browser.';
    if(dlg.open)dlg.close();
    button.focus({preventScroll:true});
  }
  button.addEventListener('click',()=>{if(allowed())updateChoice('deny','keep');else show(!choice&&!dismissed)});
  dlg.addEventListener('click',e=>{
    const action=e.target.closest('button')?.dataset.saveChoice;
    if(action==='restore'||action==='keep')updateChoice('allow',action);
    else if(action==='deny')updateChoice('deny','keep');
    else if(action==='cancel')dlg.close();
  });
  dlg.addEventListener('cancel',()=>{dismissed=true});
  window.addEventListener('storage',e=>{
    if(e.key!==key&&e.key!==null)return;
    const was=choice==='allow';choice=persisted().value;
    const now=allowed();redraw();
    if(was!==now)window.dispatchEvent(new CustomEvent('jp-saving-change',{detail:{enabled:now,restore:now,external:true}}));
    if(choice&&dlg.open)dlg.close();
  });
  redraw();
  if(!choice)show(true);
})();
