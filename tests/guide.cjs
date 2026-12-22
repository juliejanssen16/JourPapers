const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const src = fs.existsSync(path.resolve(__dirname,'../dist/jp-guide.css')) ? '../dist' : '..';
const read = f => fs.readFileSync(path.resolve(__dirname,src,f),'utf8');
const html = read('index.html');
const guide = html.slice(html.indexOf('<section id="guideView"'),html.indexOf('<section id="archiveView"'));
const nav = html.match(/<nav aria-label="Bureau views">([\s\S]*?)<\/nav>/)[1];
assert.deepEqual(Array.from(nav.matchAll(/<button id="([^"]+)"/g),x=>x[1]).slice(0,2),['navGuide','navDesk']);
assert.match(guide, /id="guideView"[^>]+hidden[^>]+tabindex="-1"/);
const ids = [...guide.matchAll(/\bid="([^"]+)"/g)].map(x=>x[1]);
const anchors = [...guide.matchAll(/href="#([^"]+)"/g)].map(x=>x[1]);
assert.equal(new Set(anchors).size,22);
assert.equal(anchors.length,28);
for(const [id,copy] of [
 ['guide-closeout',/See an example reconciliation note/],
 ['guide-final-records',/Leave as draft/],
 ['guide-new-desks',/draw your initials/i],
 ['guide-evidence-board',/Append citations to Findings/],
 ['guide-correspondence',/Schedule fictional follow-up/],
 ['guide-worked-answers',/Compare worked answers/],
 ['guide-retrieval',/Select this version for retrieval/],
 ['guide-circulars',/intake day is day zero/i],
 ['guide-redaction',/Download text copy/],
 ['guide-diagnostic',/Add fictional dossier/],
 ['guide-achievements',/Open the Achievement Book/],
 ['guide-levels',/Open Levels/],
]) {
 assert.ok(anchors.includes(id));
 const body=guide.split('id="'+id+'"')[1].split('</article>')[0];
 assert.match(body,copy);
 assert.match(body,/<figure/);
 assert.match(body,/<figcaption/);
}
assert.match(read('prime.js'),/function openGuideAnchor/);
assert.match(read('jp-motion.js'),/guide-shortcuts/);
assert.ok(anchors.includes('guide-specialists'));
assert.ok(anchors.includes('guide-closeout'));
assert.ok(anchors.includes('guide-expansion'));
for(const id of anchors) assert.equal(ids.filter(i=>i===id).length,1,id);
assert.match(guide, /Which page contains what\?/);
assert.match(guide, /What if my worksheet has more fields than this\?/);
assert.match(guide, /Drag each sheet by its dotted grip/);
assert.match(guide, /<details[^>]*><summary>Reveal the answer and sample memo/);
assert.match(guide, /data-guide-desk/);
assert.match(read('prime.js'), /if\(b\.id==='navGuide'\)\{setView\('guide'\);return\}/);
assert.match(read('jp-guide.css'), /\.jp-guide\[hidden\]\{display:none\}/);
console.log('Guide comes first; chapter links, native reveals, and desk navigation are wired.');
