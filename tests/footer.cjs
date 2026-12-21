const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const root = fs.existsSync(path.resolve(__dirname,'../dist/footer.js')) ? '../dist' : '..';
const read = f => fs.readFileSync(path.resolve(__dirname,root,f),'utf8');
for (const name of ['index.html','classic.html']) {
  assert.match(read(name), /class="jp-footer-top" href="#jp-top"/);
  assert.match(read(name), /src="footer\.js\?v=smooth-top-1(?:&motion=glide-1)?"/);
}
for (const reduced of [false,true]) {
  const calls = [];
  let click;
  const document = {
    querySelector(selector) {
      if (selector === '#jp-top .brand') return {focus(opt){calls.push(['focus',opt.preventScroll]);}};
      assert.equal(selector,'.jp-footer-top[href="#jp-top"]');
      return {addEventListener(type, cb){assert.equal(type,'click');click=cb;}};
    },
    getElementById(){return null;}
  };
  const window = {
    matchMedia(query){assert.equal(query,'(prefers-reduced-motion: reduce)');return {matches:reduced};},
    scrollTo({top,behavior}){calls.push(['scroll',top,behavior]);}
  };
  vm.runInNewContext(read('footer.js'), {document,window});
  for (const modifier of [{ctrlKey:true},{metaKey:true},{shiftKey:true},{altKey:true},{button:1},{defaultPrevented:true}]) {
    click({button:0,...modifier,preventDefault(){assert.fail('native interaction was overridden');}});
  }
  assert.deepEqual(calls,[]);
  click({button:0,preventDefault(){calls.push(['prevent']);}});
  assert.deepEqual(calls,[['prevent'],['focus',true],['scroll',0,reduced?'instant':'smooth']]);
}
console.log('Back to top respects reduced motion and keyboard focus; other clicks retain native behavior.');
