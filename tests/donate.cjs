const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const src=fs.existsSync(path.resolve(__dirname,'../dist/index.html'))?'../dist':'..';
for(const name of ['index.html','classic.html']){
 const html=fs.readFileSync(path.resolve(__dirname,src,name),'utf8');
 const block=html.match(/<div class="jp-footer-support">[\s\S]+?<\/div>/)?.[0];
 assert.ok(block,name+' displays a footer support link');
 assert.match(html,/<a class="jp-header-kofi" href="https:\/\/ko-fi\.com\/H2H3BLIXY" target="_blank" rel="noopener noreferrer"/);
 assert.match(block,/href="https:\/\/ko-fi\.com\/H2H3BLIXY"/);
 assert.match(block,/target="_blank" rel="noopener noreferrer"/);
 assert.match(block,/aria-describedby="jp-footer-support-note"/);
 assert.match(block,/creator’s Ko-fi page in a new tab/);
 assert.equal((html.match(/id="jp-footer-support-note"/g)||[]).length,1);
 assert.doesNotMatch(html,/<script[^>]+(?:buymeacoffee|bmc-button|ko-fi\.com|kofiwidget)/i);
 assert.match(html,/href="footer\.css(?:\?[^"]+)?"/);
}
console.log('Both footers show the verified external support link without loading checkout scripts.');
