const assert=require('node:assert/strict');
const C=require('../jp-cabinet.js');
const game={history:[{n:2,id:'JPX-2',event:'Town <hall>',nm:'Name",',receipt:'R1'},{n:3,id:'JPX-3',event:'Parcel'}]};
const html=C.render(game);
assert(html.includes('Town &lt;hall&gt;'));
assert(html.includes('Follow-up'));
assert(html.includes('Unsorted'));
assert.equal(game.cabinet,undefined);
let saves=0,renders=0,opened;
const ctx={game,save(){saves++},render(){renders++},openRecord(n){opened=n}};
function click(dataset){return C.handle({type:'click',target:{closest(){return {dataset}}}},ctx);}
function change(dataset,value){return C.handle({type:'change',target:{dataset,value}},ctx);}
assert(click({cabDrawer:'inbox'}));assert.equal(game.cabinet.selected,'inbox');
assert(change({cabMove:'2'},'d1'));
assert(!C.render(game).includes('Town &lt;hall&gt;'));
assert(click({cabDrawer:'d1'}));assert(C.render(game).includes('Town &lt;hall&gt;'));
assert(change({cabTab:'2'},'sage'));assert(C.render(game).includes('data-cab-color="sage"'));
assert(click({cabOpen:'2'}));assert.equal(opened,2);
assert(click({cabOpen:'999'}));assert.equal(opened,2);
const d=C.nextDrawer(game.cabinet,'   Archive   return  ','rose');
assert.equal(d.name,'Archive return');
assert(C.editDrawer(game.cabinet,d.id,'Garden permits','blue'));
assert.equal(d.name,'Garden permits');
assert(!C.nextDrawer(game.cabinet,' ','rose'));
assert(!C.moveFile(game.cabinet,3,'d999'));
assert(!C.tabFile(game.cabinet,3,'bad'));
assert.equal(saves,renders);
console.log('Cabinet defaults, escaping, filters, drawer assignment and color tabs, open-record routing and edits passed.');
