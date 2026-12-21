const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const root=fs.existsSync(__dirname+'/../dist/jp-reading.js')?'../dist':'..';
const {prefs,sections,localVoice}=require(root+'/jp-reading.js');
assert.deepEqual(prefs(),{font:false,large:false,spacing:false,tint:'original',speed:'slow'});
assert.deepEqual(prefs({font:'true',large:true,spacing:1,tint:'lavender',speed:'normal'}),{font:false,large:true,spacing:false,tint:'lavender',speed:'normal'});
assert.equal(prefs({tint:'url(example)',speed:44}).tint,'original');
assert.deepEqual(sections([{label:'  Application ',text:'First sentence.  Second sentence?',paragraph:true},{label:'Amount',text:'12.75'},{text:'  '}]),[
 {label:'Application',text:'First sentence.'},{label:'Application',text:'Second sentence?'},{label:'Amount',text:'12.75'}
]);
const network={localService:false,lang:'en-US',default:true},dutch={localService:true,lang:'nl-NL'},voice={localService:true,lang:'en-GB'};
assert.equal(localVoice([network,dutch]),null);
assert.equal(localVoice([network,dutch,voice]),voice);
for(const name of ['index','classic']){
 const s=fs.readFileSync(path.join(__dirname,root,name+'.html'),'utf8');
 for(const id of ['jp-reading-nav','jp-reading-tools','jp-reading-close','jp-reading-position','jp-reading-part-text','jp-reading-listen'])
  assert.equal((s.match(new RegExp('id="'+id+'"','g'))||[]).length,1,id+' '+name);
 assert.match(s,/jp-reading\.js/);
}
console.log('Reading Tools: preferences, part splitting, local-voice filtering and both routes passed.');
