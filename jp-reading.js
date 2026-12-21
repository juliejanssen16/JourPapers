(function(){
'use strict';
const defaults={font:false,large:false,spacing:false,tint:'original',speed:'slow'};
const clean=s=>String(s??'').replace(/\s+/g,' ').trim();
function prefs(input){
 return {font:input?.font===true,large:input?.large===true,spacing:input?.spacing===true,
  tint:['cream','lavender'].includes(input?.tint)?input.tint:'original',speed:input?.speed==='normal'?'normal':'slow'};
}
function sections(blocks){
 return blocks.flatMap(({label,text,paragraph})=>{
  const value=clean(text),heading=clean(label);
  if(!value)return [];
  if(!paragraph)return [{label:heading,text:value}];
  const sentences=typeof Intl.Segmenter==='function'
   ? Array.from(new Intl.Segmenter('en',{granularity:'sentence'}).segment(value),x=>x.segment.trim()).filter(Boolean)
   : value.split(/(?<=[.!?])\s+/);
  return sentences.map(text=>({label:heading,text}));
 });
}
function localVoice(voices){
 const english=voices.filter(v=>v.localService===true&&/^en(?:[-_]|$)/i.test(v.lang));
 return english.find(v=>v.default)||english[0]||null;
}
if(typeof module==='object'){module.exports={prefs,sections,localVoice};return;}
const q=(s,root=document)=>root.querySelector(s),all=(s,root=document)=>Array.from(root.querySelectorAll(s));
const dialog=q('#jp-reading-tools');
if(!dialog)return;
const key='jourpapers-reading-tools-v1';
const saving=()=>window.JPPrivacy?.allowed()===true;
function load(){
 if(!saving())return null;
 try{const raw=localStorage.getItem(key);return raw?prefs(JSON.parse(raw)):null;}catch{return null;}
}
let settings=load()??prefs(defaults),returnTo,items=[],position=0,lastText='',utterance;
const synth=window.speechSynthesis;
const control=k=>q('[data-reading-setting="'+k+'"]',dialog);
const c=q('#jp-reading-content'),status=q('#jp-reading-speech-status');
const prev=q('#jp-reading-prev'),next=q('#jp-reading-next'),listen=q('#jp-reading-listen'),stopButton=q('#jp-reading-stop');
function save(){if(saving())try{localStorage.setItem(key,JSON.stringify(settings));}catch{}}
function apply(){
 const b=document.body;
 for(const k of ['font','large','spacing']){
  b.classList.toggle('jp-read-'+k,settings[k]);control(k).checked=settings[k];
 }
 b.dataset.jpReadTint=settings.tint;control('tint').value=settings.tint;control('speed').value=settings.speed;
}
function getPaper(){
 const main=q('main');
 const shown=e=>e&&e.getClientRects().length&&!e.closest('[hidden]');
 const papers=all('.bureau-paper,#document .paper',main).filter(shown);
 const compare=q('.comparison-grid',main);
 const blocks=[];
 const source=(node)=>node?.textContent??'';
 const originalValue=(node)=>[...node.childNodes].filter(n=>n.nodeType===3||!n.classList?.contains('jp-number-cue')).map(n=>n.textContent).join(' ');
 if(papers.length){
  for(const paper of papers){
   const heading=source(q('h4',paper));
   for(const part of all('p,.dossier-line,.field',paper)){
    if(part.tagName==='P'){blocks.push({label:heading,text:source(part),paragraph:true});continue;}
    const value=q('dd',part);
    if(value)blocks.push({label:heading+' · '+source(q('dt',part)),text:originalValue(value)});
   }
  }
 }else if(shown(compare)){
  for(const row of all('.compare-row',compare)){
   const heading=source(q('h4',row));
   for(const value of all('dd',row))blocks.push({label:heading+' · '+source(value.previousElementSibling),text:originalValue(value)});
  }
 }
 return sections(blocks);
}
function stopSpeech(){if(utterance){utterance=null;synth?.cancel();}stopButton.disabled=true;}
function render(){
 stopSpeech();status.textContent='';
 const line=items[position];
 q('#jp-reading-position').textContent=line?'Part '+(position+1)+' of '+items.length:'No case document open';
 q('#jp-reading-part-label').textContent=line?.label??'';
 q('#jp-reading-part-text').textContent=line?.text??'On My desk, open a case document or Compare data, then come back here.';
 prev.disabled=!line||position===0;next.disabled=!line||position===items.length-1;
 listen.disabled=!line;
}
function open(b){
 if(dialog.open)return;
 returnTo=b.closest('#jp-accessibility-options')?(document.getElementById('jp-accessibility-toggle')??b):b;
 items=getPaper();
 const fingerprint=JSON.stringify(items);
 if(fingerprint!==lastText){lastText=fingerprint;position=0;}
 render();
 const hasDoc=items.length>0;
 c.open=b.dataset.jpReadingOpen==='parts'||hasDoc;
 q('#jp-reading-style').open=b.dataset.jpReadingOpen!=='parts';
 dialog.showModal();
 q('#jp-reading-close').focus({preventScroll:true});
}
document.addEventListener('click',e=>{const b=e.target.closest('[data-jp-reading-open]');if(b)open(b);});
dialog.addEventListener('close',()=>{stopSpeech();if(returnTo?.isConnected)returnTo.focus({preventScroll:true});});
dialog.addEventListener('change',e=>{
 const k=e.target.dataset.readingSetting;
 if(!k)return;
 settings=prefs({...settings,[k]:e.target.type==='checkbox'?e.target.checked:e.target.value});
 if(k==='speed'){stopSpeech();status.textContent='';}
 apply();save();
});
q('#jp-reading-reset').addEventListener('click',()=>{settings=prefs(defaults);stopSpeech();apply();save();status.textContent='';});
prev.addEventListener('click',()=>{if(position>0){position--;render();if(prev.disabled)next.focus();}});
next.addEventListener('click',()=>{if(position<items.length-1){position++;render();if(next.disabled)prev.focus();}});
listen.addEventListener('click',()=>{
 stopSpeech();
 const line=items[position],voice=localVoice(synth?.getVoices?.()??[]);
 if(!line)return;
 if(!voice||typeof SpeechSynthesisUtterance!=='function'){
  status.textContent='No on-device English voice is available in this browser. You can still read one part at a time.';return;
 }
 const current=new SpeechSynthesisUtterance((line.label?line.label+'. ':'')+line.text);
 utterance=current;current.voice=voice;current.lang=voice.lang;current.rate=settings.speed==='slow'?.78:1;
 current.onend=()=>{if(utterance===current){utterance=null;stopButton.disabled=true;status.textContent='Finished reading this part.';}};
 current.onerror=()=>{if(utterance===current){utterance=null;stopButton.disabled=true;status.textContent='This browser couldn’t start its voice.';}};
 stopButton.disabled=false;status.textContent='Reading this part.';
 try{synth.speak(current);}catch{current.onerror();}
});
stopButton.addEventListener('click',()=>{stopSpeech();status.textContent='Reading stopped.';listen.focus();});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&utterance){stopSpeech();status.textContent='Reading stopped.';}});
window.addEventListener('jp-saving-change',e=>{
 if(e.detail?.enabled){if(e.detail.restore)settings=load()??settings;apply();save();}
});
apply();
})();
