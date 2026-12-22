const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const dir = fs.existsSync(path.resolve(__dirname,'../dist/index.html'))?'../dist':'..';
const read = f=>fs.readFileSync(path.resolve(__dirname,dir,f),'utf8');
for(const route of ['index.html','classic.html']){
 const html=read(route);
 assert.equal((html.match(/<link rel="stylesheet" href="jp-portfolio\.css\?v=1">/g)||[]).length,1);
 assert.ok(html.indexOf('jp-studio.css')<html.indexOf('jp-portfolio.css'));
 assert.match(html,/id="navDesk"/);
 assert.match(html,/id="jp-accessibility-toggle"/);
 assert.match(html,/id="jp-saving-toggle"/);
 assert.match(html,/class="jp-footer-contact"/);
}
const css=read('jp-portfolio.css');
assert.match(css,/@media screen/);
assert.match(css,/@media screen and \(max-width:760px\)/);
assert.match(css,/:is\(\.focus-bureau,\.focus-mode\)/);
assert.match(css,/:has\(#deskGrid\[hidden\]\)/);
assert.doesNotMatch(css,/animation:|!important|\.paper-bed\s*\{|\.bureau-paper\s*\{|\.scanner-unit\s*\{|\.jp-sticky-toggle\s*\{/);
console.log('Portfolio skin loads on both desks; screen-only, focus and contrast hooks intact; equipment and papers not overridden.');
