const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const root=fs.existsSync(__dirname+'/../dist/jp-accessibility.js')?'../dist':'..';
const get=name=>fs.readFileSync(path.join(__dirname,root,name),'utf8');
for(const name of ['index','classic']){
 const s=get(name+'.html');
 const group=s.match(/id="jp-accessibility-options"[^>]+ hidden>([\s\S]*?)<\/div>/);
 assert.ok(group,name+' has a collapsed tools group');
 assert.match(group[1],/data-jp-number-open/);
 assert.match(group[1],/data-jp-reading-open/);
 assert.match(s,/id="jp-accessibility-toggle"[^>]+aria-expanded="false"[^>]+aria-controls="jp-accessibility-options"/);
 if(name==='index'){
  assert.match(s,/id="jp-progress-toggle"[^>]+aria-expanded="false"[^>]+aria-controls="jp-progress-options"/);
  const progress=s.match(/id="jp-progress-options"[^>]+ hidden>([\s\S]*?)<\/div>/);
  assert.ok(progress,'progress is initially collapsed');
  assert.match(progress[1],/id="navLevels"[^>]+aria-controls="levelsView"/);
  assert.match(progress[1],/id="navAchievements"[^>]+aria-controls="achievementsView"/);
 }
}
for(const page of ['index','classic']){
 const ids={},doc={events:{},activeElement:null,getElementById:id=>ids[id]};
 const add=(target)=>target.addEventListener=(e,fn)=>(target.events[e]??=[]).push(fn);
 const emit=(target,e,details={})=>(target.events[e]||[]).forEach(fn=>fn(details));
 add(doc);
 function menu(name){
  const option={closest:()=>option};
  const wrap={contains:target=>[toggle,options,option].includes(target)};
  const attributes={};
  const toggle={events:{},closest:()=>wrap,setAttribute:(k,v)=>attributes[k]=v,focus:()=>{doc.activeElement=toggle;}};
  const options={events:{},hidden:true,contains:target=>target===option};
  for(const [suffix,element] of [['toggle',toggle],['options',options]]){ids['jp-'+name+'-'+suffix]=element;add(element);}
  return {toggle,options,option,attributes};
 }
 const a=menu('accessibility'),p=page==='index'?menu('progress'):null;
 vm.runInNewContext(get('jp-accessibility.js'),{document:doc,queueMicrotask:fn=>fn()});
 for(const m of [a,p].filter(Boolean)){
  emit(m.toggle,'click');
  assert.equal(m.options.hidden,false);
  assert.equal(m.attributes['aria-expanded'],'true');
  emit(doc,'keydown',{key:'Escape',preventDefault(){}});
  assert.equal(m.options.hidden,true);
  assert.equal(m.attributes['aria-expanded'],'false');
  assert.equal(doc.activeElement,m.toggle);
  emit(m.toggle,'click');
  emit(doc,'focusin',{target:m.option});
  assert.equal(m.options.hidden,false);
  emit(doc,'focusin',{target:{}});
  assert.equal(m.options.hidden,true);
  emit(m.toggle,'click');
  doc.activeElement=m.option;
  emit(m.options,'click',{target:m.option});
  assert.equal(m.options.hidden,true);
  if(m===p)assert.equal(doc.activeElement,m.toggle);
 }
 if(p){
  emit(a.toggle,'click');
  emit(p.toggle,'click');
  emit(doc,'click',{target:p.toggle});
  assert.equal(a.options.hidden,true);
  assert.equal(p.options.hidden,false);
  emit(doc,'click',{target:{}});
  assert.equal(p.options.hidden,true);
 }
}
for(const file of ['jp-numbers.js','jp-reading.js'])assert.match(get(file),/closest\('#jp-accessibility-options'\)/);
console.log('Accessibility and Progress menus: both routes, toggle, Escape, focus, selection and independent dismissal passed.');
