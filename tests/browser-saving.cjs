const assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm');
const source=fs.readFileSync(require.resolve('../browser-saving.js'),'utf8'),key='jourpapers-browser-saving-v1';
function open(pref, blocked=false){
 const saved=new Map(pref?[[key,pref]]:[]), reads=[], writes=[], changes=[];
 const handlers={}, elements={};
 for(const id of ['jp-saving-dialog','jp-saving-toggle','jp-saving-intro','jp-saving-options','jp-saving-status','jp-saving-state']){
  elements[id]={open:false,textContent:'',hidden:false,attrs:{},on:{},addEventListener(n,f){this.on[n]=f},setAttribute(n,v){this.attrs[n]=v},showModal(){this.open=true},close(){this.open=false},focus(){}};
 }
 const localStorage={getItem(k){reads.push(k);if(blocked)throw Error('blocked');return saved.get(k)},setItem(k,v){if(blocked)throw Error('blocked');writes.push([k,v]);saved.set(k,v)}};
 const window={addEventListener(n,f){handlers[n]=f},dispatchEvent(e){changes.push(e.detail)}};
 const document={getElementById(id){return elements[id]}};
 vm.runInNewContext(source,{window,document,localStorage,CustomEvent:class{constructor(n,v){this.detail=v.detail}}});
 return {elements,writes,reads,changes,window,handlers,saved,choose(value){elements['jp-saving-dialog'].on.click({target:{closest:()=>({dataset:{saveChoice:value}})}})},toggle(){elements['jp-saving-toggle'].on.click()}};
}
const a=open();
assert(a.elements['jp-saving-dialog'].open);
assert(!a.window.JPPrivacy.allowed());assert.equal(a.writes.length,0);
a.choose('deny');assert(!a.window.JPPrivacy.allowed());assert.deepEqual(a.writes,[[key,'deny']]);assert.equal(a.changes.length,0);
a.toggle();assert(a.elements['jp-saving-dialog'].open);assert(a.elements['jp-saving-intro'].hidden);
a.choose('restore');assert(a.window.JPPrivacy.allowed());assert(a.changes.at(-1).restore);
a.toggle();assert(!a.window.JPPrivacy.allowed());assert(!a.changes.at(-1).enabled);
assert(a.reads.every(x=>x===key));assert(a.writes.every(x=>x[0]===key));
const b=open('allow');assert(!b.elements['jp-saving-dialog'].open);assert(b.window.JPPrivacy.allowed());b.saved.set(key,'deny');b.handlers.storage({key});assert(!b.window.JPPrivacy.allowed());assert(b.changes.at(-1).external);
const c=open(null,true);c.choose('restore');assert(!c.window.JPPrivacy.allowed());
console.log('First visit, explicit opt-in, persistent opt-out, blocked storage and cross-tab consent passed.');
