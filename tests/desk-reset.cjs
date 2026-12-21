'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const root = fs.existsSync(__dirname + '/../dist/jp-desk-reset.js') ? '../dist' : '..';
const read = name => fs.readFileSync(path.join(__dirname, root, name), 'utf8');
class Element {
  constructor() {
    this.attributes = {};
    this.listeners = {};
    this.isConnected = true;
    const classes = new Set();
    this.classList = { add: c => classes.add(c), remove: c => classes.delete(c), contains: c => classes.has(c) };
  }
  setAttribute(name, value) { this.attributes[name] = value; }
  removeAttribute(name) { delete this.attributes[name]; }
  addEventListener(name, fn) { this.listeners[name] = fn; }
  focus() { document.activeElement = this; }
}
const cards = ['tabs','ink','paper','trays'].map(chore => {
  const card = new Element(), button = new Element();
  card.dataset = { chore };
  card.querySelector = () => button;
  button.classList.add('jp-reset-action');
  button.closest = selector => selector === 'button' ? button : card;
  return card;
});
const restart = new Element(), status = new Element(), heading = new Element(), trigger = new Element();
restart.classList.add('jp-reset-restart');
restart.closest = () => restart;
trigger.closest = selector => selector === '[data-jp-desk-reset]' ? trigger : null;
const dialog = new Element();
dialog.querySelectorAll = () => cards;
dialog.querySelector = sel => ({
  '.jp-reset-status': status, '.jp-reset-restart': restart, '.jp-reset-action': cards[0].querySelector(),
  '#jp-reset-title': heading
})[sel];
dialog.showModal = () => { dialog.open = true; };
const document = new Element();
document.createElement = () => dialog;
document.body = { append(el) { assert.equal(el, dialog); } };
const dossier = { draft: { stickyTabs: [{ id: 'preserve' }] }, progress: 'reviewing' };
const window = { game: dossier };
const before = JSON.stringify(dossier);
vm.runInNewContext(read('jp-desk-reset.js'), { document, window, Element });
let entered = false;
document.listeners.click({ target: trigger, preventDefault() { entered = true; }});
assert.ok(entered && dialog.open);
assert.equal(document.activeElement, heading);
assert.match(dialog.innerHTML, /Nothing here changes your paperwork or progress/);
assert.match(dialog.innerHTML, /evidence tabs stay right where you left them/);
assert.match(status.textContent, /^0 of 4 done/);
assert.equal(restart.hidden, true);
const click = target => dialog.listeners.click({ target });
for (const index of [1,3,3,0,2]) click(cards[index].querySelector());
for (const card of cards) {
  assert.ok(card.classList.contains('is-done'));
  assert.equal(card.querySelector().attributes['aria-disabled'], 'true');
}
assert.match(status.textContent, /All four chores done/);
assert.equal(restart.hidden, false);
click(restart);
assert.match(status.textContent, /^0 of 4 done/);
assert.equal(document.activeElement, cards[0].querySelector());
for (const card of cards) {
  assert.ok(!card.classList.contains('is-done'));
  assert.equal(card.querySelector().attributes['aria-disabled'], undefined);
}
click(cards[2].querySelector());
dialog.open = false;
dialog.listeners.close();
assert.equal(document.activeElement, trigger);
window.JPDeskReset.open();
assert.match(status.textContent, /^0 of 4 done/);
assert.equal(JSON.stringify(dossier), before, 'cannot edit draft tabs or progress');
assert.match(read('jp-desk-reset.css'), /prefers-reduced-motion: reduce/);
console.log('Desk reset: optional dialog, four independent chores, completion, replay, focus restoration, and untouched dossier.');
