'use strict';
const $=s=>document.querySelector(s), G=window.JPrime, B=window.BureauRef, key='jourpapers-bureau-v2', escape=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const Brief=window.JPDeskBrief,Levels=window.JPLevels;let sourceReturn=null,levelFilter='all',diagnosticLevelRequest=null;
const levelAdmin=()=>window.JPAccount?.isLevelAdmin?.()===true;
const Worked=window.JPWorkedReview,Continuity=window.JPContinuity;let workedContext=null,ctContext=null;
const DX=window.JPDiagnostic,Awards=window.JPAchievements,awardNotices=Awards.notices(document);
let awardFilter='all';
const Wiki=window.JPPsychWiki,Study=window.JPPsychStudy,PaperDrag=window.JPPaperDrag,ClinicalReports=window.JPClinicalReports;
let wikiTopic='method',wikiQuery='',wikiReturn=null;
const Psych=window.JPPsychology, Names=window.JPCaseNames, Close=window.JPCloseout, Retrieval=window.JPArchiveRequests, Redaction=window.JPRedaction;
const seedDesk=(state,fresh=false)=>Psych.start(Names.start(state,fresh),fresh);
function read(fallback=seedDesk(window.JPShift.fresh(G.defaults()),true)){if(!window.JPPrivacy?.allowed())return fallback;try{const q=JSON.parse(localStorage.getItem(key));if(q?.queue?.length&&q.cases&&q.history)return seedDesk({...G.defaults(),...q,prefs:{...G.defaults().prefs,...q.prefs}})}catch{}return fallback}
let game=read(),view='desk',redactionOrigin='specialist',trayFilter='all',archiveFilter='all',archiveQuery='',notice='',auditReview=null,cleanMessage='',returnFocus=null,screenJumpOrigin=null,audio,diagnosticRequest=null;
const R=window.JPRevisions,S=window.JPStationery,Cab=window.JPCabinet,Shift=window.JPShift,Tabs=window.JPStickyTabs,Filing=window.JPPhysicalFiling;
const caseByN=n=>{
 const c=R.createCase(G,n,game);
 if(c.dsm){
  const original=game.queue.includes(n)?null:game.history.find(r=>r.n===n);
  ClinicalReports.apply(c,!original||original.fullClinicalReport===true);
 }
 return Psych.apply(Names.apply(c,game),game);
};
const categoriesFor=c=>c?.psychology?Psych.categories:G.categories;
const current=()=>caseByN(game.active), docket=c=>{
 const d=game.cases[c.n]??(game.cases[c.n]=G.initial(c));
 if(d.edition!==3){if(d.step===3)d.step=4;d.edition=3;d.scan=null;d.verify={};d.signer={};d.signatures={};d.compare=false;d.compareGroup='all';d.compared={};}
 return d;
};
const stages=['Sort & tidy','Read & mark','Write report','Sign packet','Scan & send'], reportLabels={findings:'Findings',advice:'Advice / required corrections',follow:'Follow-up & next action',linked:'Cross-folder reconciliation',policy:'Applicable circular and effective date',outcome:'Disposition'};
const dxKeys=['dxRuling',...DX.rulingNotes.map(([k])=>k),...Study.fields.map(([k])=>k)];
const memoValue=(m,k,c)=>k==='dxRuling'?DX.rulingLabel(m?.[k])??'Not recorded':Study.value(c,m,k)??m?.[k];
const memoKeys=m=>['findings','advice','follow',...(m?.linked?['linked']:[]),...(m?.policy?['policy']:[]),...dxKeys.filter(k=>m?.[k]),'outcome'];
const reportCheck=(c,d)=>G.reportCheck(d).concat(c.linked&&!d.memo.linked?.trim()?['linked']:[],(c.circulars||c.diagnostic)&&!d.memo.policy?.trim()?['policy']:[],[...new Set([...DX.rulingCheck(c,d.memo).missing,...Study.check(c,d.memo).missing])]);
const severity={routine:'Routine',important:'Important',blocking:'Blocking'};
const issueLabel=k=>Brief.issues[k]?.[0]??G.issueTypes[k]??k;
const categoryOptions=(c,sel)=>'<option value="">Choose a department</option>'+categoriesFor(c).map(x=>'<option value="'+x.key+'" '+(sel===x.key?'selected':'')+'>'+x.name+'</option>').join('');
const announce=t=>{$('#live').textContent=t};
const save=(write=true)=>{awardNotices.add(game,Awards.sync(game,Date.now(),!write));if(window.JPAccount?.isCloudMode()){if(write)window.JPAccount.changeGame(game);return}if(!window.JPPrivacy?.allowed()){$('#saveMessage').textContent='Saving off. New progress stays in this tab.';return}if(!write){$('#saveMessage').textContent='Browser saving on.';return}try{localStorage.setItem(key,JSON.stringify(game));$('#saveMessage').textContent='Auto-saved in this browser.'}catch{$('#saveMessage').textContent='Browser storage is full or unavailable. New changes may not survive a reload.'}};
const loc=(c,k)=>c.pages.find(p=>p.lines.some(l=>l.key===k));
const flagged=(d,id,c)=>Object.keys(d.pins).filter(k=>loc(c,k)?.id===id).length;
const fmtTime=x=>new Date(x).toLocaleString(undefined,{dateStyle:'medium',timeStyle:'short'});
const utcTime=x=>Number.isFinite(x)&&Math.abs(x)<=8640000000000000?new Date(x).toISOString().slice(0,16).replace('T',' ')+' UTC':'';
const origIdx=(c,p)=>c.pages.findIndex(q=>q.id===p.src)+1;
function sound(){if(!game.prefs.sound)return;try{const A=window.AudioContext||window.webkitAudioContext;if(!A)return;audio??=new A();if(audio.state==='suspended')audio.resume().catch(()=>{});const t=audio.currentTime,o=audio.createOscillator(),v=audio.createGain();o.type='triangle';o.frequency.setValueAtTime(175,t);o.frequency.exponentialRampToValueAtTime(65,t+.14);v.gain.setValueAtTime(.043,t);v.gain.exponentialRampToValueAtTime(.001,t+.15);o.connect(v);v.connect(audio.destination);o.start(t);o.stop(t+.15)}catch{}}
function render(){
 Object.entries({focus:'focus-bureau',large:'large-bureau',contrast:'contrast'}).forEach(([k,v])=>document.body.classList.toggle(v,game.prefs[k]));
 S.apply(game,document.body);
 $('#deskGrid').hidden=view!=='desk';
 for(const key of ['guide','archive','redaction','cabinet','stationery','levels','achievements','wiki','account'])$('#'+key+'View').hidden=view!==key;
 for(const [id,v] of [['navGuide','guide'],['navDesk','desk'],['navArchive','archive'],['navCabinet','cabinet'],['navStationery','stationery'],['navLevels','levels'],['navAchievements','achievements'],['navPsychWiki','wiki'],['navAccount','account']]){if(view===v)$('#'+id).setAttribute('aria-current','page');else $('#'+id).removeAttribute('aria-current')}
 $('#archiveCount').textContent=game.history.length;
 $('#bannerPills').innerHTML='<span class="pill">Endless intake</span><span class="pill">'+game.history.length+' dispatched</span><span class="pill jp-career-pill">Earned level '+Levels.snapshot(game).earned.id+'</span><span class="pill">No timer</span>';
 if(view==='guide')return;
 if(view==='wiki'){$('#wikiView').innerHTML=Wiki.render(wikiTopic,wikiQuery,wikiReturn===game.active);return;}
 if(view==='archive'){renderArchive();return}
 if(view==='redaction'){$('#redactionView').innerHTML='<div class="jp-archive-wayfinding"><button type="button" class="secondary" id="redactionBack">Back to '+(redactionOrigin==='archive'?'archive':'Specialist desks')+'</button><button type="button" class="text-btn" id="redactionToDesk">Return to my dossier</button></div>'+Redaction.render(game);return}
 if(view==='cabinet'){$('#cabinetView').innerHTML=Filing.render(game)+Cab.render(game,esc);return}
 if(view==='account'){window.JPAccount.render();return}
 if(view==='levels'){$('#levelsView').innerHTML=Levels.render(game,levelAdmin(),levelFilter);return}
 if(view==='achievements'){$('#achievementsView').innerHTML=Awards.render(game,awardFilter);return}
 if(view==='stationery'){$('#stationeryView').innerHTML=S.render(game,esc);return}
 const c=current(),d=docket(c),career=Levels.levelFor(game,c.n);renderTray();
 $('#workhead').innerHTML='<div class="case-head"><div class="file-tab"><span aria-hidden="true">'+c.cat.icon+'</span></div><div><div class="eyebrow">'+c.id+' · '+esc(d.category?categoriesFor(c).find(x=>x.key===d.category)?.name:'Unsorted intake')+'</div><h2>'+esc(c.event)+'</h2></div><span class="jp-case-meta"><span class="pill case-person">'+esc(c.nm)+'</span><span class="pill">'+esc(Shift.describe(c))+' · '+c.pages.length+' source sheets</span>'+(c.diagnostic?'<span class="pill jp-diagnostic-case-pill">Simulation only</span>':'')+(career?'<span class="pill jp-career-pill">Career L'+career.id+' · '+esc(career.title)+'</span>':'')+'</span></div><nav class="step-nav" aria-label="Case workflow">'+stages.map((s,i)=>'<button data-step="'+i+'" '+(d.step===i?'aria-current="step"':'')+'><span>'+(i+1)+'</span>'+s+'</button>').join('')+'</nav><div class="jp-workbench-links"><button type="button" class="text-btn" data-screen-jump="ledger">Jump to error log ('+Object.keys(d.pins).length+')</button></div>';
 renderScreen(c,d);renderLedger(c,d);
}
const esc=escape;
const inboxButton=()=>Continuity.btn('inbox','Correspondence'+(Continuity.inbox(game).ready?' ('+Continuity.inbox(game).ready+' new)':''));
function renderTray(){
 $('#continuityTray').innerHTML=inboxButton();
 const select=$('#trayFilter');
 select.innerHTML='<option value="all">All folders</option><option value="none">Unsorted only</option>'+Psych.categories.map(x=>'<option value="'+x.key+'">'+esc(x.name)+'</option>').join('');
 select.value=trayFilter;
 $('#jp-shift-profile').innerHTML=Shift.options.map(([key,label])=>'<option value="'+esc(key)+'">'+esc(label)+'</option>').join('');
 const pendingClosures=game.history.filter(e=>e.closeoutStage==='final'&&!game.closingLogbook?.[e.n]?.completedAt).length;
 const replies=Continuity.inbox(game).ready, originals=Filing.state(game).pending.length;
 $('#jp-reception-count').textContent='· '+game.queue.length+' in tray';
 $('#jp-reception-body').innerHTML='<p class="quiet">Live internal office register — updates as you actually work.</p><dl><div><dt>Waiting folders</dt><dd>'+game.queue.length+'</dd></div><div><dt>Accepted dispatches</dt><dd>'+game.history.length+'</dd></div><div><dt>Originals to file</dt><dd>'+originals+'</dd></div><div><dt>Unread correspondence</dt><dd>'+replies+'</dd></div><div><dt>Closing entries due</dt><dd>'+pendingClosures+'</dd></div></dl><div class="jp-reception-actions"><button class="text-btn" type="button" data-jp-brief-cabinet>Open filing cabinet</button>'+inboxButton()+'<button class="text-btn" type="button" id="jp-brief-logbook">Open closing logbook</button></div>';

 $('#trayLogbook').textContent='Closing logbook'+(pendingClosures?' ('+pendingClosures+')':'');
 $('#jp-shift-profile').value=Shift.current(game);
 $('#jp-shift-hint').textContent=Shift.text(game)+' New arrivals are psychology-office dossiers. Existing folders keep their original paperwork.';
 const tray=game.queue.filter(n=>trayFilter==='all'||(game.cases[n]?.category||'none')===trayFilter);
 $('#docketList').innerHTML=tray.length?tray.map(n=>{const c=caseByN(n), d=game.cases[n],cat=categoriesFor(c).find(x=>x.key===d?.category);return '<button class="tray-folder '+(n===game.active?'active':'')+'" data-case="'+n+'" '+(n===game.active?'aria-current="true"':'')+'><span class="folder-glyph" aria-hidden="true">'+(cat?.icon??'▰')+'</span><span><strong>'+esc(c.event)+'</strong><small>'+c.id+' · '+esc(cat?.name??'Unsorted')+(game.revisions?.[n]?' · Returned':'')+(Levels.levelFor(game,n)?' · Career L'+Levels.levelFor(game,n).id:'')+'</small></span></button>'}).join(''):'<p class="quiet tray-empty">No folders in this category.</p>';
}
function renderScreen(c,d){
 const names=['Intake & cleanup','Dossier reader','Supervisor report','Sign the papers','Scan station'];
 const tag=['PHYSICAL DESK','DOCUMENT REVIEW','CLERK’S WORKSHEET','SIGNING DESK','INTERNAL DISPATCH'][d.step];
 $('#screen').innerHTML='<article class="panel stage"><div class="stage-head"><div class="eyebrow">'+tag+'</div><h3 tabindex="-1" id="stageTitle">'+names[d.step]+'</h3></div>'+returnBanner(c)+Brief.brief(c,d)+(sourceReturn?.n===c.n&&d.step===1?'<div class="jp-brief-return"><p>Reference visit from your report. Your entries are still in the draft.</p><button class="secondary" type="button" data-jp-brief-return>Return to report field</button></div>':'')+(notice?'<p class="stage-notice" id="notice" role="status">'+esc(notice)+'</p>':'')+[()=>sortScreen(c,d),()=>reader(c,d),()=>report(c,d),()=>signDesk(c,d),()=>scanner(c,d)][d.step]()+'</article>';if(d.step===3)paintPads(d);
}
function sortScreen(c,d){
 const status=G.clean(c,d);
 const card=(p,i)=>{const src=c.pages.find(q=>q.id===p.src), label=src?.name??'Untitled scan';return '<li data-paper-row="'+esc(p.id)+'" data-paper-kind="'+esc(p.kind)+'"><span class="jp-paper-grip" data-paper-handle aria-hidden="true">'+PaperDrag.icons.handle+'</span><span class="page-chip">'+(p.kind==='blank'?'—':String(origIdx(c,p)).padStart(2,'0'))+'</span><div class="scan-item-label"><strong>'+esc(label)+'</strong><small>'+esc(p.kind==='source'?(p.angle?'Upside down':'Original source'):p.kind==='duplicate'?'Second scan of this page':'Blank separator')+'</small></div><div class="scan-item-actions"><button class="tiny" data-move="'+p.id+'" data-dir="-1" aria-label="Move '+esc(label)+' earlier" '+(!i?'disabled':'')+'>↑</button><button class="tiny" data-move="'+p.id+'" data-dir="1" aria-label="Move '+esc(label)+' later" '+(i===d.packet.length-1?'disabled':'')+'>↓</button>'+(p.kind==='source'?'<button class="tiny" data-rotate="'+p.id+'" aria-label="Rotate '+esc(label)+'">↻</button>':'<button class="tiny" data-discard="'+p.id+'" aria-label="Recycle '+esc(label)+'">Recycle</button>')+'</div></li>'};
 return '<div class="stage-body sort-body"><div class="intake-slip"><div class="eyebrow">'+c.id+' · INTAKE SLIP</div><h4>'+esc(c.cat.caseType)+'</h4><p>'+esc(c.context)+'</p><label for="category">Folder category</label><select id="category">'+categoryOptions(c,d.category)+'</select><small>Choose the department responsible for the requested service (not the location of an error).</small>'+Brief.categoryGuide(c,categoriesFor(c))+'</div><div class="section-top clean-heading"><div><div class="eyebrow">SCANNER HOPPER PREP</div><h4>Clean the packet</h4></div><span class="pill">'+d.packet.length+' sheets</span></div><p class="quiet" id="jp-paper-help">The page number belongs to the original document. Put originals in ascending order, rotate upside-down sheets, and recycle only duplicate or blank scans. Drag by the dotted grip or use the arrow, rotate and Recycle buttons.</p><div class="jp-paper-recycle-target" data-paper-bin="'+c.n+'">'+PaperDrag.icons.bin+'<div><strong>Recycling tray</strong><small>Drop a blank or duplicate scan here</small></div></div><ol class="scan-list jp-paper-list" data-paper-list data-paper-case="'+c.n+'" aria-describedby="jp-paper-help">'+d.packet.map(card).join('')+'</ol><div class="clean-status"><span>Duplicate / blank scans remaining: <strong>'+status.junk+'</strong></span><span>Upside down: <strong>'+status.rotated+'</strong></span><span>Original page order: <strong>'+(status.order?'ready':'mixed')+'</strong></span></div>'+(d.discarded.length?'<details class="recycle"><summary>Recycling tray ('+d.discarded.length+')</summary>'+d.discarded.map((p,i)=>'<button class="tiny" data-restore="'+i+'">Restore '+(p.kind==='blank'?'blank scan':'duplicate scan')+'</button>').join('')+'</details>':'')+'<section class="desk-clean"><div class="eyebrow">OPTIONAL DESK RESET</div><h4>Tidy the desktop</h4><div class="desk-mat" aria-label="Desk mat"><button class="mess smudge" data-tidy="ink" '+(d.tidied?.ink?'hidden':'')+' aria-label="Wipe the ink spot">Ink spot</button><button class="mess clips" data-tidy="clips" '+(d.tidied?.clips?'hidden':'')+'>Loose clips</button><button class="mess scraps" data-tidy="scraps" '+(d.tidied?.scraps?'hidden':'')+'>Paper scraps</button>'+(Object.keys(d.tidied??{}).length===3?'<span>✿ Desk clean and clear</span>':'')+'</div><p class="quiet">'+esc(cleanMessage||'Wipe the ink, put the clips away, and recycle the scraps.')+'</p></section><div class="stage-actions"><button class="primary" data-step="1">Open dossier reader</button></div></div>';
}
PaperDrag.install(document,({caseKey,id,target})=>{
 if(view!=='desk'||String(game.active)!==caseKey)return;
 const c=current(),d=docket(c);
 if(d.step!==0)return;
 const outcome=PaperDrag.drop(d.packet,id,target);
 if(!outcome){if(target.type==='recycle'&&!target.permitted)announce('Original sheets stay in the packet.');return;}
 d.packet=outcome.packet;
 if(outcome.discard){
  d.discarded.push(outcome.discard);
  if(d.doc===id)d.doc=d.packet[0]?.id??c.pages[0].id;
 }
 invalidate(d);save();render();
 if(outcome.discard)announce('Non-source scan moved to recycling');
 else{
  const sheet=[...document.querySelectorAll('[data-paper-row]')].find(row=>row.dataset.paperRow===id);
  if(sheet){
   sheet.classList.add('jp-paper-landed');
   sheet.addEventListener('animationend',()=>sheet.classList.remove('jp-paper-landed'),{once:true});
  }
  announce('Page moved to position '+(outcome.index+1));
 }
});
function allPages(c,d){return [...d.packet.map(p=>{const page=c.pages.find(q=>q.id===p.src);return {...(page??{name:'Blank separator',type:'Non-source scan',intro:'There is no document on this sheet.',p:[],lines:[]}),id:p.id,src:p.src,kind:p.kind,angle:p.angle}}),...c.refs]}
function reader(c,d){
 if(d.compare)return compareDesk(c,d);
 const list=allPages(c,d),page=list.find(x=>x.id===d.doc)??list[0],at=list.indexOf(page), canMark=page.kind==='source';
 const marked=Object.keys(d.pins);
 const option=(x,i)=>'<option value="'+esc(x.id)+'" '+(x.id===page.id?'selected':'')+'>'+esc((i?String(i).padStart(2,'0')+' · ':'')+(x.kind==='duplicate'?'Copy · ':'')+x.name)+(x.kind==='source'&&flagged(d,x.src,c)?' ('+flagged(d,x.src,c)+' marked)':'')+'</option>';
 const sourceOptions=list.slice(0,d.packet.length).map(x=>option(x,x.kind==='source'?c.pages.findIndex(p=>p.id===x.src)+1:0)).join('');
 const groups=new Map();
 c.refs.forEach((ref,i)=>{
  const label=ref.folder||'Desk references';
  if(!groups.has(label))groups.set(label,[]);
  groups.get(label).push({ref,i});
 });
 const clinicalNav=c.fullClinicalReport?'<nav class="jp-clinical-sheets" aria-label="Clinical evidence"><strong>Clinical evidence</strong><div>'+ClinicalReports.sheets.map(([id,no,label])=>'<button type="button" class="tiny" data-page="'+id+'" '+(page.id===id?'aria-current="page"':'')+'><span>'+no+'</span> '+esc(label)+'</button>').join('')+'</div></nav>':'';
 const refOptions=[...groups].map(([label,refs])=>'<optgroup label="'+esc(label)+'">'+refs.map(({ref,i})=>'<option value="'+esc(ref.id)+'" '+(ref.id===page.id?'selected':'')+'>'+esc('REF '+(i+1)+' · '+ref.name)+'</option>').join('')+'</optgroup>').join('');
 const folders=(c.linked||c.circulars||c.diagnostic)?'<nav class="jp-linked-folders" aria-label="'+(c.diagnostic?'Assessment references':c.circulars?'Office references':'Linked folders')+'"><span class="eyebrow">'+(c.diagnostic?'ASSESSMENT REFERENCES':c.circulars?'OFFICE REFERENCES':'LINKED FOLDERS')+'</span>'+[[ 'Applicant packet',c.pages[0].id,!page.folder&&!c.refs.includes(page)],...[...groups].map(([label,refs])=>[label,refs[0].ref.id,refs.some(({ref})=>ref.id===page.id)])].map(([label,id,active])=>'<button type="button" class="tiny" data-page="'+esc(id)+'" '+(active?'aria-current="true"':'')+'>'+esc(label)+'</button>').join('')+'</nav>':'';
 return '<div class="reader-tools"><label for="docPage" class="sr">Dossier page</label><select id="docPage">'+'<optgroup label="'+(c.psychology?'Client packet':'Applicant packet')+'">'+sourceOptions+'</optgroup>'+refOptions+'</select><button class="tiny" data-page="'+(list[at-1]?.id??'')+'" '+(!at?'disabled':'')+'>Previous</button><button class="tiny" data-page="'+(list[at+1]?.id??'')+'" '+(at===list.length-1?'disabled':'')+'>Next</button><small class="quiet jp-page-count">Sheet '+(at+1)+' of '+list.length+'</small><button class="tiny compare-toggle" id="compareOpen">Compare data</button><button type="button" class="tiny jp-number-shortcut" data-jp-number-open aria-haspopup="dialog" aria-controls="jp-number-tools">Number Tools</button><button type="button" class="tiny jp-reading-shortcut" data-jp-reading-open="parts" aria-haspopup="dialog" aria-controls="jp-reading-tools">Read in parts</button><button class="tiny" id="packetPrint">Print packet</button></div>'+folders+clinicalNav+Continuity.nav(game,c)+'<div class="paper-bed"><article class="bureau-paper"><div class="paper-id"><span aria-hidden="true">✿</span><div><div class="eyebrow">'+(c.psychology?'PETALBROOK PSYCHOLOGY OFFICE':'PETALBROOK CIVIC OFFICE')+' · '+c.id+'</div><small>'+esc(page.type)+(page.angle?' · scan needs rotation':'')+'</small></div></div><h4>'+esc(page.name)+'</h4><p class="lead">'+esc(page.intro)+'</p>'+page.p.map((x,i)=>'<div class="jp-ct-passage"><p>'+esc(x)+'</p>'+Continuity.pinButton(c,page,'p-'+i,game)+'</div>').join('')+(page.lines.length?'<dl class="dossier-fields">'+page.lines.map((l,i)=>'<div id="line-'+l.key+'" class="dossier-line '+(canMark&&marked.includes(l.key)?'is-marked':'')+'"><span class="line-id" aria-hidden="true">'+String(i+1).padStart(2,'0')+'</span><dt>'+esc(l.label)+'</dt><dd>'+esc(l.value)+'</dd>'+'<div class="jp-sticky-line-actions">'+(canMark?'<button class="mark-line" data-mark="'+esc(l.key)+'" aria-label="'+(marked.includes(l.key)?'Edit mark on ':'Mark ')+esc(l.label)+'">'+(marked.includes(l.key)?'Marked':'Mark')+'</button>':'')+Tabs.button(c,d,page,l)+Continuity.pinButton(c,page,'l-'+l.key,game)+'</div></div>').join('')+'</dl>':'')+'<div class="paper-end"><span>END OF SHEET</span><span>'+c.id+'</span></div></article></div><div class="stage-body stage-actions"><button class="secondary" data-step="0">Intake tray</button><button class="primary" data-step="2">Write report</button></div>';
}
function diagnosticReport(c,d){
 if(!c.ruling)return '';
 return '<section class="jp-diagnostic-report memo-paper" aria-labelledby="dxReportHeading"><div class="eyebrow">SIMULATION ONLY</div><h3 id="dxReportHeading">Fictional diagnostic opinion</h3><p>Use the fictional reports F-1 through F-4 and the <strong>Diagnosis desk manual</strong> in Read &amp; mark. Choose only the opinion supported by this authored record. This opinion is separate from the administrative disposition below. Never enter real health information.</p><details class="jp-choice-guide"><summary>Open fictional psychologist reports and case reference</summary><p>Read the report in the existing dossier reader. Return here afterwards to enter your own opinion.</p>'+Brief.sourceButtons(c,'dxRuling')+'</details><label for="dxRuling">Your fictional opinion</label><p class="jp-choice-help" id="dx-choice-help">Choose a listed diagnosis only if the fictional record supports it. <strong>None of the listed diagnoses supported</strong> means the record is adequate to conclude none are supported; <strong>Defer</strong> means important evidence is missing or conflicting, so you cannot yet reach an opinion. Neither is a real diagnosis.</p><select id="dxRuling" aria-describedby="dx-choice-help"><option value="">Choose a conclusion</option>'+DX.optionsFor(c).map(([id,label])=>'<option value="'+esc(id)+'" '+(d.memo.dxRuling===id?'selected':'')+'>'+esc(Brief.dxChoice(id,label))+'</option>').join('')+'</select>'+Study.render(c,d)+DX.rulingNotes.map(([k,l,h])=>'<label for="memo-'+k+'">'+esc(l)+'</label><p class="quiet" id="dx-hint-'+k+'">'+esc(c.study&&k==='dxSupport'?'Cite two distinct sheet IDs (for example, F-2 and F-4). Explain how their evidence supports your conclusion or shows why you should defer.':c.dsm&&k==='dxDifferential'?'Compare another diagnosis or plausible explanation. Which evidence makes it less likely, or what remains unresolved?':h)+'</p><textarea id="memo-'+k+'" aria-describedby="dx-hint-'+k+'" rows="4" maxlength="4000" data-memo="'+k+'">'+esc(d.memo[k])+'</textarea>').join('')+'</section>';
}
function report(c,d){
 return '<div class="stage-body report"><p class="quiet">Write this one yourself. The scanner includes your exact report alongside the cleaned packet and the error log.</p>'+Continuity.nav(game,c)+'<div class="jp-sticky-workspace">'+Tabs.tray(c,d)+'<div class="jp-sticky-writing">'+diagnosticReport(c,d)+worksheet(c,d)+'<div class="memo-paper"><div class="eyebrow">INTERNAL REVIEW MEMO · '+c.id+'</div><label for="outcome">What should happen to the paperwork? (Disposition)</label><p class="jp-choice-help" id="outcome-help">This is about the paperwork, not a diagnosis or treatment decision. Choose release if there are no genuine discrepancies, or return if at least one genuine error needs correction. Both decisions go through the scan station.</p><select id="outcome" data-memo="outcome" aria-describedby="outcome-help"><option value="">Choose a disposition</option>'+Object.entries(Brief.disposition).map(([v,[label,hint]])=>'<option value="'+v+'" '+(d.memo.outcome===v?'selected':'')+'>'+esc(label)+'</option>').join('')+'</select><p class="jp-choice-help" id="outcome-detail" aria-live="polite">'+esc(Brief.help(Brief.disposition,d.memo.outcome,'Your selection will be recorded on the outgoing transmittal.'))+'</p>'+[['findings','Write what was submitted, what the authoritative source says, and which sheet or line you checked. For a clean packet, state what agreed.'],['advice','For each real discrepancy, specify the administrative correction needed and the document to amend. If it is clean, explain why it can proceed.'],['follow','Name the fictional receiving role or desk, its next task, and what you will retain in the office record. Do not invent clinical recommendations.'],...(c.linked?[['linked','Name the linked records, explain which dated instruction controls, and connect it to the submitted line.']]:[]),...(c.circulars?[['policy','Cite the signed issue and the original intake date. Explain the effective-date and carry-over rule, then link it to the policy addendum.']]:[]),...(c.diagnostic?[['policy','List the documents or signatures still needed and which fictional office should receive the packet. Keep this box about the paperwork.']]:[])].map(([k,h])=>'<label for="memo-'+k+'">'+fieldLabel(c,k)+'</label><p class="jp-memo-hint" id="memo-hint-'+k+'">'+esc(h)+'</p><textarea id="memo-'+k+'" rows="4" maxlength="4000" data-memo="'+k+'" aria-describedby="memo-hint-'+k+'">'+esc(d.memo[k])+'</textarea>').join('')+'</div></div></div><div class="stage-actions"><button class="secondary" data-step="1">Back to evidence</button><button class="primary" data-step="3">Prepare signatures</button></div></div>';
}
function scanner(c,d){
 const status=G.clean(c,d), scanned=d.scan, reportReady=reportCheck(c,d).length===0&&!Study.check(c,d.memo).wrong.length&&!DX.rulingCheck(c,d.memo).wrong&&B.checkWorksheet(c,d.verify).ok;
 const modelled=c.pages.length+2+(Object.keys(d.pins).length?1:0);
 const routeHints={recipient:'Full fictional officer name',team:'Receiving team, not the intake category',building:'Site or building name',room:'Room code exactly as printed',mailbox:'Internal mailbox identifier',channel:'Name of the internal routing network',copy:'The desk receiving a copy',subject:'Complete subject and reference'};
 const signReady=!!d.signer.name?.trim()&&!!d.signer.desk?.trim()&&signed(d);
 const routeFilled=G.routeFields.filter(([k])=>String(d.route[k]??'').trim()).length;
 const queryCount=Object.values(d.pins).filter(p=>p.type==='other').length;
 const manifest=[
  [d.category===c.cat.key,'Intake department','Choose by requested service.',0],
  [!status.junk&&!status.rotated&&status.order,'Original sheets',status.junk+' duplicate/blank · '+status.rotated+' rotated · '+(status.order?'correct order':'mixed order'),0],
  [!queryCount,'Error labels classified',queryCount?queryCount+' unclassified '+(queryCount===1?'query':'queries')+' to review':Object.keys(d.pins).length+' marks recorded. Accuracy is not yet verified; the supervisor checks this after you send.',1],
  [reportReady,'Verification worksheet and memo','Check the official values, disposition and required writing.'+(c.ruling?' Also review the fictional opinion and reasoning worksheet.':''),2],
  [signReady,'Clerk and two signatures','Invent a clerk name, desk code and two handwritten signatures.',3]
 ];
 const prepDetails=notice==='This packet is not ready to load. Resolve the checklist items below.'?'<details class="jp-choice-guide" open><summary>Specific items to resolve before scanning</summary><ul>'+validatePrep(c,d).map(t=>'<li>'+esc(t)+'</li>').join('')+'</ul></details>':'';
 const manifestHTML='<section class="jp-scan-manifest" aria-label="Outgoing packet checklist"><h4>Outgoing packet checklist</h4><p>These are the preparation requirements. The supervisor checks your classifications and disposition after you send.</p><ul>'+manifest.map(([ready,title,why,step])=>'<li><span><strong class="'+(ready?'jp-ready':'')+'">'+(ready?'✓ Ready: ':'Still needed: ')+esc(title)+'</strong><small>'+esc(why)+'</small></span><button class="tiny" type="button" data-step="'+step+'">'+(ready?'Review ':'Open ')+esc(['intake','reader','report','signing desk'][step])+'</button></li>').join('')+'</ul>'+prepDetails+'</section>';

 return '<div class="stage-body scan-stage"><div class="scanner-art" aria-label="Petalbrook PaperScan 02"><div class="scanner-sheet" aria-hidden="true">'+(scanned?'SCAN READY':'PETALBROOK')+'</div><div class="scanner-unit"><div class="scanner-slot"></div><div class="scanner-bar"><span>PAPER<span>SCAN</span> / 02</span><strong>'+ (scanned?'● SCANNED':'○ STANDBY')+'</strong></div></div></div>'+manifestHTML+'<div class="stage-actions scan-actions"><button class="secondary" id="loadScanner">'+(scanned?'Rescan packet':'Load packet & scan')+'</button>'+(scanned?'<strong class="scan-ready">'+scanned.pages+' pages scanned · '+esc(scanned.id)+'</strong>':'<span class="quiet">'+modelled+' outgoing pages once ready</span>')+'</div><details class="directory" id="directory" '+(scanned?'open':'')+'><summary>Internal recipient directory — source for the routing slip</summary><p>Read the official entry and copy the matching eight fields by hand. The intake category and receiving team can have different names. Nothing leaves the game.</p><dl>'+G.routeFields.map(([k,label])=>'<div><dt>'+esc(label)+'</dt><dd>'+esc(c.route[k])+'</dd></div>').join('')+'</dl></details><div class="routing-slip"><div class="eyebrow">DISPATCH / ROUTING SLIP</div><h4>Address the packet</h4><p class="quiet"><span id="jp-route-filled">'+routeFilled+'</span> of 8 routing fields entered. The scanner can be loaded before routing; the simulated dispatch needs all eight entries to match the directory.</p><div class="route-fields">'+G.routeFields.map(([k,label])=>'<label for="route-'+k+'">'+esc(label)+'<small class="jp-choice-help">'+esc(routeHints[k])+'</small><input id="route-'+k+'" data-route="'+k+'" maxlength="100" autocomplete="off" spellcheck="false" value="'+esc(d.route[k])+'"></label>').join('')+'</div><label for="dispatchNote">Dispatch note <span class="quiet">(optional)</span></label><textarea id="dispatchNote" rows="2" maxlength="1500" placeholder="Add any handover instructions.">'+esc(d.dispatch)+'</textarea></div>'+(auditReview?showAudit(c,auditReview):'')+'<div class="stage-actions"><button class="primary" id="sendPacket" '+(!scanned?'disabled':'')+'>Send simulated dispatch</button></div><small class="quiet">Simulated internal delivery only. No emails or real files are sent.</small></div>';
}
function renderLedger(c,d){
 const entries=Object.entries(d.pins);
 $('#ledgerPanel').innerHTML='<div class="rail-head"><div class="eyebrow">02 · AUDIT STRIP</div><h2>Error log <span class="count">'+entries.length+'</span></h2></div><p class="quiet ledger-intro">Mark the exact source line. Add a classification, severity, and your own note.</p><div class="pin-list">'+(entries.length?entries.map(([k,a],i)=>{const page=loc(c,k), row=page?.lines.find(r=>r.key===k);return '<article class="pin-card '+esc(a.severity)+'"><span class="eyebrow">E-'+String(i+1).padStart(2,'0')+' · '+esc(severity[a.severity])+'</span><h4>'+esc(row?.label??k)+'</h4><small>'+esc(issueLabel(a.type))+' · '+esc(page?.name)+'</small>'+(a.note?'<p>'+esc(a.note)+'</p>':'')+'<div class="pin-actions"><button class="text-btn" data-jump="'+k+'">View source</button><button class="text-btn" data-mark="'+k+'">Edit</button><button class="text-btn" data-remove="'+k+'">Remove</button></div></article>'}).join(''):'<div class="ledger-empty"><span aria-hidden="true">⌑</span><strong>No marks yet</strong><p>Open the dossier reader and mark a line if it needs correction.</p></div>')+'</div><div class="ledger-legend"><span>❀ Your annotations</span><span>Not included until scanned</span></div><div class="jp-workbench-links"><button type="button" class="text-btn" data-screen-jump="workbench">Back to case</button></div>';
}
function showAudit(c,z){
 const line=k=>{const p=loc(c,k);return p?.lines.find(l=>l.key===k)?.label??k};
 return '<div class="audit-result" role="status"><h4>Supervisor returned the packet</h4><p>This is supervisor feedback on your review, not the recipient’s corrected dossier. Fix the cited entry or label in the original review, then sign and rescan. Your report and routing remain in the draft.</p><ul>'+z.missed.map(k=>'<li>Missed mark: <button class="text-btn" data-jump="'+k+'">'+esc(line(k))+'</button>. '+esc(c.answers[k].reason)+' Expected: '+esc(c.answers[k].want)+'.</li>').join('')+z.extra.map(k=>'<li>Not an error: <button class="text-btn" data-jump="'+k+'">'+esc(line(k))+'</button>.</li>').join('')+z.wrong.map(k=>'<li>Change the label for <button class="text-btn" data-jump="'+k+'">'+esc(line(k))+'</button> to '+esc(issueLabel(c.answers[k].kind))+'.</li>').join('')+(!z.disposition?'<li>Disposition should be '+(z.expected==='release'?'Release for processing':'Return for corrections')+'.</li>':'')+'</ul></div>';
}
function renderArchive(){
 const services='<nav class="jp-archive-services" aria-label="Archive services"><button type="button" class="jp-archive-service" data-archive-jump="retrieval"><strong>Archive Requests</strong><small>Find and certify the exact filed version.</small></button><button type="button" class="jp-archive-service" id="navRedaction"><strong>Redaction Desk</strong><small>Make a safe copy of fictional paperwork.</small></button><button type="button" class="jp-archive-service" data-archive-jump="closing"><strong>Closing Logbook</strong><small>Finish and lodge your final dispatch notes.</small></button><button type="button" class="jp-archive-service" data-archive-jump="dispatches"><strong>Dispatch records</strong><small>Search the original receipts and reports.</small></button></nav>';
 const searchable=v=>String(v??'').normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().trim();
 const query=searchable(archiveQuery), items=game.history.slice().reverse().filter(e=>(archiveFilter==='all'||e.category===archiveFilter)&&(!query||searchable([e.id,e.event,e.nm,e.receipt,e.scan?.id,e.route?.subject,e.categoryName,G.categories.find(cat=>cat.key===e.category)?.name,fmtTime(e.sentAt),utcTime(e.sentAt)].join(' ')).includes(query)));
 $('#archiveView').innerHTML='<section class="panel archive-prime"><div class="rail-head"><div class="eyebrow">RECORDS STORAGE</div><h2>Dispatch archive</h2><p class="quiet">Receipts, notes and annotations from every packet you send. Earlier Civic Office files stay in the archive and share the same drawer index.</p></div>'+services+'<section id="jp-archive-retrieval" tabindex="-1" aria-label="Archive Requests">'+Retrieval.render(game,caseByN)+'</section>'+Close.archive(game)+'<div class="jp-ct-actions jp-ct-archive">'+inboxButton()+'</div><h3 id="jp-archive-dispatches" tabindex="-1">Dispatch records</h3><div class="archive-controls"><label>Department<select id="archiveCategory"><option value="all">All departments</option>'+Psych.categories.map(x=>'<option value="'+x.key+'" '+(archiveFilter===x.key?'selected':'')+'>'+esc(x.name)+'</option>').join('')+'</select></label><label>Find a packet<input id="archiveSearch" type="search" value="'+esc(archiveQuery)+'" placeholder="Case ID, applicant, receipt…"></label><button class="secondary" id="searchArchive">Search</button></div><div class="archive-records">'+(items.length?items.map(e=>{const c=caseByN(e.n);return '<details><summary><strong>'+esc(e.id+' · '+e.event)+'</strong><span class="pill">'+esc(e.receipt)+'</span></summary><p>'+esc(e.nm)+' · '+esc(c.cat.name)+' · '+esc(fmtTime(e.sentAt))+'</p><div class="stage-actions"><button class="secondary" data-archive-open="'+e.n+'">Open filed copy</button>'+Close.archiveActions(e)+Worked.button('prime:'+e.n)+Retrieval.archiveAction(game,e,caseByN)+'</div><dl class="archive-report">'+memoKeys(e.memo).map(k=>'<div><dt>'+esc(fieldLabel(c,k))+'</dt><dd>'+esc(k==='outcome'?(e.memo[k]==='release'?'Release for processing':'Return for corrections'):memoValue(e.memo,k,c))+'</dd></div>').join('')+'</dl><details><summary>Annotations ('+Object.keys(e.pins).length+')</summary>'+(Object.keys(e.pins).length?'<ul>'+Object.entries(e.pins).map(([k,p])=>'<li>'+esc((loc(c,k)?.lines.find(l=>l.key===k)?.label??k)+' · '+G.issueTypes[p.type]+' · '+severity[p.severity])+(p.note?' · '+esc(p.note):'')+'</li>').join('')+'</ul>':'<p>No errors marked.</p>')+'</details><details><summary>Routing slip & scan receipt</summary><dl class="archive-report">'+G.routeFields.map(([k,l])=>'<div><dt>'+esc(l)+'</dt><dd>'+esc(e.route[k])+'</dd></div>').join('')+'<div><dt>Dispatch time (UTC)</dt><dd>'+esc(utcTime(e.sentAt)||'Not recorded')+'</dd></div><div><dt>Scan</dt><dd>'+esc(e.scan.id)+' · '+e.scan.pages+' pages</dd></div><div><dt>Dispatch note</dt><dd>'+esc(e.dispatch||'None')+'</dd></div></dl></details>'+archiveSigned(e)+'</details>'}).join(''):'<p class="quiet">'+(game.history.length?'No packets match this search.':'Nothing has been dispatched yet.')+'</p>')+'</div></section>';
}
function openModal(title,body,cls=''){
 const m=$('#modal'), wasOpen=m.open;if(!wasOpen)returnFocus=document.activeElement;
 m.className=cls;m.removeAttribute('aria-describedby');m.innerHTML='<div class="dialog-head"><h2 id="modalTitle" tabindex="-1">'+esc(title)+'</h2><button data-close aria-label="Close dialog">×</button></div>'+body;
 if(!wasOpen)m.showModal();
 else $('#modalTitle').focus({preventScroll:true});
 if(wasOpen)m.scrollTop=0;
}
function buttonFocus(selector){$(selector)?.focus({preventScroll:true})}
function openMark(c,d,k){
 const page=loc(c,k), row=page?.lines.find(l=>l.key===k);if(!row)return;
 const a=d.pins[k]??{};
 const suggested=Brief.markSources(c,k);
 const src=suggested.length?'<p class="jp-choice-help">Relevant reference: '+suggested.map(x=>esc(x.name)).join(' · ')+'. Read the submitted line and this source before marking.</p>':'<p class="jp-choice-help">Check the surrounding document and its applicable office rule before choosing a label.</p>';
 openModal('Error log · mark this line','<form id="markForm" class="modal-form" data-line="'+esc(k)+'"><p class="quiet">'+esc(page.name)+' · '+esc(row.label)+'</p><blockquote>'+esc(row.value)+'</blockquote>'+src+'<label for="issueType">What kind of discrepancy is this?</label><select required id="issueType" aria-describedby="issue-choice-help"><option value="">Choose an error type</option>'+Object.entries(Brief.issues).map(([t,[label]])=>'<option value="'+t+'" '+(a.type===t?'selected':'')+'>'+esc(label)+'</option>').join('')+'</select><p class="jp-choice-help" id="issue-choice-help" aria-live="polite">'+esc(Brief.help(Brief.issues,a.type,'Select a label to read its meaning. Expand the reference below to compare the possible choices.'))+'</p>'+Brief.issueGuide()+'<label for="severity">How significant is it? (Your own judgment)</label><select id="severity" aria-describedby="severity-choice-help">'+Object.entries(Brief.severities).map(([t,[label]])=>'<option value="'+t+'" '+((a.severity??'routine')===t?'selected':'')+'>'+esc(label)+'</option>').join('')+'</select><p class="jp-choice-help" id="severity-choice-help" aria-live="polite">'+esc(Brief.help(Brief.severities,a.severity??'routine','Severity is not scored.'))+'</p><label for="markNote">Your note <span class="quiet">(optional)</span></label><p class="jp-choice-help">Write what is wrong, which reference establishes it, and what needs correction. A pin on the evidence board is not an error mark.</p><textarea id="markNote" maxlength="1500" rows="3">'+esc(a.note)+'</textarea><button class="primary" type="submit">Save mark to error log</button></form>');
}
function openSettings(){openModal('Desk settings','<div class="settings-grid">'+[['focus','Focus mode','Hide the banner and decorative surfaces.'],['large','Larger dossier text','Increase the size of long reading passages and field values.'],['contrast','Stronger contrast','Increase border and text contrast.'],['sound','Soft scanner sound','Play a quiet signal on scan and dispatch.']].map(([k,l,h])=>'<label><input type="checkbox" data-pref="'+k+'" '+(game.prefs[k]?'checked':'')+'><span><strong>'+l+'</strong><small>'+h+'</small></span></label>').join('')+'</div><p><a href="classic.html">Open the original desk</a>. It keeps its own progress.</p>')}
function printPacket(c){openModal(c.id+' · Printable dossier','<div class="print-controls"><button class="primary" id="printNow">Print or save as PDF</button><p class="quiet">The '+c.pages.length+' source sheets and desk references. Solution and routing answers are not included.</p></div><div class="print-stack">'+[...c.pages,...c.refs].map(p=>'<article><div class="eyebrow">'+c.id+' · '+esc(p.type)+'</div><h3>'+esc(p.name)+'</h3><p>'+esc(p.intro)+'</p>'+p.p.map(x=>'<p>'+esc(x)+'</p>').join('')+'<dl>'+p.lines.map(l=>'<div><dt>'+esc(l.label)+'</dt><dd>'+esc(l.value)+'</dd></div>').join('')+'</dl></article>').join('')+'</div>','print-modal')}
function transition(s){sourceReturn=null;const c=current(),d=docket(c);d.step=s;notice='';save();render();window.JPMotion.reveal($('#screen .stage'));window.JPMotion.to($('#stageTitle'),'nearest',true);announce(stages[s]);}
function setView(v){const changed=view!==v;view=v;notice='';if(v==='wiki'&&location.hash!=='#psych-wiki')history.replaceState(null,'',location.pathname+location.search+'#psych-wiki');else if(v==='redaction'&&location.hash!=='#redaction')history.replaceState(null,'',location.pathname+location.search+'#redaction');else if(v==='levels'&&location.hash!=='#levels')history.replaceState(null,'',location.pathname+location.search+'#levels');else if(v==='achievements'&&location.hash!=='#achievements')history.replaceState(null,'',location.pathname+location.search+'#achievements');else if((v!=='guide'&&location.hash.startsWith('#guide-'))||(v!=='levels'&&location.hash==='#levels')||(v!=='achievements'&&location.hash==='#achievements')||(v!=='wiki'&&location.hash==='#psych-wiki')||(v!=='redaction'&&location.hash==='#redaction'))history.replaceState(null,'',location.pathname+location.search);render();const pane=$('#'+(v==='desk'?'workbench':v+'View'));if(changed)window.JPMotion.reveal(v==='guide'?pane.querySelector('.guide-cover'):pane);window.JPMotion.top(pane)}
function jump(k){const c=current(),d=docket(c),p=loc(c,k);if(!p)return;d.doc=p.id;d.step=1;d.compare=false;notice='';save();render();const e=$('#line-'+k);if(e){e.setAttribute('tabindex','-1');window.JPMotion.reveal($('#screen .stage'));window.JPMotion.to(e,'center',true);}}
const fieldLabel=(c,k)=>(k==='dxRuling'?'Fictional diagnosis':Study.label(k)??DX.rulingNotes.find(([id])=>id===k)?.[1])??(k==='policy'&&c?.diagnostic?'Documentation completeness and handoff':reportLabels[k]);
const worksheetFields=c=>Psych.worksheet(c,B.fieldsFor?.(c)??B.fields);
function validatePrep(c,d){
 const s=G.clean(c,d), missing=reportCheck(c,d), errors=[];
 if(d.category!==c.cat.key)errors.push('sort the folder into the department named by the requested service');
 if(s.junk)errors.push('recycle the duplicate or blank scans');
 if(s.rotated)errors.push('rotate the remaining upside-down pages');
 if(!s.order)errors.push('put the numbered source pages in order');
 if(missing.length)errors.push('complete '+missing.map(k=>fieldLabel(c,k).toLowerCase()).join(', '));
 if(Object.values(d.pins).some(p=>p.type==='other'))errors.push('review unclassified queries in the error log and choose a specific issue type or remove the query');
 const study=Study.check(c,d.memo);
 if(study.wrong.length)errors.push('revisit the Psych Wiki and these reasoning sections: '+study.wrong.map(Study.label).join(', '));
 if(DX.rulingCheck(c,d.memo).wrong)errors.push('recheck your fictional diagnosis against F-2, F-3 and F-4 and the Diagnosis desk manual');
 const v=B.checkWorksheet(c,d.verify), names=keys=>keys.map(k=>worksheetFields(c).find(f=>f[0]===k)?.[1]?.toLowerCase()??k).join(', ');
 if(v.missing.length)errors.push('fill worksheet fields: '+names(v.missing));
 if(v.wrong.length)errors.push('check worksheet values: '+names(v.wrong));
 if(!d.signer.name?.trim()||!d.signer.desk?.trim())errors.push('enter a fictional clerk name and desk code');
 if(!signed(d))errors.push('draw a signature on both sheets');
 return errors;
}
function scan(c,d){
 const errors=validatePrep(c,d);
 if(errors.length){notice='This packet is not ready to load. Resolve the checklist items below.';render();window.JPMotion.to($('#notice'));return}
 d.scan={id:'SCAN-'+String(c.n).padStart(5,'0'),pages:c.pages.length+2+(Object.keys(d.pins).length?1:0)};sound();notice='Packet scanned and held in the outgoing tray. The recipient directory is open below; complete the routing slip and send when ready.';save();render();buttonFocus('#loadScanner');
}
function send(c,d){
 if(!d.scan||validatePrep(c,d).length){d.scan=null;notice='Finish the worksheet and signatures, then scan the packet before dispatch.';save();render();return}
 const routing=G.routeCheck(c,d);
 if(routing.length){notice='Routing slip needs attention: '+routing.map(k=>G.routeFields.find(f=>f[0]===k)[1]).join(', ')+'. Compare each field with the directory.';const open=$('#directory')?.open;render();$('#directory').open=!!open;window.JPMotion.to($('#notice'));return}
 const audit=G.audit(c,d);
 if(!audit.ok){Close.noteReview(d,audit);auditReview=audit;d.scan=null;notice='The supervisor has returned your REVIEW for revision; no dispatch was sent.';save();render();window.JPMotion.to($('.audit-result'));return}
 const receipt='PB-R'+String(game.history.length+1).padStart(5,'0'),previousRank=Levels.snapshot(game).earned.id;
 const record={n:c.n,id:c.id,nm:c.nm,event:c.event,category:c.cat.key,...(c.profile?{profile:c.profile}:{}),...(c.psychology?{psychology:true,categoryName:c.cat.name}:{}),...(c.diagnostic?{diagnostic:true}:{}),...(c.fullClinicalReport?{fullClinicalReport:true}:{}),receipt,memo:d.memo,pins:d.pins,route:d.route,dispatch:d.dispatch,scan:d.scan,verify:d.verify,signer:d.signer,ink:d.signatures,inkColor:S.ink(game),stampText:S.stamp(game),stampColor:S.stampColor(game),sentAt:Date.now()};
 game.history.push(record);
 Filing.enqueue(game,record);
 delete game.cases[c.n];game.queue=game.queue.filter(n=>n!==c.n);
 const follow=R.schedule(G,game,c,record), followN=Number(follow?.n??follow?.idNumber);
 const hasFollow=Number.isSafeInteger(followN)&&game.queue.includes(followN);
 Close.record(game,record,d,hasFollow);Levels.record(game,record,hasFollow);
 const scheduled=Continuity.schedule(game,c,record,hasFollow);
 if(!hasFollow)Shift.queue(game);
 game.active=game.queue[0];
 const careerReceipt=Levels.snapshot(game),earnedHere=Levels.dispatchXP(record);
 notice='';auditReview=null;cleanMessage='';sound();save();render();
 openModal('Dispatch accepted','<div class="receipt"><span class="receipt-stamp" style="--jp-receipt-color:'+esc(record.stampColor)+'">'+esc(record.stampText)+'</span><p><strong>'+esc(c.id)+'</strong> was routed to '+esc(c.route.recipient)+' at '+esc(c.route.team)+'.</p><p>Receipt: <strong>'+receipt+'</strong> · '+d.scan.pages+' pages · '+Object.keys(d.pins).length+' marks</p><p><strong>Recorded disposition:</strong> '+esc(d.memo.outcome==='release'?'Released for processing':'Returned to the receiving office for corrections')+'. Your reviewed copy is retained in the archive; this receipt records a successful simulated dispatch.</p><div class="jp-level-receipt"><strong>+'+earnedHere+' career XP</strong><br>'+(careerReceipt.earned.id>previousRank?'New earned rank: Level '+careerReceipt.earned.id+' · '+esc(careerReceipt.earned.title):'Earned level '+careerReceipt.earned.id+' · '+careerReceipt.xp.toLocaleString('en-GB')+' XP total')+(record.careerLevel&&!hasFollow?'<br>Career Level '+record.careerLevel+' assignment completed.':'')+'</div>'+(hasFollow?'<p class="return-receipt">A revised copy has arrived in your tray. Your original report stays on file.</p>':'')+'</div><div class="stage-actions">'+(hasFollow?'<button class="secondary" data-return-case="'+followN+'">Open returned packet</button>':'')+Close.receipt(record,hasFollow)+Worked.button('prime:'+record.n)+(scheduled?inboxButton():'')+'<button class="secondary" id="receiptFiling">File original in Cabinet</button><button class="secondary" id="receiptArchive">View archive</button><button type="button" class="secondary" data-jp-desk-reset aria-haspopup="dialog">Desk reset</button><button class="primary" data-close>Next dossier</button></div>');
}
function enqueueIntake(confirmDiagnostic=false,collection){
 const n=Shift.queue(game,{confirmDiagnostic,collection});
 game.active=n;trayFilter='all';notice='New dossier added to your tray.';auditReview=null;cleanMessage='';
 save();render();buttonFocus('[data-case="'+n+'"]');window.JPMotion.to($('#workhead'));
}
function activateCareer(result){
 if(!result?.n)return;
 sourceReturn=null;game.active=result.n;trayFilter='all';auditReview=null;cleanMessage='';
 save();setView('desk');notice=result.resumed?'Your career assignment is back on the desk.':'Career assignment accepted: Level '+result.level.id+' · '+result.level.assignment+'.';
 const c=current();renderScreen(c,docket(c));buttonFocus('[data-case="'+result.n+'"]');window.JPMotion.to($('#workhead'));
}
function openCareer(id){
 if(view!=='levels'||window.JPAccount?.mayEdit?.()===false)return;
 const result=Levels.start(game,id,levelAdmin(),Shift,false);
 if(result.needsConsent){openDiagnosticIntake(result.level.id);return;}
 if(result.error){announce(result.error);render();return;}
 activateCareer(result);
}
function openDiagnosticIntake(careerId=null){
 const career=careerId==null?null:Levels.find(careerId);
 if(careerId!=null&&(!career||career.profile!=='diagnostic'||!Levels.mayAccess(game,career.id,levelAdmin())))return;
 diagnosticRequest=game;diagnosticLevelRequest=career?.id??null;
 openModal('Fictional diagnostic dossier','<div class="jp-diagnostic-warning"><p class="eyebrow">SIMULATION ONLY</p><p id="jp-diagnostic-description">This dossier asks you to make a fictional diagnosis for an invented client. It is not a real psychological assessment, diagnosis, or advice.</p><p>You’ll compare real DSM-5-TR diagnosis names, but all clients and records are fictional. These are simplified study cases, not the full diagnostic criteria or a real test. New packets require the evidence and reasoning worksheet in addition to the signed opinion. Never enter real symptoms, names, or health details.</p>'+(career?'<p><strong>Career assignment:</strong> Level '+career.id+' · '+esc(career.assignment)+'.</p>':'')+'<label class="jp-diagnostic-collection" for="jp-diagnostic-collection">Case collection</label><select id="jp-diagnostic-collection" '+(career?'disabled':'')+'>'+DX.collections.filter(([id])=>!career||id===career.collection).map(([id,label])=>'<option value="'+esc(id)+'">'+esc(label)+'</option>').join('')+'</select><label class="jp-diagnostic-consent" for="jp-diagnostic-ack"><input type="checkbox" id="jp-diagnostic-ack"> <span>I understand I’m diagnosing a fictional character, not assessing a real person.</span></label><div class="stage-actions"><button type="button" class="secondary" data-close>Cancel</button><button type="button" class="primary" id="confirmDiagnosticIntake" disabled>Add fictional dossier</button></div></div>','jp-diagnostic-modal');
 $('#modal').setAttribute('aria-describedby','jp-diagnostic-description');
 $('#modalTitle').focus({preventScroll:true});
}
function invalidate(d){d.scan=null;d.signatures={};notice='';auditReview=null}
document.addEventListener('click',e=>{
 if(addonEvent(e))return;
 const b=e.target.closest('button');if(!b)return;
 const c=current(),d=docket(c);
 if(b.hasAttribute('data-close')){$('#modal').close();return}
 if(b.dataset.screenJump){
  if(b.dataset.screenJump==='ledger'){
   screenJumpOrigin=b;
   const dest=$('#ledgerPanel');
   dest.setAttribute('tabindex','-1');
   window.JPMotion.to(dest,'start',true);
  }else{
   const dest=screenJumpOrigin?.isConnected?screenJumpOrigin:$('#workbench');
   window.JPMotion.to(dest,'center',true);
  }
  return;
 }
 if(b.id==='navGuide'){setView('guide');return}
 if(b.id==='navDesk'||b.hasAttribute('data-guide-desk')){setView('desk');return}
 if(b.hasAttribute('data-jp-open-redaction')||b.id==='navRedaction'){
  redactionOrigin=b.id==='navRedaction'?'archive':'specialist';
  const specialists=$('#jp-specialist-dialog');if(specialists.open)specialists.close();
  setView('redaction');return;
 }
 if(b.id==='redactionToDesk'){setView('desk');return}
 if(b.id==='redactionBack'){
  if(redactionOrigin==='archive'){setView('archive');buttonFocus('#navRedaction');}
  else {setView('desk');const opener=window.matchMedia('(max-width:700px)').matches?$('[data-jp-specialist-open]'):$('#jp-open-specialists');opener.focus({preventScroll:true});opener.click();}
  return;
 }
 if(b.dataset.archiveJump){
  const targets={retrieval:'#jp-archive-retrieval',closing:'#jp-closeout-queue-title',dispatches:'#jp-archive-dispatches'},dest=$(targets[b.dataset.archiveJump]||'#archiveView');
  if(dest){dest.tabIndex=-1;window.JPMotion.to(dest,'start',true);}
  return;
 }
 if(b.id==='navArchive'||b.id==='receiptArchive'){if($('#modal').open)$('#modal').close();setView('archive');return}
 if(b.id==='trayLogbook'||b.id==='jp-brief-logbook'){setView('archive');const title=$('#jp-closeout-queue-title');if(title){title.tabIndex=-1;window.JPMotion.to(title,'start',true);}return}
 if(b.id==='receiptFiling'){if($('#modal').open)$('#modal').close();setView('cabinet');window.JPMotion.to($('#jp-physical-filing-title'),'start',true);return}
 if(b.id==='navCabinet'||b.hasAttribute('data-jp-brief-cabinet')){setView('cabinet');if(b.hasAttribute('data-jp-brief-cabinet'))window.JPMotion.to($('#jp-physical-filing-title'),'start',true);return}
 if(b.id==='navPsychWiki'||b.id==='guideOpenWiki'||b.id==='openWikiFromReport'){
  wikiReturn=b.id==='openWikiFromReport'?game.active:null;
  if(wikiReturn){wikiTopic='method';wikiQuery='';}
  setView('wiki');return;
 }
 if(b.id==='wikiBackReport'&&wikiReturn===game.active){setView('desk');buttonFocus('#openWikiFromReport');return;}
 if(view==='wiki'&&Wiki.keys.includes(b.dataset.wikiTopic)){wikiTopic=b.dataset.wikiTopic;render();window.JPMotion.to($('#wikiTopicTitle'),'start',true);return;}
 if(b.id==='navLevels'||b.id==='guideOpenLevels'||b.id==='accountOpenLevels'){setView('levels');return}
 if(b.dataset.jpLevelFilter&&['all','unlocked','locked'].includes(b.dataset.jpLevelFilter)&&view==='levels'){levelFilter=b.dataset.jpLevelFilter;render();buttonFocus('[data-jp-level-filter="'+levelFilter+'"]');return;}
 if(b.dataset.jpCareerLevel){openCareer(Number(b.dataset.jpCareerLevel));return;}
 if(b.id==='navAchievements'||b.id==='guideOpenAchievements'){setView('achievements');return}
 if(b.id==='navStationery'){setView('stationery');return}
 if(b.dataset.archiveOpen){openRecord(Number(b.dataset.archiveOpen));return}
 if(b.dataset.returnReport){openRecord(Number(b.dataset.returnReport));return}
 if(b.dataset.returnCase){if($('#modal').open)$('#modal').close();game.active=Number(b.dataset.returnCase);auditReview=null;cleanMessage='';save();setView('desk');return}
 if(b.id==='navAccount'){setView('account');return}
 if(b.id==='navSettings'){openSettings();return}
 if(b.id==='handbook'){openHandbook();return}
 if(b.id==='compareOpen'||b.id==='compareClose'){d.compare=b.id==='compareOpen';save();renderScreen(c,d);window.JPMotion.reveal($('#screen .stage'));buttonFocus(d.compare?'#compareGroup':'#compareOpen');return}
 if(b.id==='runCompare'){for(const pair of visiblePairs(c,d))d.compared[pair[0]]=true;save();renderScreen(c,d);buttonFocus('#runCompare');announce('Comparison results shown');return}
 if(b.id==='hideCompare'){d.compared={};save();renderScreen(c,d);buttonFocus('#runCompare');return}
 if(b.id==='verifySheet'){const v=B.checkWorksheet(c,d.verify);const labels=ks=>ks.map(k=>worksheetFields(c).find(x=>x[0]===k)?.[1]??k).join(', ');const t=[v.missing.length?'Missing: '+labels(v.missing)+'.':'',v.wrong.length?'Recheck: '+labels(v.wrong)+'.':''].filter(Boolean).join(' ');$('#verifyStatus').textContent=t||'All worksheet fields checked. Ready to sign once the report is written.';return}
 if(b.dataset.inkAction){inkAction(d,b.dataset.pad,b.dataset.inkAction);return}
 if(b.dataset.manual!==undefined){selectManual(Number(b.dataset.manual));return}
 if(b.id==='addIntake'){
  if(Shift.current(game)==='diagnostic'){openDiagnosticIntake();return}
  enqueueIntake();return;
 }
 if(b.id==='confirmDiagnosticIntake'){
  if(diagnosticRequest!==game||!$('#modal').open||!$('#jp-diagnostic-ack')?.checked)return;
  if(window.JPAccount?.mayEdit?.()===false)return;
  if(diagnosticLevelRequest!=null){
   const l=Levels.find(diagnosticLevelRequest);
   if(view!=='levels'||!l||l.profile!=='diagnostic'||!Levels.mayAccess(game,l.id,levelAdmin())||$('#jp-diagnostic-collection')?.value!==l.collection)return;
   const result=Levels.start(game,l.id,levelAdmin(),Shift,true);
   if(result.error||result.needsConsent)return;
   diagnosticRequest=null;diagnosticLevelRequest=null;$('#modal').close();activateCareer(result);return;
  }
  if(view!=='desk'||Shift.current(game)!=='diagnostic')return;
  const collection=$('#jp-diagnostic-collection')?.value;
  if(!DX.collections.some(([id])=>id===collection))return;
  diagnosticRequest=null;diagnosticLevelRequest=null;$('#modal').close();enqueueIntake(true,collection);return;
 }
 if(b.dataset.case){sourceReturn=null;game.active=Number(b.dataset.case);notice='';auditReview=null;cleanMessage='';save();render();buttonFocus('[data-case="'+game.active+'"]');window.JPMotion.to($('#workhead'));return}
 if(b.hasAttribute('data-jp-brief-return')){
  if(sourceReturn?.n!==c.n)return;
  const target=sourceReturn.key;sourceReturn=null;d.step=2;d.compare=false;notice='';save();render();
  const field=document.getElementById(target==='dxRuling'?'dxRuling':'verify-'+target);if(field)window.JPMotion.to(field,'center',true);
  return;
 }
 if(b.dataset.jpBriefSource){
  const key=b.dataset.jpBriefField,id=b.dataset.jpBriefSource;
  if(view!=='desk'||d.step!==2||!Brief.worksheetSources(c,key).some(p=>p.id===id)||!allPages(c,d).some(p=>p.id===id))return;
  sourceReturn={n:c.n,key};d.doc=id;d.step=1;d.compare=false;notice='';save();render();
  window.JPMotion.to($('#stageTitle'),'nearest',true);announce('Reference opened. Return to your report field when ready.');return;
 }
 if(b.dataset.step!==undefined){transition(Number(b.dataset.step));return}
 if(b.dataset.move){const i=d.packet.findIndex(x=>x.id===b.dataset.move),j=i+Number(b.dataset.dir);if(j<0||j>=d.packet.length||i<0)return;[d.packet[i],d.packet[j]]=[d.packet[j],d.packet[i]];invalidate(d);save();render();const sel='[data-move="'+b.dataset.move+'"][data-dir="'+b.dataset.dir+'"]';buttonFocus($(sel)?.disabled?'[data-move="'+b.dataset.move+'"][data-dir="'+(-Number(b.dataset.dir))+'"]':sel);announce('Page moved to position '+(j+1));return}
 if(b.dataset.rotate){const p=d.packet.find(x=>x.id===b.dataset.rotate);if(!p)return;p.angle=p.angle?0:180;invalidate(d);save();render();buttonFocus('[data-rotate="'+p.id+'"]');announce(p.angle?'Page rotated upside down':'Page upright');return}
 if(b.dataset.discard){const i=d.packet.findIndex(x=>x.id===b.dataset.discard&&x.kind!=='source');if(i<0)return;d.discarded.push(d.packet.splice(i,1)[0]);if(d.doc===b.dataset.discard)d.doc=d.packet[0].id;invalidate(d);save();render();announce('Non-source scan moved to recycling');return}
 if(b.dataset.restore!==undefined){const i=Number(b.dataset.restore);if(!d.discarded[i])return;d.packet.push(d.discarded.splice(i,1)[0]);invalidate(d);save();render();announce('Scan restored to end of packet');return}
 if(b.dataset.tidy){d.tidied??={};d.tidied[b.dataset.tidy]=true;cleanMessage={ink:'Ink wiped off the desk mat.',clips:'Clips sorted into the stationery drawer.',scraps:'Scraps recycled.'}[b.dataset.tidy];save();render();buttonFocus('.desk-mat button:not([hidden])');announce(cleanMessage);return}
 if(b.dataset.page){d.compare=false;d.doc=b.dataset.page;save();renderScreen(c,d);window.JPMotion.reveal($('.bureau-paper'),'paper');buttonFocus('#docPage');return}
 if(b.dataset.stickyAction){
  const {stickyAction:action,stickyPage:pageId,stickyLine:lineKey}=b.dataset;
  if(action==='jump'){
   const page=allPages(c,d).find(p=>(p.kind==='source'&&p.src===pageId)||(p.id===pageId&&c.refs.some(ref=>ref.id===pageId)));
   if(!page)return;
   d.doc=page.id;d.step=1;d.compare=false;notice='';save();render();
   const target=document.getElementById('line-'+lineKey);
   if(target){target.setAttribute('tabindex','-1');window.JPMotion.to(target,'center',true);}
   return;
  }
  if(action==='toggle'){
   const result=Tabs.toggle(c,d,pageId,lineKey);
   if(result==='full'){announce('The sticky tab tray is full. Remove one before adding another.');return}
   if(result!=='added'&&result!=='removed')return;
   save();renderScreen(c,d);
   const target=[...document.querySelectorAll('[data-sticky-action="toggle"]')].find(x=>x.dataset.stickyPage===pageId&&x.dataset.stickyLine===lineKey);
   target?.focus({preventScroll:true});
   announce(result==='added'?'Evidence bookmarked in Sticky tabs.':'Sticky tab removed.');
   return;
  }
  if(action==='remove'&&Tabs.remove(c,d,pageId,lineKey)){
   save();renderScreen(c,d);buttonFocus($('[data-sticky-action="remove"]')?'[data-sticky-action="remove"]':'.jp-sticky-tray summary');announce('Sticky tab removed.');
  }
  return;
 }
 if(b.dataset.jump){jump(b.dataset.jump);return}
 if(b.dataset.mark){openMark(c,d,b.dataset.mark);return}
 if(b.dataset.remove){delete d.pins[b.dataset.remove];invalidate(d);save();render();buttonFocus('.pin-actions button');announce('Mark removed from the log');return}
 if(b.id==='packetPrint'){printPacket(c);return}
 if(b.id==='printNow'){window.print();return}
 if(b.id==='loadScanner'){scan(c,d);return}
 if(b.id==='sendPacket'){send(c,d);return}
 if(b.id==='searchArchive'){archiveQuery=$('#archiveSearch').value;renderArchive();buttonFocus('#archiveSearch');return}
});
$('#modal').addEventListener('close',()=>{diagnosticRequest=null;diagnosticLevelRequest=null;if(returnFocus?.isConnected)returnFocus.focus({preventScroll:true});else if(view==='desk')$('#workbench').focus({preventScroll:true})});
document.addEventListener('submit',e=>{
 if(e.target.id==='psychWikiSearch'&&view==='wiki'){e.preventDefault();wikiQuery=$('#psychWikiQuery').value.trim().slice(0,80);const matches=Wiki.search(wikiQuery);if(matches.length&&!matches.includes(wikiTopic))wikiTopic=matches[0];render();buttonFocus('#psychWikiQuery');return;}
 if(addonEvent(e))return;
 if(e.target.id!=='markForm')return;e.preventDefault();
 const c=current(),d=docket(c),k=e.target.dataset.line, type=$('#issueType').value;
 if(!type)return;
 d.pins[k]={type,severity:$('#severity').value,note:$('#markNote').value.trim()};invalidate(d);save();$('#modal').close();render();buttonFocus('[data-mark="'+k+'"]');announce('Mark saved to error log');
});
document.addEventListener('input',e=>{
 if(addonEvent(e))return;
 const t=e.target,c=current(),d=docket(c);
 if(t.dataset.memo!==undefined&&t.tagName==='TEXTAREA'){d.memo[t.dataset.memo]=t.value;invalidate(d);save();}
 if(t.dataset.route){d.route[t.dataset.route]=t.value;const count=$('#jp-route-filled');if(count)count.textContent=G.routeFields.filter(([k])=>String(d.route[k]??'').trim()).length;save()}
 if(t.dataset.verify){d.verify[t.dataset.verify]=t.value;invalidate(d);save();$('#verifyStatus').textContent='Not checked since the last edit.'}
 if(t.dataset.signer){d.signer[t.dataset.signer]=t.value;invalidate(d);save();paintPads(d);updateInkStatus(d);}
 if(t.id==='dispatchNote'){d.dispatch=t.value;save()}
});
document.addEventListener('change',e=>{
 const t=e.target;
 if(t.id==='issueType'){$('#issue-choice-help').textContent=Brief.help(Brief.issues,t.value,'Choose the error type.');return;}
 if(t.id==='severity'){$('#severity-choice-help').textContent=Brief.help(Brief.severities,t.value,'Severity is not scored.');return;}
 if(t.id==='jp-diagnostic-ack'){const confirm=$('#confirmDiagnosticIntake');if(confirm)confirm.disabled=!t.checked;return;}if(addonEvent(e))return;if(t.id==='recordPaperSelect'){updateRecordPaper(t.value);return}
 if(t.id==='jp-diagnostic-collection')return;
 if(t.id==='jp-ach-filter'&&Awards.filters.includes(t.value)){awardFilter=t.value;render();buttonFocus('#jp-ach-filter');return}
 if(t.id==='jp-ach-notice'){Awards.mute(game,!t.checked);if(!t.checked)awardNotices.clear();save();return}
 const c=current(),d=docket(c);
 if(t.id==='trayFilter'){trayFilter=t.value;renderTray();return}
 if(t.id==='jp-shift-profile'&&Shift.options.some(([key])=>key===t.value)){game.shiftProfile=t.value;save();renderTray();announce('Next arrival: '+Shift.options.find(([key])=>key===t.value)[1]+'. Existing folders are unchanged.');return}
 if(t.id==='compareGroup'){d.compareGroup=t.value;save();renderScreen(c,d);buttonFocus('#compareGroup');return}
 if(t.id==='category'){d.category=t.value;invalidate(d);save();render();buttonFocus('#category');return}
 if(t.id==='docPage'){d.compare=false;d.doc=t.value;save();renderScreen(c,d);window.JPMotion.reveal($('.bureau-paper'),'paper');buttonFocus('#docPage');return}
 if(t.checked&&c.study?.some(q=>q.id===t.dataset.dxStudy)){d.memo[t.dataset.dxStudy]=t.value;invalidate(d);save();return;}
 if(t.id==='dxRuling'&&c.ruling){d.memo.dxRuling=t.value;invalidate(d);save();return}
 if(t.id==='outcome'){d.memo.outcome=t.value;$('#outcome-detail').textContent=Brief.help(Brief.disposition,t.value,'Choose what should happen to the paperwork.');invalidate(d);save();return}
 if(t.id==='archiveCategory'){archiveFilter=t.value;archiveQuery=$('#archiveSearch').value;renderArchive();buttonFocus('#archiveCategory');return}
 if(t.dataset.pref){game.prefs[t.dataset.pref]=t.checked;save();render();if(t.dataset.pref==='sound'&&t.checked)sound()}
});
document.addEventListener('keydown',e=>{if(e.target.id==='archiveSearch'&&e.key==='Enter'){archiveQuery=e.target.value;renderArchive();buttonFocus('#archiveSearch')}});
/* Additional bureau tools are initialized below. */
const inkNames={review:'Verification worksheet & report',transmittal:'Outgoing transmittal'};
const visiblePairs=(c,d,all=B.pairs(c))=>all.some(row=>row[1]===d.compareGroup)?all.filter(row=>row[1]===d.compareGroup):all;
function compareDesk(c,d){
 const pairs=Psych.pairs(c,B.pairs(c)), rows=visiblePairs(c,d,pairs);
 const groups=(B.groupsFor?.(c)??B.groups).filter(([g])=>g==='all'||pairs.some(row=>row[1]===g));
 return '<div class="stage-body compare-body"><div class="compare-head"><div><div class="eyebrow">REGISTER REVIEW · '+c.id+'</div><h4>Case comparison desk</h4></div><button class="secondary" id="compareClose">Back to documents</button></div><p class="quiet">Read the submitted and reference values side by side. Check the visible pairs when you want feedback. Nothing is marked or filled in for you.</p><p class="quiet">'+rows.length+' of '+pairs.length+' checks shown</p><div class="stage-actions compare-controls"><label>Show checks<select id="compareGroup">'+groups.map(([k,l])=>'<option value="'+k+'" '+(d.compareGroup===k?'selected':'')+'>'+l+'</option>').join('')+'</select></label><button class="primary" id="runCompare">Check visible pairs</button><button type="button" class="tiny jp-number-shortcut" data-jp-number-open aria-haspopup="dialog" aria-controls="jp-number-tools">Number Tools</button><button type="button" class="tiny jp-reading-shortcut" data-jp-reading-open="parts" aria-haspopup="dialog" aria-controls="jp-reading-tools">Read in parts</button><button class="secondary" id="hideCompare">Hide verdicts</button></div><div class="comparison-grid">'+rows.map(([key,group,title,submitted,expected,pass,ref])=>'<article class="compare-row"><div class="compare-title"><div><h4>'+esc(title)+'</h4><small>'+esc(ref)+'</small></div>'+(d.compared[key]?'<span class="compare-verdict '+(pass?'pass':'mismatch')+'">'+(pass?'✓ Meets rule':'! Needs review')+'</span>':'')+'</div><dl><div><dt>On file</dt><dd>'+esc(submitted)+'</dd></div><div><dt>Expected / allowed</dt><dd>'+esc(expected)+'</dd></div></dl><div class="stage-actions"><button class="tiny" data-jump="'+key+'" aria-label="Open source for '+esc(title)+'">Open source</button><button class="tiny" data-mark="'+key+'" aria-label="Mark source for '+esc(title)+'">'+(d.pins[key]?'Edit mark':'Mark source')+'</button></div></article>').join('')+'</div></div>';
}
function worksheet(c,d){
 return '<div class="memo-paper verify-paper"><div class="eyebrow">OFFICIAL VERIFICATION WORKSHEET · '+c.id+'</div><h4>Transcribe the correct data</h4><p class="quiet">This is the clean official copy. For each field, use the reference or calculation indicated below, even when the submitted paperwork differs. Use Read to open that sheet, then Return to report field to resume. Nothing is copied or filled in automatically.</p><div class="verify-grid">'+worksheetFields(c).map(([k,l,h])=>'<div class="verify-field '+(k==='sourceNote'?'span-all':'')+'"><label for="verify-'+k+'">'+esc(l)+'</label>'+(k==='sourceNote'?'<textarea id="verify-'+k+'" data-verify="'+k+'" rows="2" maxlength="1600" aria-describedby="hint-'+k+'">'+esc(d.verify[k])+'</textarea>':'<input id="verify-'+k+'" data-verify="'+k+'" type="text" maxlength="150" autocomplete="off" spellcheck="false" aria-describedby="hint-'+k+'" value="'+esc(d.verify[k])+'">')+'<small id="hint-'+k+'">'+esc(h)+'</small>'+Brief.sourceButtons(c,k)+'</div>').join('')+'</div><div class="stage-actions"><button type="button" class="tiny jp-number-shortcut" data-jp-number-open aria-haspopup="dialog" aria-controls="jp-number-tools">Number Tools</button><button class="secondary" id="verifySheet">Check worksheet</button><span id="verifyStatus" class="quiet" role="status">No entries are filled automatically.</span></div></div>';
}
function signed(d){return Object.keys(inkNames).every(k=>B.validInk(d.signatures[k]))}
function signDesk(c,d){
 const out=d.memo.outcome==='release'?'Release for processing':d.memo.outcome==='corrections'?'Return for corrections':'No disposition yet';
 const unfinished=reportCheck(c,d).length>0||!B.checkWorksheet(c,d.verify).ok;
 return '<div class="stage-body signing"><p class="quiet">Sign both papers with a mouse, pen, touch, or the keyboard. Use a fictional name and invented ink mark, not a real signature. Changes to the signed paperwork clear its ink so you can sign the revised version.</p>'+(unfinished?'<p class="sign-warning">Your worksheet or written report is unfinished. You can practise your ink here, but any further report edits will clear it.</p>':'')+'<div class="route-fields signer-fields">'+[['name','Fictional clerk name'],['desk','Desk code of your choice']].map(([k,l])=>'<label for="signer-'+k+'">'+l+'<input type="text" id="signer-'+k+'" data-signer="'+k+'" maxlength="60" autocomplete="off" spellcheck="false" value="'+esc(d.signer[k])+'"></label>').join('')+'</div><p class="sign-keys"><strong>Keyboard pen:</strong> focus a pad, press <kbd>Space</kbd> to lower the pen, use the arrow keys to draw, then press <kbd>Space</kbd> to lift it.</p>'+Object.entries(inkNames).map(([k,n],i)=>'<section class="signature-paper"><div class="signature-header"><div><div class="eyebrow">SIGNATURE 0'+(i+1)+' · '+c.id+'</div><h4 id="signature-'+k+'">'+n+'</h4></div><span class="pill" data-ink-status="'+k+'">'+(B.validInk(d.signatures[k])?'✓ Signed':'Awaiting ink')+'</span></div><p>'+ (k==='review'?'I attest that the worksheet reflects the active register and that my report describes this packet.':'I certify that the outgoing packet is prepared for this disposition: <strong>'+esc(out)+'</strong>.')+'</p><canvas class="ink-pad" data-pad="'+k+'" width="720" height="250" tabindex="0" aria-labelledby="signature-'+k+'">Draw a fictional signature.</canvas><div class="stage-actions ink-controls"><button class="tiny" data-ink-action="undo" data-pad="'+k+'">Undo last stroke</button><button class="tiny" data-ink-action="clear" data-pad="'+k+'">Clear pad</button><span class="quiet" data-pen-status="'+k+'">Pen lifted</span></div></section>').join('')+'<div class="stage-actions"><button class="secondary" data-step="2">Back to report</button><button class="primary" data-step="4">Open scan station</button></div></div>';
}
const padStates=new WeakMap();
const clamp=(x,lo=0,hi=1)=>Math.max(lo,Math.min(hi,x));
function updateInkStatus(d){
 for(const k of Object.keys(inkNames)){const e=$('[data-ink-status="'+k+'"]');if(e)e.textContent=B.validInk(d.signatures[k])?'✓ Signed':d.signatures[k]?.length?'Draw a longer mark':'Awaiting ink'}
}
function redrawPad(p,d,k){
 const g=p.getContext('2d');if(!g)return;
 const w=p.width,h=p.height;g.clearRect(0,0,w,h);
 g.strokeStyle='#c9a0b7';g.lineWidth=1;g.setLineDash([6,7]);g.beginPath();g.moveTo(20,.76*h);g.lineTo(w-20,.76*h);g.stroke();g.setLineDash([]);
 g.strokeStyle=S.ink(game);g.fillStyle=S.ink(game);g.lineWidth=3.7;g.lineJoin='round';g.lineCap='round';
 for(const stroke of d.signatures[k]??[]){if(!stroke.length)continue;if(stroke.length===1){g.beginPath();g.arc(stroke[0][0]*w,stroke[0][1]*h,1.9,0,Math.PI*2);g.fill();continue}g.beginPath();stroke.forEach((v,i)=>{g[i?'lineTo':'moveTo'](v[0]*w,v[1]*h)});g.stroke()}
 const ps=padStates.get(p);if(ps?.keyboard){g.strokeStyle='#9d3a68';g.lineWidth=1.5;g.beginPath();g.arc(ps.cursor[0]*w,ps.cursor[1]*h,6,0,Math.PI*2);g.stroke()}
}
function paintPads(d){
 for(const p of document.querySelectorAll('canvas[data-pad]')){
  const k=p.dataset.pad;
  if(!padStates.has(p)){
   const st={pointer:null,stroke:null,keyboard:false,cursor:[.18,.54]};padStates.set(p,st);
   function point(ev){const b=p.getBoundingClientRect();return [clamp((ev.clientX-b.left)/b.width),clamp((ev.clientY-b.top)/b.height)]}
   function begin(v){const ss=d.signatures[k]??(d.signatures[k]=[]);if(ss.length>=32)return;st.stroke=[v];ss.push(st.stroke);d.scan=null;redrawPad(p,d,k)}
   function append(v){if(!st.stroke||st.stroke.length>=320)return;const q=st.stroke.at(-1),dist=Math.hypot(v[0]-q[0],v[1]-q[1]);if(dist<.003)return;if(dist>.09&&st.stroke.length<319)st.stroke.push([(q[0]+v[0])/2,(q[1]+v[1])/2]);st.stroke.push(v);redrawPad(p,d,k)}
   function end(){st.stroke=null;st.pointer=null;updateInkStatus(d);save()}
   p.addEventListener('pointerdown',e=>{if(e.button!==0||st.pointer!==null)return;p.focus({preventScroll:true});e.preventDefault();st.keyboard=false;st.pointer=e.pointerId;p.setPointerCapture?.(e.pointerId);begin(point(e))});
   p.addEventListener('pointermove',e=>{if(st.pointer===e.pointerId)append(point(e))});
   p.addEventListener('pointerup',e=>{if(st.pointer===e.pointerId){append(point(e));end()}});
   for(const event of ['pointercancel','lostpointercapture'])p.addEventListener(event,e=>{if(st.pointer===e.pointerId)end()});
   p.addEventListener('keydown',e=>{
    if(![' ','ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key))return;e.preventDefault();st.keyboard=true;
    if(e.key===' '){if(st.stroke){end();$('[data-pen-status="'+k+'"]').textContent='Pen lifted'}else{begin(st.cursor.slice());$('[data-pen-status="'+k+'"]').textContent='Pen down'}redrawPad(p,d,k);return}
    const a=st.cursor.slice(),speed=e.shiftKey?.045:.023;
    if(e.key==='ArrowLeft')a[0]-=speed;if(e.key==='ArrowRight')a[0]+=speed;if(e.key==='ArrowUp')a[1]-=speed*1.6;if(e.key==='ArrowDown')a[1]+=speed*1.6;
    st.cursor=a.map(x=>clamp(x,.02,.98));if(st.stroke)append(st.cursor.slice());redrawPad(p,d,k);updateInkStatus(d);save();
   });
   p.addEventListener('blur',()=>{if(st.keyboard){if(st.stroke)end();st.keyboard=false;redrawPad(p,d,k);$('[data-pen-status="'+k+'"]').textContent='Pen lifted'}});
  }
  redrawPad(p,d,k);
 }
}
function inkAction(d,k,kind){
 const p=$('canvas[data-pad="'+k+'"]');if(!p)return;
 const st=padStates.get(p);if(st){st.stroke=null;st.pointer=null;st.keyboard=false;}
 if(kind==='clear')d.signatures[k]=[];else d.signatures[k]?.pop();
 d.scan=null;redrawPad(p,d,k);updateInkStatus(d);save();announce(kind==='clear'?'Signature pad cleared':'Last stroke undone');
}
function archiveSigned(e){
 if(!e.verify||!e.ink)return '';
 const ink=k=>'<svg class="receipt-ink" viewBox="0 0 720 250" aria-label="'+esc(inkNames[k])+' signature" role="img">'+(e.ink[k]??[]).map(st=>'<polyline points="'+st.map(([x,y])=>Math.round(x*720)+','+Math.round(y*250)).join(' ')+'" fill="none" stroke="'+esc(/^#[a-f0-9]{6}$/i.test(e.inkColor??'')?e.inkColor:'#793759')+'" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>').join('')+'</svg>';
 return '<details><summary>Signed verification worksheet</summary><p>Fictional clerk: <strong>'+esc(e.signer.name)+'</strong> · Desk '+esc(e.signer.desk)+'</p><dl class="archive-report">'+worksheetFields(caseByN(e.n)).map(([k,l])=>'<div><dt>'+esc(l)+'</dt><dd>'+esc(e.verify[k])+'</dd></div>').join('')+'</dl><div class="archived-ink">'+Object.entries(inkNames).map(([k,n])=>'<figure><figcaption>'+esc(n)+'</figcaption>'+ink(k)+'</figure>').join('')+'</div></details>';
}
function openHandbook(){
 openModal('Clerk’s handbook','<p class="quiet">Petalbrook desk reference · Procedures, comparison rules and a fully worked practice example.</p><nav class="manual-toc" aria-label="Handbook contents">'+window.JourHandbook.map(([title],i)=>'<button data-manual="'+i+'" '+(i===0?'aria-current="true"':'')+'>'+String(i+1).padStart(2,'0')+' '+esc(title)+'</button>').join('')+'</nav><article id="manualPage" class="manual-page" tabindex="-1"></article>','handbook-modal');
 selectManual(0,false);
}
function selectManual(i,focus=true){
 const a=window.JourHandbook[i];if(!a)return;
 for(const b of document.querySelectorAll('[data-manual]')){if(Number(b.dataset.manual)===i)b.setAttribute('aria-current','true');else b.removeAttribute('aria-current')}
 $('#manualPage').innerHTML='<div class="eyebrow">HANDBOOK SECTION '+(i+1)+' / '+window.JourHandbook.length+'</div><h3>'+esc(a[0])+'</h3>'+a[1];
 if(focus){window.JPMotion.reveal($('#manualPage'),'paper');window.JPMotion.to($('#manualPage'),'nearest',true);}
}
function openContinuity(kind,n=null){
 let c,entry,slot,content,title;
 const archived=!game.queue.includes(n);
 if(kind==='inbox'){title='Correspondence & follow-ups';content=Continuity.inboxHTML(game,caseByN);}
 if(kind==='board'||kind==='request'){
  if(!game.queue.includes(n)&&!game.history.some(r=>r.n===n))return;
  c=caseByN(n);title=kind==='board'?'Evidence board · '+c.id:'Request evidence · '+c.id;
  content=kind==='board'?Continuity.boardHTML(game,c,archived):Continuity.requestHTML(game,c);
 }
 if(kind==='reply'){
  entry=game.continuity?.requests?.[n];
  if(!entry||Continuity.requestProgress(game,entry))return;
  c=caseByN(entry.n);entry.seen=true;save();title='Evidence reply · '+entry.receipt;content=Continuity.replyHTML(c,entry);
 }
 if(kind==='follow'){
  slot=game.continuity?.followups?.[n];
  if(!slot||slot.due>game.history.length)return;
  entry=game.history.find(r=>r.n===slot.n);if(!entry)return;
  c=caseByN(entry.n);slot.seen=true;save();title='Follow-up · '+c.nm;content=Continuity.followHTML(c,entry,slot,DX);
 }
 if(!content)return;
 ctContext={state:game,n,c,kind,entry,slot,archived};
 openModal(title,content,'jp-continuity-modal');
}
function continuationEvent(e){
 const t=e.target, action=e.type==='click'?t.closest?.('[data-jp-ct]'):null;
 if(action){
  const k=action.dataset.jpCt,v=action.dataset.ctValue,n=Number(v);
  if(k==='inbox'||k==='board'||k==='request'||k==='follow'||k==='reply'){
   openContinuity(k,k==='inbox'?null:k==='reply'?v:n);return true;
  }
  if(k==='schedule'){
   const r=game.history.find(x=>x.n===n);
   if(r&&r.closeoutStage!=='interim'&&Continuity.schedule(game,caseByN(n),r)){save();openContinuity('inbox');}
   return true;
  }
  if(k==='pin'){
   if(view!=='desk')return true;
   const c=current(),page=action.dataset.ctPage;
   if(Continuity.pin(game,c,page,v)){
    save();action.setAttribute('aria-pressed','true');action.textContent='Pinned';
    const boardButton=document.querySelector('[data-jp-ct="board"]');
    if(boardButton)boardButton.textContent='Evidence board ('+Continuity.board(game,c.n).pins.length+')';
    announce('Evidence pinned');
   }else if(Continuity.board(game,c.n).pins.some(p=>p.page===page&&p.part===v))openContinuity('board',c.n);
   else announce('Evidence board is full. Remove a pin first.');
   return true;
  }
  const a=ctContext;
  if(!a||a.state!==game||a.kind!=='board'||!$('#modal').open)return true;
  if(k==='unpin'||k==='unlink'){
   if(k==='unpin')Continuity.unpin(game,a.n,n);else Continuity.unlink(game,a.n,n);
   save();if(view==='desk')render();openContinuity('board',a.n);return true;
  }
  if(k==='jump'&&!a.archived&&game.active===a.n){
   const pin=Continuity.board(game,a.n).pins.find(p=>p.id===n);if(!pin)return true;
   const c=current(),d=docket(c);d.doc=pin.page;d.step=1;d.compare=false;$('#modal').close();save();render();
   const line=pin.part.startsWith('l-')?document.getElementById('line-'+pin.part.slice(2)):null;
   const target=line??$('.bureau-paper h4');if(target){target.tabIndex=-1;window.JPMotion.to(target,'nearest',true);}return true;
  }
  if(k==='cite'&&!a.archived&&game.active===a.n){
   const citations=Continuity.selectedCitations(game,a.n,[...$('#modal').querySelectorAll('[data-ct-cite]:checked')].map(e=>Number(e.dataset.ctCite)));
   if(!citations){$('.jp-ct-status').textContent='Select at least one pinned passage.';return true;}
   const c=current(),d=docket(c),key=c.ruling?'dxSupport':'findings',before=d.memo[key]??'';
   const next=before+(before?'\n\n':'')+citations;
   if(next.length>4000){$('.jp-ct-status').textContent='These citations won’t fit without removing some of your text. Select fewer pins.';return true;}
   d.memo[key]=next;d.step=2;invalidate(d);$('#modal').close();save();render();
   window.JPMotion.to($('#memo-'+key),'nearest',true);announce('Citations added. Explain their significance in your own words.');return true;
  }
  return true;
 }
 const a=ctContext;
 if(!a||a.state!==game||!t.closest?.('#modal'))return false;
 if(e.type==='submit'&&t.dataset.ctForm){
  e.preventDefault();
  const data=Object.fromEntries(new FormData(t));
  let result;
  if(a.kind==='board'&&t.dataset.ctForm==='link'){
   const ok=Continuity.link(game,a.n,{...data,from:Number(data.from),to:Number(data.to)});
   if(ok){save();openContinuity('board',a.n);announce('Evidence connection saved.');}
   else $('.jp-ct-status').textContent='Choose two different pins. The board holds up to 40 connections.';
   return true;
  }
  if(a.kind==='request'&&t.dataset.ctForm==='request')result=Continuity.request(game,a.c,data);
  if(a.kind==='follow'&&t.dataset.ctForm==='addendum')result=Continuity.lodge(game,a.slot,a.c,a.entry);
  if(!result)return false;
  if(!result.ok){$('.jp-ct-status').textContent=result.error;return true;}
  save();if(view==='desk')render();
  if(a.kind==='follow')openContinuity('follow',a.n);else openContinuity('inbox');
  announce(a.kind==='follow'?'Addendum filed separately.':'Fictional request sent.');return true;
 }
 if(a.kind==='follow'&&t.dataset.ctDraft&&((e.type==='input'&&t.tagName==='TEXTAREA')||(e.type==='change'&&t.tagName!=='TEXTAREA'))){
  if(Continuity.draftAdd(a.slot,t.dataset.ctDraft,t.type==='checkbox'?t.checked:t.value))save();
  return true;
 }
 return false;
}
function workedEvent(e){
 const t=e.target,trigger=e.type==='click'?t.closest?.('[data-worked-open]'):null;
 if(trigger){
  const key=trigger.dataset.workedOpen;
  if(!/^prime:[1-9]\d*$/.test(key))return true;
  const entry=game.history.find(r=>r.n===Number(key.slice(6)));
  if(!entry)return true;
  const c=caseByN(entry.n);
  const model=Worked.prime(c,entry,game,{G,B,DX,Study,Close,fields:worksheetFields(c),pairs:Psych.pairs(c,B.pairs(c)),labels:k=>fieldLabel(c,k)});
  workedContext={state:game,key,model};
  openModal('Compare worked answers',Worked.render(model,game,key,entry.id+' · '+entry.receipt),'jp-worked-modal');
  return true;
 }
 const mode=e.type==='input'&&t.matches('[data-worked-note]')?'note':e.type==='change'&&t.matches('[data-worked-grade]')?'grade':null;
 if(!mode)return false;
 const a=workedContext, parent=t.closest('[data-worked-entry]');
 if(!a||a.state!==game||parent?.dataset.workedEntry!==a.key)return true;
 const row=mode==='note'?t.dataset.workedNote:t.dataset.workedGrade;
 if(!a.model.some(s=>s.rows.some(r=>r.id===row&&(mode==='note'||r.free))))return true;
 if(Worked.edit(game,a.key,row,mode,t.value)){
  save();
  if(mode==='grade')$('#jp-worked-total').textContent=Worked.status(a.model,game,a.key);
 }
 return true;
}
function addonEvent(e){
 if(continuationEvent(e))return true;
 if(workedEvent(e))return true;
 const actions={game,caseByN,openModal,save,render,announce,openRecord};
 if(Close.handle(e,actions))return true;
 if(view==='archive'&&Retrieval.handle(e,actions))return true;
 if(view==='redaction'&&Redaction.handle(e,actions))return true;
 const ctx={game,save,render,openRecord,announce};
 if(view==='cabinet')return Filing.handle(e,ctx)===true||Cab.handle(e,ctx)===true;
 if(view==='stationery')return S.handle(e,actions)===true;
 return false;
}
function previousEntry(n){
 const meta=game.revisions?.[n];
 if(!meta)return null;
 const prev=Number(meta.previousN??meta.prevN??meta.previous??meta.from);
 return game.history.find(e=>e.n===prev)||null;
}
function returnBanner(c){
 if(!game.revisions?.[c.n])return '';
 const last=previousEntry(c.n);
 return '<div class="jp-return-banner"><div><div class="eyebrow">RETURNED TO YOUR DESK</div><strong>Revised packet</strong><small>Check what changed against the report you sent last time.</small></div>'+(last?'<button class="secondary" data-return-report="'+last.n+'">Read previous report</button>':'')+'</div>';
}
let selectedRecord=null;
function openRecord(n){
 const e=typeof n==='object'&&n!==null?n:game.history.find(x=>x.n===Number(n));
 if(!e)return;selectedRecord=e;
 const c=caseByN(e.n), labels=memoKeys(e.memo);
 const disposition=e.memo?.outcome==='release'?'Released for processing':'Returned for corrections';
 const marks=Object.entries(e.pins??{});
 const body='<div class="jp-file-copy"><div class="eyebrow">READ-ONLY DESK COPY · '+esc(e.receipt)+'</div><h3>'+esc(e.event)+'</h3><p class="quiet">'+esc(e.nm)+' · '+esc(disposition)+'</p><details class="jp-file-report" open><summary>Original supervisor report</summary><dl>'+labels.map(k=>'<div><dt>'+esc(fieldLabel(c,k))+'</dt><dd>'+esc(k==='outcome'?disposition:memoValue(e.memo,k,c)||'Not recorded')+'</dd></div>').join('')+'</dl></details><details class="jp-file-report"><summary>Original error log ('+marks.length+')</summary>'+(marks.length?'<ul>'+marks.map(([k,a])=>{const page=loc(c,k),line=page?.lines.find(l=>l.key===k);return '<li><strong>'+esc(line?.label??k)+'</strong> · '+esc(issueLabel(a.type))+(line?' · <span>'+esc(line.value)+'</span>':'')+(a.note?'<p>'+esc(a.note)+'</p>':'')+'</li>'}).join('')+'</ul>':'<p>No errors were recorded.</p>')+'</details><label for="recordPaperSelect">Open a filed sheet</label><select id="recordPaperSelect">'+[...c.pages,...c.refs].map(p=>'<option value="'+esc(p.id)+'">'+esc(p.name)+'</option>').join('')+'</select><div id="jp-record-paper"></div></div>';
 openModal('Filed copy · '+e.id,body+Continuity.nav(game,c,true)+'<div class="stage-actions">'+Worked.button('prime:'+e.n)+(c.dsm&&e.closeoutStage!=='interim'&&!game.continuity?.followups?.[c.revision?.rootN??c.n]?Continuity.btn('schedule','Schedule fictional follow-up',e.n):'')+'</div>','jp-record-modal');
 updateRecordPaper(c.pages[0].id);
}
function updateRecordPaper(id){
 if(!selectedRecord||!$('#jp-record-paper'))return;
 const c=caseByN(selectedRecord.n),p=[...c.pages,...c.refs].find(x=>x.id===id);if(!p)return;
 $('#jp-record-paper').innerHTML='<article class="jp-copy-sheet"><div class="eyebrow">'+esc(p.type)+'</div><h3>'+esc(p.name)+'</h3><p>'+esc(p.intro)+'</p>'+p.p.map(x=>'<p>'+esc(x)+'</p>').join('')+'<dl>'+p.lines.map(l=>'<div><dt>'+esc(l.label)+'</dt><dd>'+esc(l.value)+'</dd></div>').join('')+'</dl></article>';
 window.JPMotion.reveal($('#jp-record-paper .jp-copy-sheet'),'paper');
}

let guestSession=null, inCloudDesk=false;
window.JPAccount.bridge(()=>inCloudDesk?guestSession:game);
document.addEventListener('jp-desk-reset-complete',()=>{Awards.resetCompleted(game);save();if(view==='achievements')render();});
window.addEventListener('jp-level-access',()=>{
 if(diagnosticLevelRequest!=null&&!Levels.mayAccess(game,diagnosticLevelRequest,levelAdmin())&&$('#modal').open)$('#modal').close();
 if(view==='levels')render();
});
window.addEventListener('jp-account-mode',e=>{
 awardFilter='all';levelFilter='all';wikiReturn=null;
 if(diagnosticLevelRequest!=null&&$('#modal').open)$('#modal').close();
 if(e.detail.active&&!inCloudDesk)guestSession=game;
 game=seedDesk(e.detail.active?e.detail.game:(guestSession??read()));
 inCloudDesk=e.detail.active;
 if(!inCloudDesk)guestSession=null;
 notice='';auditReview=null;cleanMessage='';render();save(false);
});
window.addEventListener('jp-saving-change',e=>{
 if(window.JPAccount.isCloudMode())return;
 if(e.detail.restore){game=read(game);notice='';auditReview=null;cleanMessage='';render();}
 save(!e.detail.external);
});
window.JPSpecialistDesks.mount({document,getGame:()=>game,save});
render();save();
function openGuideAnchor(){
 const hash=location.hash.slice(1);
 if(!/^guide-[a-z-]+$/.test(hash))return;
 const target=document.getElementById(hash);
 if(!target||!$('#guideView').contains(target))return;
 if(view!=='guide')setView('guide');
 target.tabIndex=-1;
 window.JPMotion.to(target,'start',true);
}
function openDeskAnchor(){
 if(location.hash==='#psych-wiki'){setView('wiki');return;}
 if(location.hash==='#achievements'){setView('achievements');return;}
 if(location.hash==='#levels'){setView('levels');return;}
 if(location.hash==='#redaction'){redactionOrigin='specialist';setView('redaction');return;}
 openGuideAnchor();
}
openDeskAnchor();
window.addEventListener('popstate',openDeskAnchor);
