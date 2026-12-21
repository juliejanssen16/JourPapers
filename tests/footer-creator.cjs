const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const src=fs.existsSync(path.resolve(__dirname,'../dist/index.html'))?'../dist':'..';
for(const file of ['index.html','classic.html']){
 const html=fs.readFileSync(path.resolve(__dirname,src,file),'utf8');
 const block=html.match(/<section class="jp-footer-creator"[^>]+>[\s\S]+?<\/section>/)?.[0];
 assert.ok(block,file+' contains the creator note');
 assert.match(block,/<h2 id="jp-footer-creator-title">Julie Janssen<\/h2>/);
 assert.match(block,/created JourHelp to make information about mental health and neurodivergence easier/);
 assert.match(block,/href="https:\/\/jourhelp\.nl\/" target="_blank" rel="noopener noreferrer"/);
 assert.match(block,/href="https:\/\/juliejanssen\.nl\/" target="_blank" rel="noopener noreferrer"/);
 assert.match(html,/jp-footer-donate" href="https:\/\/buymeacoffee\.com\/juliejanssen"/);
 assert.equal((html.match(/id="jp-footer-creator-title"/g)||[]).length,1);
}
console.log('Both footers have the public creator note, two external links, and the unchanged Donate button.');
