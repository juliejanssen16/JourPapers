const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const src=fs.existsSync(path.resolve(__dirname,'../dist/index.html'))?'../dist':'..';
const read=f=>fs.readFileSync(path.resolve(__dirname,src,f),'utf8');
const html=read('index.html'), app=read('prime.js');
for(const [file,ns] of [['jp-archive-requests','JPArchiveRequests'],['jp-redaction','JPRedaction']]){
 assert(html.indexOf('src="'+file+'.js')>0&&html.indexOf('src="'+file+'.js')<html.indexOf('src="prime.js'),file+' loads before app');
 assert.match(html,new RegExp('href="'+file+'\\.css'));
 assert(app.includes('window.'+ns));
}
assert.match(html,/id="redactionView" hidden tabindex="-1" aria-label="Redaction Desk"/);
assert.match(html,/value="circulars">Office Circulars/);
assert.match(app,/Retrieval\.render\(game,caseByN\)/);
assert.match(app,/Retrieval\.archiveAction\(game,e,caseByN\)/);
assert.match(app,/Redaction\.render\(game\)/);
assert.match(app,/\(c\.circulars\|\|c\.diagnostic\)&&!d\.memo\.policy\?\.trim/);
assert.match(app,/c\.linked\|\|c\.circulars/);
assert.match(app,/\?\['policy'\]:\[\]/);
console.log('Archive entry points, separate Redaction Desk view, and Circulars memo reporting are wired.');
