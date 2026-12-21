(function (factory) {
  const x=factory();if(typeof module==='object'&&module.exports)module.exports=x;else window.JPAccountCore=x;
})(function(){
  'use strict';
  function configured(c){
    return !!(c&&/^https:\/\/[a-z0-9-]+\.supabase\.co$/.test(c.url||'')&&/^sb_publishable_[a-zA-Z0-9_-]+$/.test(c.publishableKey||''));
  }
  function clone(x){return JSON.parse(JSON.stringify(x));}
  function guestToCloud(game, intervals){
    const state=clone(game);
    // Drawn marks are not necessary for syncing progress. A resumed signed draft is signed again.
    for(const d of Object.values(state.cases??{})){
      d.signatures={};d.signer={};d.scan=null;
    }
    for(const h of state.history??[]){delete h.ink;delete h.inkColor;delete h.signer;}
    return {schema:1,game:state,intervals:mergeClock(intervals)};
  }
  function mergeClock(...sets){
    const src=sets.flat(1).filter(x=>Array.isArray(x)&&x.length===2&&x.every(Number.isFinite)&&x[0]>=0&&x[1]>x[0]).sort((a,b)=>a[0]-b[0]||a[1]-b[1]);
    const out=[];
    for(const [a,b] of src){const tail=out.at(-1);if(tail&&a<=tail[1])tail[1]=Math.max(tail[1],b);else out.push([a,b]);}
    return out;
  }
  function validGame(g){
    if(!g||typeof g!=='object'||!Array.isArray(g.queue)||!g.queue.length||!Array.isArray(g.history)||!g.cases||Array.isArray(g.cases))return false;
    return g.queue.every(x=>Number.isSafeInteger(x)&&x>0)&&g.queue.includes(g.active)&&Number.isSafeInteger(g.next)&&g.next>0;
  }
  function bundle(x){
    if(!x||x.schema!==1||!validGame(x.game)||!Array.isArray(x.intervals))return null;
    return guestToCloud(x.game,x.intervals);
  }
  function readySnapshot(game,intervals){
    if(!validGame(game))throw new Error('Invalid game state');
    const data=guestToCloud(game,intervals);
    if(new TextEncoder().encode(JSON.stringify(data)).length>750000)throw new Error('This desk is too large to save to the cloud.');
    return data;
  }
  return {configured,guestToCloud,mergeClock,validGame,bundle,readySnapshot};
});
