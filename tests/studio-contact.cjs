const assert = require('node:assert/strict');
const fs = require('node:fs'),path=require('node:path');
const root=fs.existsSync(path.resolve(__dirname,'../dist/index.html'))?'../dist':'..';
const {draft}=require(path.resolve(__dirname,root,'jp-contact.js'));
for(const name of ['index.html','classic.html']){
 const html=fs.readFileSync(path.resolve(__dirname,root,name),'utf8');
 assert.equal((html.match(/class="jp-contact-form"/g)||[]).length,1);
 assert.match(html,/action="mailto:jourhelp@icloud.com"/);
 assert.ok(html.indexOf('jp-air.css')<html.indexOf('jp-studio.css'));
 assert.match(html,/jp-contact\.js\?v=1/);
 assert.match(html,/Please do not send real client details or personal health records/);
 assert.match(html,/All rights reserved/);
}
const url=draft({name:'Test & Demo',email:'example@example.com',message:'Hi\nFeedback? #1'});
assert.ok(url.startsWith('mailto:jourhelp@icloud.com?subject='));
assert.ok(url.includes('Test%20%26%20Demo'));
assert.ok(url.includes('Hi%0AFeedback%3F%20%231'));
assert.match(decodeURIComponent(url),/Name: Test & Demo\nEmail: example@example.com\n\nHi\nFeedback\? #1/);
console.log('Both desks have a contact form with private, encoded email draft preparation.');
