const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const src=fs.existsSync(path.resolve(__dirname,'../dist/index.html'))?'../dist':'..';
for(const f of ['index.html','classic.html']){
 const html=fs.readFileSync(path.resolve(__dirname,src,f),'utf8');
 assert.match(html,/<a class="jp-footer-discord" href="https:\/\/discord\.gg\/Hsb8mR8waq" target="_blank" rel="noopener noreferrer"[^>]+>Join Discord<\/a>/);
 assert.doesNotMatch(html,/2nXqQXtWyW/);
}
console.log('Both footers open only the user-confirmed Discord invite.');
