const assert=require('node:assert/strict'),fs=require('node:fs');
const src=fs.existsSync(__dirname+'/../dist/index.html')?'../dist':'..';
const Drag=require(src+'/jp-paper-drag.js'),G=require(src+'/prime-logic.js');
const make=(id,kind='source',angle=0)=>({id,kind,angle});
const input=[make('a'),make('b','source',180),make('dup','duplicate'),make('c'),make('pad','blank'),make('d')];
const names=p=>p.map(x=>x.id).join(',');
assert.equal(names(Drag.drop(input,'a',{type:'relative',id:'d',after:true}).packet),'b,dup,c,pad,d,a');
assert.equal(names(Drag.drop(input,'d',{type:'relative',id:'a',after:false}).packet),'d,a,b,dup,c,pad');
assert.equal(names(Drag.drop(input,'pad',{type:'relative',id:'b',after:true}).packet),'a,b,pad,dup,c,d');
assert.equal(names(Drag.drop(input,'b',{type:'relative',id:'d',after:false}).packet),'a,dup,c,pad,b,d');
assert.equal(Drag.drop(input,'a',{type:'relative',id:'b',after:false}),null);
assert.equal(Drag.drop(input,'b',{type:'relative',id:'a',after:true}),null);
assert.equal(Drag.drop(input,'a',{type:'relative',id:'a',after:true}),null);
assert.equal(Drag.drop(input,'a',{type:'recycle'}),null);
assert.equal(Drag.drop(input,'missing',{type:'recycle'}),null);
assert.equal(Drag.drop(input,'a',null),null);
assert.equal(Drag.drop(input,'a',{type:'relative',id:'different-packet'}),null);
const tidy=Drag.drop(input,'dup',{type:'recycle'});
assert.equal(tidy.discard,input[2]);
assert.equal(names(tidy.packet),'a,b,c,pad,d');
assert.equal(tidy.packet[1].angle,180);
assert.equal(names(input),'a,b,dup,c,pad,d');
for(let n=1;n<80;n++){
 const c=G.makeCase(n,{profile:'deep'}),d=G.initial(c);
 d.packet.filter(p=>p.kind!=='source').forEach(p=>{d.packet=Drag.drop(d.packet,p.id,{type:'recycle'}).packet;});
 for(let i=c.pages.length-2;i>=0;i--){
  const res=Drag.drop(d.packet,c.pages[i].id,{type:'relative',id:c.pages[i+1].id,after:false});
  if(res)d.packet=res.packet;
 }
 assert.deepEqual(G.clean(c,d),{junk:0,rotated:d.packet.filter(p=>p.angle).length,order:true});
}
const prime=fs.readFileSync(__dirname+'/'+src+'/prime.js','utf8');
assert(prime.includes('PaperDrag.drop(d.packet,id,target)'));
assert.match(prime,/invalidate\(d\);save\(\);render\(\);\n if\(outcome\.discard\)/);
assert.match(prime,/data-rotate=/);
assert.match(prime,/data-move=/);
assert.match(prime,/data-discard=/);
const css=fs.readFileSync(__dirname+'/'+src+'/jp-paper-drag.css','utf8');
assert.match(css,/\.jp-paper-grip[^{}]*\{[^}]*touch-action:none/);
console.log('Drop before/after, guarded recycling, orientation, current-save path, and 79 dense stacks verified.');
