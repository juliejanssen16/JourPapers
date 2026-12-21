const assert=require('node:assert/strict'),fs=require('node:fs');
const src=fs.existsSync(__dirname+'/../dist/index.html')?'../dist':'..';
for(const path of ['index.html','classic.html']){
 const html=fs.readFileSync(__dirname+'/'+src+'/'+path,'utf8');
 const foot=html.match(/<footer\b[\s\S]*?<\/footer>/)?.[0];
 assert(foot,path);
 assert.equal((foot.match(/Made with AI\./g)??[]).length,1,path);
 assert.match(foot,/<p class="jp-footer-ai"><strong>Made with AI\.<\/strong> AI helped build JourPapers and write its fictional case materials\.<\/p>/);
 assert.match(foot,/Game disclaimer|Disclaimer/);
 assert.match(html,/footer\.css\?v=community-1&amp;ai=1/);
}
console.log('Both footers contain the explicit, always-visible AI note; existing disclaimer remains.');
