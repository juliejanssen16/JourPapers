const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const dir=fs.existsSync(path.resolve(__dirname,'../dist/index.html'))?'../dist':'..';
const read=f=>fs.readFileSync(path.resolve(__dirname,dir,f),'utf8');
for(const route of ['index.html','classic.html']){
 const html=read(route);
 assert.equal((html.match(/<link rel="stylesheet" href="jp-air\.css\?v=1">/g)||[]).length,1);
 assert.ok(html.indexOf('jp-modern.css')<html.indexOf('jp-air.css'));
 assert.match(html,/<body class="(?:prime )?jp-modern"/);
}
const css=read('jp-air.css');
assert.match(css,/@media screen/);
assert.match(css,/@media screen and \(max-width:760px\)/);
assert.match(css,/\.contrast,\.high-contrast/);
assert.match(css,/dialog:not\(\.print-modal\)/);
assert.doesNotMatch(css,/animation:|!important/);
console.log('Air styles load on both routes, remain screen-only, and preserve reduced-motion and contrast hooks.');
