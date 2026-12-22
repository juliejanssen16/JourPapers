'use strict';
const $=s=>document.querySelector(s), JP=window.JP, saveKey='jourpapers-save-v1';
const esc=x=>String(x??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
const read=(fallback=JP.defaults())=>{if(!window.JPPrivacy?.allowed())return fallback;try{const q=JSON.parse(localStorage.getItem(saveKey));if(q?.v===1&&Array.isArray(q.log)&&Number.isSafeInteger(q.shift)&&q.shift>=0)return {...JP.defaults(),...q,clinicalFromShift:Number.isSafeInteger(q.clinicalFromShift)&&q.clinicalFromShift>=0?q.clinicalFromShift:q.shift+1,prefs:{...JP.defaults().prefs,...q.prefs}}}catch{}return fallback};
let state=read(), doc='form', view='desk', archiveFilter='all', feedbackKey='', hintKey='', canSave=true, audio;
const Worked=window.JPWorkedReview;let workedContext=null;
const stampName=s=>s==='approve'?'Approve':'Return';
const caseAt=(s,i)=>JP.makeCase(s,i,s>=state.clinicalFromShift);
const current=()=>caseAt(state.shift,Math.min(state.index,5));
const draft=c=>state.drafts[c.key]??(state.drafts[c.key]={marks:[],stamp:'',note:''});
function save(write=true){const footer=$('#classicSaveMessage');if(!window.JPPrivacy?.allowed()){footer.textContent='Saving off. New progress stays in this tab.';return}if(!write){footer.textContent='Browser saving on.';return}try{localStorage.setItem(saveKey,JSON.stringify(state));canSave=true;footer.textContent='Progress autosaves in this browser.'}catch{canSave=false;$('#classicSaveMessage').textContent='Browser storage is unavailable. Progress lasts until this tab closes.'}}
function announce(t){$('#announcement').textContent=t}
function prefs(){for(const [k,cls] of [['focus','focus-mode'],['contrast','contrast'],['large','large-text']])document.body.classList.toggle(cls,state.prefs[k])}
function sound(){
 if(!state.prefs.sound)return;
 try{const A=window.AudioContext||window.webkitAudioContext;if(!A)return;audio??=new A();if(audio.state==='suspended')audio.resume().catch(()=>{});const t=audio.currentTime, o=audio.createOscillator(), g=audio.createGain();o.type='triangle';o.frequency.setValueAtTime(165,t);o.frequency.exponentialRampToValueAtTime(62,t+.105);g.gain.setValueAtTime(.052,t);g.gain.exponentialRampToValueAtTime(.001,t+.13);o.connect(g);g.connect(audio.destination);o.start(t);o.stop(t+.14)}catch{}
}
const firstTry=()=>state.log.filter(x=>x.tries===1).length;
function shiftLabel(){return (state.shift>=state.clinicalFromShift?JP.clinicalShiftNames:JP.shiftNames)[state.shift]??'Open desk';}
function render(){
 prefs();
 $('#desk').hidden=view!=='desk';$('#welcome').hidden=view!=='desk';$('#archive').hidden=view!=='archive';
 $('#navDesk').toggleAttribute('aria-current',view==='desk');$('#navArchive').toggleAttribute('aria-current',view==='archive');
 if(view==='desk')$('#navDesk').setAttribute('aria-current','page');else $('#navArchive').setAttribute('aria-current','page');
 $('#archiveCount').textContent=state.log.length;
 if(view==='desk')renderDesk();else renderArchive();
}
function renderDesk(){
 const c=current(), ds=state.index,d=draft(c), active=state.index<6,
 count=state.log.filter(x=>x.shift===state.shift).length;
 $('#shiftPill').textContent='Shift '+(state.shift+1)+' · '+shiftLabel();
 $('#deskStats').innerHTML='<span class="pill">'+count+' / 6 filed</span><span class="pill">Best streak: '+state.best+'</span><span class="pill">No timer</span>';
 $('#trayCount').textContent=6-count+' left';
 $('#queue').innerHTML=Array.from({length:6},(_,i)=>{const a=caseAt(state.shift,i),done=state.log.some(x=>x.key===a.key),st=state.reviews[a.key];return '<button class="queue-item '+(done?'done':'')+'" data-queue="'+i+'"'+(active&&i===ds?' aria-current="true"':'')+'><span class="mini-icon" aria-hidden="true">'+(done?'✓':a.m.icon)+'</span><span><strong>'+esc(a.m.type)+'</strong><small>'+a.number+' · '+(done?'Filed':i===ds?(st?.correct?'Ready to file':'On desk'):'Waiting')+'</small></span></button>';}).join('');
 if(!active){shiftEnd();return}
 const a=state.reviews[c.key], marks=d.marks, rules=JP.rules(c);
 $('#work').innerHTML='<article class="panel"><div class="work-head"><div><div class="eyebrow">'+esc(c.m.desk.toUpperCase())+' · '+c.number+'</div><h3>'+esc(c.m.type)+'</h3></div><span class="pill">Case '+(ds+1)+' of 6</span></div><div class="tabs" role="tablist" aria-label="Case documents">'+[['form','Application'],['ref',c.m.tab],['both','Compare']].map(([key,title])=>'<button class="tab" id="tab-'+key+'" data-doc="'+key+'" role="tab" tabindex="'+(doc===key?'0':'-1')+'" aria-controls="document" aria-selected="'+(doc===key)+'">'+esc(title)+'</button>').join('')+'</div><div class="mat'+(doc==='both'?' duo':'')+'" id="document" role="tabpanel" aria-labelledby="tab-'+doc+'">'+(doc==='both'?paper(c,d,false)+paper(c,d,true):paper(c,d,doc==='ref'))+'</div>'+(a&&feedbackKey===c.key?review(c,a):'')+'</article>';
 const openRules=new Set([...document.querySelectorAll('.rules details[open]')].map(e=>e.dataset.rule));
 $('#tools').innerHTML='<section class="panel station"><div class="eyebrow">INK & PAPER</div><h3>Stamp station</h3><fieldset class="checklist" '+(a?.correct?'disabled':'')+'><legend>Mark only what’s wrong</legend><p class="jp-choice-help">Compare the submitted form with the official reference. Tick a rule only if the submitted form fails it; leave correct details unchecked.</p>'+rules.map(x=>'<label><input type="checkbox" data-mark="'+x.key+'" '+(marks.includes(x.key)?'checked':'')+'><span>'+esc(x.label)+'</span></label>').join('')+'</fieldset><div class="jp-choice-help"><strong>APPROVE</strong> — no genuine discrepancies.<br><strong>RETURN</strong> — one or more details need correction. Both stamps are checked before the record is filed.</div><div class="stamp-row">'+['approve','return'].map(x=>'<button class="stamp" data-value="'+x+'" aria-pressed="'+(d.stamp===x)+'" '+(a?.correct?'disabled':'')+'>'+x.toUpperCase()+'</button>').join('')+'</div><button class="primary full" id="submitCase" '+(!d.stamp?'disabled':'')+'>'+(a?.correct?'File & continue':'Check paperwork')+'</button><p>'+(a?.correct?'Verified. File the document when you’re ready.':'Approve clean forms. Return forms with any marked issue.')+'</p>'+(a?.correct?'':'<button class="text-btn" id="hintButton">'+(hintKey===c.key?'Hide hint':'Need a hint?')+'</button>')+(hintKey===c.key&&!a?.correct?'<div class="hint"><strong>Clerk’s hint:</strong> '+esc(hint(c))+'</div>':'')+'</section><section class="panel rules"><div class="eyebrow">QUICK REFERENCE</div><h3>Office rules</h3>'+rules.map(x=>'<details data-rule="'+x.key+'" '+(openRules.has(x.key)?'open':'')+'><summary>'+esc(x.label)+'</summary><p>'+esc(x.rule)+'</p></details>').join('')+'</section><section class="panel notes"><label for="notes"><strong>Case notes</strong></label><textarea id="notes" placeholder="A little note to yourself…" maxlength="1200">'+esc(d.note)+'</textarea><p>Optional. Saved with the case.</p></section>';
}
function paper(c,d,reference){
 const f=c.form,r=c.reference,m=c.m;
 const rows=reference?[[m.refName,r.name],[m.idLabel,r.id],['Window opens',JP.fmt(r.dayFrom)],['Window closes',JP.fmt(r.dayTo)],[m.refDetail,r.detail],[m.refAmount,r.amount],[m.attachment,'Required']]:[[c.clinical?'Client or participant name':'Applicant name',f.name],[m.idLabel,f.id],['Request date',JP.fmt(f.day)],[m.detailLabel,f.detail],[m.amountLabel,f.amount],[m.attachment,f.signed?'On file':'Not attached']];
 return '<div class="paper '+(reference?'reference':'')+'"><div class="paper-top"><span class="paper-seal" aria-hidden="true">'+m.icon+'</span><div><div class="eyebrow">'+(reference?'OFFICIAL RECORD':c.clinical?'PETALBROOK PSYCHOLOGY OFFICE':'PETALBROOK CIVIC OFFICE')+'</div><h4>'+esc(reference?m.tab:m.form)+'</h4></div></div><dl>'+rows.map(([k,v])=>'<div class="field"><dt>'+esc(k)+'</dt><dd>'+esc(v)+'</dd></div>').join('')+'</dl><p class="paper-foot">'+esc(reference?m.example:c.annotation)+'</p>'+(!reference&&d.stamp?'<span class="doc-stamp">'+(d.stamp==='approve'?'APPROVE':'RETURN')+(state.reviews[c.key]?.correct?' ✓':'')+'</span>':'')+'</div>';
}
function hint(c){
 const one=JP.rules(c).find(x=>x.broken);
 if(!one)return 'Try comparing the name and ID character by character, then check the dates and allowance. An exact boundary date or quantity is allowed.';
 const tips={name:'Compare the applicant’s full name with the registry.',id:'Look at the last digit of the identification number.',date:'Place the request date between the two registry dates. Remember that both endpoints count.',attach:'Check whether the required attachment is recorded on the form.',qty:'Compare how many were requested with how many the registry allows.',detail:'Compare the assigned '+c.m.detailLabel.toLowerCase()+' on both pages.'};return tips[one.key];
}
function review(c,a){
 const rr=JP.rules(c), by=k=>rr.find(x=>x.key===k), g=a.grade;
 return '<section class="review '+(a.correct?'good':'')+'" id="review" tabindex="-1"><h3>'+(a.correct?'Ready for the filing cabinet':'A note from your supervisor')+'</h3><p>'+(a.correct?'Your stamp and issue list both match the paperwork.':'You can revise this case without losing progress. Here’s what to revisit:')+'</p>'+
 (a.correct?(g.expected.length?'<ul>'+g.expected.map(k=>'<li>'+esc(by(k).label)+' · '+esc(by(k).detail)+'</li>').join('')+'</ul>':'<p>All six rules passed.</p>'):'<ul>'+(a.stamp!==g.wanted?'<li>Expected stamp: <strong>'+stampName(g.wanted)+'</strong>.</li>':'')+g.missed.map(k=>'<li>Missed: <strong>'+esc(by(k).label)+'</strong>. '+esc(by(k).detail)+'</li>').join('')+g.extra.map(k=>'<li>Not an issue: <strong>'+esc(by(k).label)+'</strong>. '+esc(by(k).detail)+'</li>').join('')+'</ul>')+
 '<div class="review-actions">'+(a.correct?'<button class="primary" data-file>File & continue</button>':'<button class="secondary" id="revise">Back to stamp station</button>')+'</div></section>';
}
function shiftEnd(){
 const cases=state.log.filter(x=>x.shift===state.shift), clean=cases.filter(x=>x.tries===1).length;
 $('#work').innerHTML='<section class="panel empty" id="shiftEnd" tabindex="-1"><div class="eyebrow">TRAY CLEARED</div><h3>'+esc(shiftLabel())+' complete</h3><p>All six forms are filed. You got '+clean+' right on the first review.'+(state.shift===3?' You’ve finished all four story shifts. The open desk is available whenever you want more paperwork.':'')+'</p><div class="review-actions"><button class="primary" id="nextShift">'+(state.shift>=3?'Open the next tray':'Start shift '+(state.shift+2))+'</button><button class="secondary" data-view="archive">Browse archive</button></div></section>';
 $('#tools').innerHTML='<section class="panel notes"><div class="eyebrow">OFF THE CLOCK</div><h3>Time for tea</h3><p>No timer, no deadlines. Check Browser saving above to see whether this desk will keep your progress.</p></section>';
}
function renderArchive(){
 const badges=[['❀','First stamp','File your first case.',state.log.length>0],['♧','Clear tray','File your first six cases.',state.log.length>=6],['▤','Eagle eye','Get three cases right first try in a row.',state.best>=3],['⌂','Town clerk','Finish all 24 story cases.',state.log.length>=24]];
 const list=state.log.slice().reverse().filter(e=>archiveFilter==='all'||e.stamp===archiveFilter);
 $('#archive').innerHTML='<div class="archive-shell"><section class="panel archive-head"><div class="eyebrow">PETALBROOK · RECORDS ROOM</div><h2>The filing cabinet</h2><p>'+state.log.length+' filed · '+firstTry()+' right first try · Best streak '+state.best+'</p><div class="badge-row">'+badges.map(([icon,name,desc,on])=>'<div class="badge '+(on?'':'locked')+'"><strong>'+icon+' '+esc(name)+'</strong><small>'+esc(desc)+'</small><small>'+ (on?'Earned':'Locked')+'</small></div>').join('')+'</div></section><section class="panel log"><div class="section-top"><div><div class="eyebrow">PAST CASES</div><h3>Filed documents</h3></div><label>Show <select id="archiveFilter">'+[['all','All stamps'],['approve','Approved'],['return','Returned']].map(([k,txt])=>'<option value="'+k+'" '+(archiveFilter===k?'selected':'')+'>'+txt+'</option>').join('')+'</select></label></div>'+
 (list.length?list.map(e=>{const [s,i]=e.key.split('-').map(Number),c=caseAt(s,i);return '<details><summary><strong>'+esc(c.number+' · '+c.m.type)+'</strong> <span class="pill">'+stampName(e.stamp)+'</span></summary><p>'+esc(c.form.name)+' · Shift '+(e.shift+1)+' · '+e.tries+' '+(e.tries===1?'review':'reviews')+'</p><p>'+ (e.issues.length?'Issues: '+esc(e.issues.map(k=>JP.rules(c).find(r=>r.key===k)?.label).join(', ')):'All checks passed.')+'</p>'+(e.note?'<p><strong>Notes:</strong> '+esc(e.note)+'</p>':'')+Worked.button('classic:'+e.key)+'</details>'}).join(''):'<p class="log-none">'+(state.log.length?'No filed cases match this filter.':'Your first filed case will appear here.')+'</p>')+'</section></div>';
}
function openModal(title,body){
 $('#modal').innerHTML='<div class="dialog-head"><h2 id="modalTitle">'+esc(title)+'</h2><button data-close aria-label="Close dialog">×</button></div>'+body;
 if(!$('#modal').open)$('#modal').showModal();
}
function handbook(){openModal('Desk handbook','<p>Welcome to Petalbrook’s fictional psychology office. New shifts cover intake, referrals, consent and programme records. Earlier shifts keep their original paperwork.</p><dl class="handbook"><dt>Read</dt><dd>Open the application and its registry entry, or use Compare to see both.</dd><dt>Mark</dt><dd>Tick a box only when a rule is broken. For a clean form, leave all six boxes blank.</dd><dt>Check and file</dt><dd>Use Approve for paperwork with no issues or Return for paperwork with any issue. Check your choices first, then file when verified. A mistake just gives you another try.</dd><dt>Take a break</dt><dd>There’s no timer. Your draft, notes and progress save in this browser.</dd></dl><p><strong>Shortcuts:</strong> <kbd>1</kbd> Application · <kbd>2</kbd> Registry · <kbd>3</kbd> Compare · <kbd>[</kbd> Approve · <kbd>]</kbd> Return. The document tabs also support arrow keys.</p>')}
function settings(){openModal('Desk settings','<div class="settings-grid">'+[['sound','Stamp sound','A soft tap when stamping or filing. Off by default.'],['focus','Focus mode','Hide the illustrated header and pocket guide.'],['contrast','Stronger contrast','Darker text and borders.'],['large','Larger text','Increase reading size and document labels.'],['keys','Keyboard shortcuts','Use the number and bracket keys to switch documents or choose stamps.']].map(([k,title,desc])=>'<label><input type="checkbox" data-pref="'+k+'" '+(state.prefs[k]?'checked':'')+'><span><strong>'+title+'</strong><small>'+desc+'</small></span></label>').join('')+'</div><button class="secondary" id="resetAsk">Reset progress…</button>')}
function setView(v){const changed=view!==v;view=v;render();const pane=$('#'+v);if(changed)window.JPMotion.reveal(pane);window.JPMotion.top(pane)}
function setDoc(k,focus=false){const changed=doc!==k;doc=k;renderDesk();if(changed)window.JPMotion.reveal($('#document'),'paper');if(focus)window.JPMotion.to($('#tab-'+k),'nearest',true);announce(k==='form'?'Application shown':k==='ref'?'Registry shown':'Comparison shown')}
function setStamp(k){const c=current(),d=draft(c);if(state.index>=6||state.reviews[c.key]?.correct)return;d.stamp=k;feedbackKey='';save();sound();renderDesk();$('.stamp[data-value="'+k+'"]')?.focus();announce(stampName(k)+' stamp selected')}
function check(){
 if(state.index>=6)return;
 const c=current(),d=draft(c);if(!d.stamp)return;
 if(state.reviews[c.key]?.correct){file();return}
 const grade=JP.grade(c,d.stamp,d.marks), old=state.reviews[c.key];
 state.reviews[c.key]={grade,correct:grade.correct,tries:(old?.tries??0)+1,stamp:d.stamp};
 feedbackKey=c.key;save();renderDesk();window.JPMotion.reveal($('#review'));window.JPMotion.to($('#review'),'nearest',true);announce(grade.correct?'Ready to file.':'Review the supervisor’s notes.');
}
function file(){
 if(state.index>=6)return;
 const c=current(),d=draft(c),a=state.reviews[c.key];if(!a?.correct||state.log.some(x=>x.key===c.key))return;
 state.streak=a.tries===1?state.streak+1:0;state.best=Math.max(state.streak,state.best);
 state.log.push({key:c.key,shift:c.shift,stamp:d.stamp,issues:a.grade.expected,tries:a.tries,note:d.note});
 delete state.drafts[c.key];delete state.reviews[c.key];
 state.index++;doc='form';hintKey='';feedbackKey='';sound();save();render();const e=state.index<6?$('#tab-form'):$('#shiftEnd');window.JPMotion.reveal($('#work .panel'));window.JPMotion.to(e,'nearest',true);announce(c.number+' filed. '+(state.index===6?'Tray complete.':'Next case ready.'));
 openModal('Case filed','<p>'+esc(c.number)+' was filed. Compare the answers now, or come back through the Archive later.</p><div class="review-actions">'+Worked.button('classic:'+c.key)+'<button type="button" class="primary" data-close>Continue</button></div>');
}
document.addEventListener('click',e=>{
 const b=e.target.closest('button,a.brand');if(!b)return;
 if(b.dataset.workedOpen){
  const key=b.dataset.workedOpen;
  if(!/^classic:\d+-\d+$/.test(key))return;
  const entry=state.log.find(r=>r.key===key.slice(8));
  if(!entry)return;
  const [s,i]=entry.key.split('-').map(Number),c=caseAt(s,i),model=Worked.classic(c,entry,JP);
  workedContext={state,key,model};
  openModal('Compare worked answers',Worked.render(model,state,key,c.number+' · '+c.m.type));
  $('#modalTitle').tabIndex=-1;$('#modalTitle').focus({preventScroll:true});return;
 }
 if(b.matches('a.brand')){e.preventDefault();setView('desk');return}
 if(b.id==='navDesk'||b.dataset.view==='desk'){setView('desk');return}
 if(b.id==='navArchive'||b.dataset.view==='archive'){setView('archive');return}
 if(b.id==='navSettings'){settings();return}
 if(b.id==='help'){handbook();return}
 if(b.hasAttribute('data-close')){$('#modal').close();return}
 if(b.dataset.doc){setDoc(b.dataset.doc,true);return}
 if(b.dataset.value){setStamp(b.dataset.value);return}
 if(b.id==='submitCase'){check();return}
 if(b.hasAttribute('data-file')){file();return}
 if(b.id==='hintButton'){hintKey=hintKey===current().key?'':current().key;renderDesk();$('#hintButton')?.focus();return}
 if(b.id==='revise'){$('.checklist input')?.focus();return}
 if(b.dataset.queue!==undefined){const i=Number(b.dataset.queue);if(i<state.index){setView('archive');return}if(i===state.index){$('#tab-'+doc)?.focus();return}announce('This form will open after the current case is filed.');return}
 if(b.id==='nextShift'){state.shift++;state.index=0;doc='form';feedbackKey='';hintKey='';save();render();window.JPMotion.reveal($('#work .panel'));window.JPMotion.to($('#tab-form'),'nearest',true);announce('Shift '+(state.shift+1)+' opened.');return}
 if(b.id==='resetAsk'){openModal('Start fresh?','<p>This clears your filed cases, notes, badges and settings in this browser. You cannot undo it.</p><div class="review-actions"><button class="secondary" id="cancelReset">Keep my progress</button><button class="primary" id="confirmReset">Reset everything</button></div>');$('#cancelReset')?.focus();return}
 if(b.id==='cancelReset'){settings();return}
 if(b.id==='confirmReset'){state=JP.defaults();doc='form';feedbackKey='';hintKey='';archiveFilter='all';save();$('#modal').close();setView('desk');announce('Progress reset.')}
});
document.addEventListener('change',e=>{
 const el=e.target;
 if(editWorked(el,'grade'))return;
 if(el.dataset.mark){const c=current(),d=draft(c);d.marks=el.checked?[...new Set([...d.marks,el.dataset.mark])]:d.marks.filter(x=>x!==el.dataset.mark);feedbackKey='';save();$('#review')?.remove()}
 if(el.dataset.pref){state.prefs[el.dataset.pref]=el.checked;save();prefs();if(el.dataset.pref==='sound'&&el.checked)sound()}
 if(el.id==='archiveFilter'){archiveFilter=el.value;renderArchive();$('#archiveFilter')?.focus()}
});
function editWorked(el,mode){
 const row=mode==='note'?el.dataset.workedNote:el.dataset.workedGrade;
 if(!row)return false;
 const a=workedContext;
 if(!a||a.state!==state||el.closest('[data-worked-entry]')?.dataset.workedEntry!==a.key||
  !a.model.some(s=>s.rows.some(r=>r.id===row&&(mode==='note'||r.free))))return true;
 if(Worked.edit(state,a.key,row,mode,el.value)){
  save();if(mode==='grade')$('#jp-worked-total').textContent=Worked.status(a.model,state,a.key);
 }
 return true;
}
document.addEventListener('input',e=>{if(editWorked(e.target,'note'))return;if(e.target.id==='notes'){draft(current()).note=e.target.value;save()}});
document.addEventListener('keydown',e=>{
 if(e.target.matches('[role=tab]')&&['ArrowLeft','ArrowRight','Home','End'].includes(e.key)){e.preventDefault();const ks=['form','ref','both'];const i=ks.indexOf(doc);setDoc(ks[e.key==='Home'?0:e.key==='End'?2:(i+(e.key==='ArrowRight'?1:2))%3],true);return}
 if(!state.prefs.keys||view!=='desk'||state.index>=6||document.querySelector('dialog[open]')||e.altKey||e.ctrlKey||e.metaKey||e.target.matches('input, textarea, select, [contenteditable]'))return;
 const keys={'1':'form','2':'ref','3':'both'};if(keys[e.key]){e.preventDefault();setDoc(keys[e.key],true)}
 if(e.key==='['||e.key===']'){e.preventDefault();setStamp(e.key==='['?'approve':'return')}
});
window.addEventListener('jp-saving-change',e=>{
 if(e.detail.restore){state=read(state);doc='form';hintKey='';feedbackKey='';render();}
 save(!e.detail.external);
});
save();render();
