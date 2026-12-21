const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=fs.existsSync(path.resolve(__dirname,'../dist/jp-motion.js'))?'../dist':'..';
const read=f=>fs.readFileSync(path.resolve(__dirname,root,f),'utf8');
for(const [file,entry] of [['index.html','prime.js'],['classic.html','game.js']]){
 const s=read(file);assert(s.indexOf('jp-motion.js?v=glide-1')>=0);
 assert(s.indexOf('jp-motion.js?v=glide-1')<s.indexOf(entry+'?v=glide-1'));
 assert(s.includes('jp-motion.css?v=glide-1'));
}
const history={hashes:[],pushState(_,__,hash){this.hashes.push(hash);}};
const log=[],events={};let quiet=false,reduce=false,changed;
const node={focus(o){log.push(['focus',o.preventScroll]);},scrollIntoView(o){log.push(['into',o.block,o.behavior]);},setAttribute(){},animate(_,opts){
 const finish={};
 log.push(['animate',opts.duration]);return {addEventListener(key,fn){finish[key]=fn;},cancel(){log.push(['cancel']);finish.cancel?.();}};
}};
const location={hash:''};
const document={body:{matches:()=>quiet},addEventListener(type,fn){events[type]=fn;},getElementById(id){assert.equal(id,'guide-reader');return node;}};
const window={matchMedia(){return {get matches(){return reduce;},addEventListener(_,fn){changed=fn;}};},scrollTo({top,behavior}){log.push(['top',top,behavior]);}};
vm.runInNewContext(read('jp-motion.js'),{window,document,location,history,queueMicrotask});
const m=window.JPMotion;
m.top(node);m.reveal(node);m.reveal(node,'paper');
assert.deepEqual(log,[['focus',true],['top',0,'smooth'],['animate',310],['cancel'],['animate',270]]);
const e={button:0,target:{closest:()=>({getAttribute:()=> '#guide-reader'})},preventDefault(){log.push(['prevent']);}};
events.click({...e,metaKey:true});assert.deepEqual(history.hashes,[]);
events.click(e);assert.deepEqual(history.hashes,['#guide-reader']);
assert.deepEqual(log.slice(-3),[['prevent'],['focus',true],['into','start','smooth']]);
reduce=true;changed();m.to(node,'center',true);m.reveal(node);
assert.deepEqual(log.slice(-3),[['cancel'],['focus',true],['into','center','instant']]);
reduce=false;quiet=true;m.top(node);m.reveal(node);
assert.deepEqual(log.slice(-2),[['focus',true],['top',0,'instant']]);
console.log('Smooth navigation, focus, reduced motion, and animation cancellation passed.');
