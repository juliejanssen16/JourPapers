/* JourPapers stationery. Uses the existing game save and never accesses storage. */
(function (root, make) {
  'use strict';
  const api = make();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.JPStationery = api;
})(globalThis, function () {
  'use strict';
  const groups = [
    {key:'ink',title:'Signature ink',description:'The color you draw with at the signing desk.',options:[
      {id:'rosewood',name:'Rosewood',color:'#793759',unlock:0},
      {id:'blueberry',name:'Blueberry',color:'#3E4F87',unlock:0},
      {id:'mulberry',name:'Mulberry Jam',color:'#65366D',unlock:1},
      {id:'eucalyptus',name:'Eucalyptus',color:'#335747',unlock:3},
      {id:'espresso',name:'Rose Espresso',color:'#654239',unlock:6},
    ]},
    {key:'folder',title:'Folder paper',description:'Sets the colors of the folder tabs on your desk.',options:[
      {id:'petal',name:'Petal Pink',swatches:['#FBDDEC','#EBC5E1','#824567','#EAC2D7','#FAE1EF','#F4D8EA','#E4B2CC','#61334D'],unlock:0},
      {id:'lilac',name:'Lilac Card',swatches:['#EEE3F9','#DAC5EE','#674083','#D8BDEB','#F2E9FA','#EBDDF7','#CAB0E0','#513164'],unlock:0},
      {id:'peach',name:'Peach Letter',swatches:['#FFE6D9','#F3CAB5','#885335','#EDC4AC','#FFF0E6','#F9E0D3','#E4B495','#663D29'],unlock:2},
      {id:'mint',name:'Mint Ledger',swatches:['#E0F3E9','#BCDCCB','#33634D','#BADAC7','#EBF7F1','#DFF0E5','#A8CDB5','#305640'],unlock:4},
      {id:'moon',name:'Blue Moon',swatches:['#E5EDFA','#C5D5F1','#405B8A','#BACFEC','#EFF3FE','#E1EBFA','#B4C7E9','#33466D'],unlock:7},
    ]},
    {key:'stamp',title:'Dispatch stamp',description:'Leaves your chosen mark on accepted dispatches.',options:[
      {id:'check',name:'Classic Check',mark:'✓',label:'FILED ✓',color:'#913D66',unlock:0},
      {id:'petal',name:'Petal Seal',mark:'✿',label:'✿ FILED',color:'#9F3F69',unlock:1},
      {id:'heart',name:'Filed With Care',mark:'♡',label:'FILED ♡',color:'#8E4872',unlock:2},
      {id:'letter',name:'Postroom Letter',mark:'✉',label:'✉ FILED',color:'#66457C',unlock:4},
      {id:'star',name:'Star Clerk',mark:'☆',label:'☆ FILED',color:'#765221',unlock:8},
    ]},
  ];
  const count = game => Array.isArray(game?.history) ? game.history.length : 0;
  const groupFor = key => groups.find(x=>x.key===key);

  function selected(game,key) {
    const group=groupFor(key);
    if(!group)return null;
    return group.options.find(o=>o.id===game?.stationery?.[key]&&o.unlock<=count(game)) ?? group.options[0];
  }
  function ink(game){return selected(game,'ink').color;}
  function stamp(game){return selected(game,'stamp').label;}
  function apply(game,body){
    if(!body?.style)return;
    const variables=['tab-light','tab-deep','tab-ink','tab-border','active-light','active-deep','active-border','active-ink'];
    const f=selected(game,'folder');
    variables.forEach((v,i)=>body.style.setProperty('--jp-folder-'+v,f.swatches[i]));
    body.style.setProperty('--jp-signature-ink',ink(game));
    body.dataset.jpStationeryFolder=f.id;
  }
  const glyph=(key,o)=>{
    if(key==='ink')return '<span aria-hidden="true" class="jp-stn-swatch jp-stn-ink" style="--jp-sample:'+o.color+'"><svg viewBox="0 0 42 23" width="31" height="19" fill="none" focusable="false"><path d="M3 17c7-21 12-10 9-6-4 4-6 10-1 8 6-3 15-19 18-14s-9 13-7 14c2 2 11-2 17-5" stroke="currentColor" stroke-width="2.1" stroke-linecap="round"/></svg></span>';
    if(key==='folder')return '<span aria-hidden="true" class="jp-stn-swatch jp-stn-folder" style="--jp-sample:'+o.swatches[0]+';--jp-sample-dark:'+o.swatches[1]+';--jp-sample-edge:'+o.swatches[3]+'"><svg viewBox="0 0 34 27" width="32" height="23" fill="none" focusable="false"><path d="M4 5h10l3 4h13v13H4z" fill="currentColor" stroke="#734B67" stroke-width="1.25" stroke-linejoin="round"/><path d="M5 11h24" stroke="#734B67" stroke-width="1.25" stroke-linecap="round" opacity=".58"/></svg></span>';
    return '<span aria-hidden="true" class="jp-stn-swatch jp-stn-stamp" style="--jp-sample:'+o.color+'">'+o.mark+'</span>';
  };
  function render(game,esc){
    const done=count(game);
    const all=groups.flatMap(g=>g.options);
    const unlocked=all.filter(o=>o.unlock<=done).length;
    const next=all.filter(o=>o.unlock>done).sort((a,b)=>a.unlock-b.unlock)[0];
    const sampleColor=ink(game);
    const cards=groups.map(g=>'<section class="jp-stn-tray" aria-labelledby="jp-stn-'+g.key+'"><div class="jp-stn-tray-heading"><h3 id="jp-stn-'+g.key+'">'+g.title+'</h3><p>'+g.description+'</p></div><div class="jp-stn-options">'+g.options.map(o=>{
      const active=selected(game,g.key).id===o.id;
      const available=o.unlock<=done;
      const extra=available?(active?'Selected':o.unlock===0?'Starter':'Unlocked'):'Unlocks at '+o.unlock+' filed';
      return '<button type="button" class="jp-stn-option'+(active?' is-selected':'')+(!available?' is-locked':'')+'" data-jp-stationery-option="'+g.key+':'+o.id+'" aria-pressed="'+active+'"'+(!available?' aria-disabled="true"':'')+'>'+glyph(g.key,o)+'<span><strong>'+esc(o.name)+'</strong><small>'+esc(extra)+'</small></span></button>';
    }).join('')+'</div></section>').join('');
    return '<section class="jp-stationery panel" aria-labelledby="jp-stn-title"><header class="jp-stn-banner"><div><div class="eyebrow">PERSONAL DESK SUPPLIES</div><h2 id="jp-stn-title">Stationery drawer</h2><p>Pick your ink, folder paper and filing stamp. Every filed dispatch counts; take as long as you like.</p></div><div class="jp-stn-preview" aria-label="Current stationery preview"><span class="jp-stn-preview-kicker">DESK SAMPLE</span><strong style="--jp-sample:'+sampleColor+'">Petalbrook</strong><span class="jp-stn-preview-stamp">'+esc(stamp(game))+'</span></div></header><div class="jp-stn-milestone"><strong>'+unlocked+' of '+all.length+' unlocked</strong><span>'+done+' filed dispatch'+(done===1?'':'es')+(next?' · Next unlock at '+next.unlock:' · Collection complete')+'</span><progress max="'+all.length+'" value="'+unlocked+'" aria-label="Stationery unlocked">'+unlocked+' of '+all.length+'</progress></div><div class="jp-stn-drawers">'+cards+'</div></section>';
  }
  function handle(event,ctx){
    if(event?.type!=='click')return false;
    const btn=event.target?.closest?.('button[data-jp-stationery-option]');
    if(!btn)return false;
    const [key,id]=String(btn.dataset?.jpStationeryOption||'').split(':');
    const option=groupFor(key)?.options.find(o=>o.id===id);
    if(!option)return true;
    const {game}=ctx;
    if(option.unlock>count(game)){
      ctx.announce?.(option.name+' unlocks after '+option.unlock+' filed dispatches');
      return true;
    }
    if(selected(game,key).id===option.id)return true;
    game.stationery={...game.stationery,[key]:option.id};
    ctx.save?.();
    ctx.render?.();
    if(typeof document!=='undefined')document.querySelector('[data-jp-stationery-option="'+key+':'+id+'"]')?.focus({preventScroll:true});
    ctx.announce?.(option.name+' selected.');
    return true;
  }
  return {render,handle,apply,ink,stamp};
});
