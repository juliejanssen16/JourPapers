(function (api) {
  'use strict';
  if (typeof module === 'object' && module.exports) module.exports = api;
  else if (typeof document !== 'undefined') api.mount();
})((function () {
  'use strict';
  const IDLE = 5 * 60 * 1000, SAVE = 5000, MAX_GAP = 15000;
  const KEY = 'jourpapers-playtime-v1', PREFIX = KEY + ':pending:';
  const goodSpan = p => Array.isArray(p) && p.length === 2 &&
    p.every(x => Number.isFinite(x) && x >= 0) && p[1] > p[0];

  function mergeIntervals(...sets) {
    const sorted = sets.flat().filter(goodSpan).sort((a,b) => a[0]-b[0] || a[1]-b[1]);
    const out = [];
    for (const [a,b] of sorted) {
      const last = out[out.length - 1];
      if (last && a <= last[1]) last[1] = Math.max(last[1], b);
      else out.push([a,b]);
    }
    return out;
  }

  const total = spans => spans.reduce((n,[a,b]) => n+b-a,0);
  function timeText(ms) {
    const t = Math.floor(Math.max(0,ms) / 1000);
    return [Math.floor(t / 3600), Math.floor(t / 60) % 60, t % 60]
      .map(x => String(x).padStart(2,'0')).join(':');
  }

  function tracker(mono, wall, foreground) {
    let last = mono, lastWall = wall, action = foreground ? mono : -Infinity, running = foreground;
    return function sample(now, time, options = {}) {
      const dt = now - last, limit = Math.min(now,action + IDLE);
      let interval;
      // Count only monotonic elapsed time, not the length of a wall-clock jump or a suspended tab.
      if (running && dt > 0 && dt <= MAX_GAP && dt + 250 >= time - lastWall && dt - 250 <= time - lastWall && limit > last) {
        interval = [lastWall,lastWall + limit-last];
        if (!goodSpan(interval)) interval = undefined;
      }
      last = now;
      // Keep boundaries contiguous despite sub-millisecond discrepancies between clocks.
      lastWall = interval && limit === now ? interval[1] : time;
      if (options.wake && options.foreground) action = now;
      running = !!options.foreground && now < action + IDLE;
      return { interval, running, idle:!!options.foreground && !running };
    };
  }

  function mount() {
    const value = document.getElementById('playtime-value');
    const status = document.getElementById('playtime-status');
    const disclaimer = document.getElementById('jp-disclaimer');
    document.getElementById('open-jp-disclaimer')?.addEventListener('click',() => {
      if (disclaimer && !disclaimer.open) disclaimer.showModal();
    });
    if (!value || !status) return;
    let available = true;
    const uid = (globalThis.crypto?.randomUUID?.() || (Date.now().toString(36)+'-'+Math.random().toString(36).slice(2)));
    let count = 0, pending = [], saved = [], saving = false, previousWrite = performance.now(), suspended = false, focusLost = false, lastMove = -Infinity;
    const foreground = () => !suspended && !focusLost && document.visibilityState === 'visible' && document.hasFocus();
    const cloud = () => window.JPAccount?.isCloudMode() === true;
    const canStore = () => !cloud() && window.JPPrivacy?.allowed() === true;
    let sample = tracker(performance.now(),Date.now(),foreground());
    function loadSaved() {
      if(!canStore()) return;
      try{saved=snapshot(localStorage).spans;consolidate();}catch{available=false;}
    }

    function read(st, key) {
      try {const v = JSON.parse(st.getItem(key) || '[]');return Array.isArray(v)?v:[];}
      catch {return []}
    }
    function snapshot(st) {
      const previous = read(st,KEY);
      const keys = [];
      for (let i=0;i<st.length;i++) {
        const k=st.key(i);
        if(k?.startsWith(PREFIX)) keys.push(k);
      }
      const batches = keys.map(k=>read(st,k));
      return { keys, spans:mergeIntervals(previous, read(st,KEY), ...batches) };
    }
    function collect(st) {
      const {keys,spans}=snapshot(st);
      // Publish the union before deleting batches. A crash between those steps cannot double count.
      st.setItem(KEY,JSON.stringify(spans));
      for (const k of keys) st.removeItem(k);
      saved = spans;
    }
    function consolidate() {
      if (!available || saving || !canStore()) return;
      saving=true;
      const run=()=>{if(!canStore())return;try{collect(localStorage);}catch{available=false;}};
      if(navigator.locks?.request) {
        navigator.locks.request(KEY,run).catch(run).finally(()=>{saving=false;});
      } else {
        run();saving=false;
      }
    }
    function flush() {
      previousWrite=performance.now();
      if(cloud()){
        if(pending.length){saved=mergeIntervals(saved,pending);pending=[];window.JPAccount.changeTime(saved);}
        return;
      }
      if (!available || !canStore() || pending.length === 0) return;
      try {
        // Each batch has its own key: a second tab can never delete a batch that was still being appended to.
        localStorage.setItem(PREFIX+uid+':'+(++count),JSON.stringify(pending));
        saved=mergeIntervals(saved,pending);
        pending=[];
        consolidate();
      } catch { available=false; }
    }
    function paint(r) {
      const t=timeText(total(mergeIntervals(saved,pending)));
      if(value.textContent!==t) value.textContent=t;
      const state=cloud()?(r.running?'Counting · cloud desk':'Paused · cloud desk'):!available?'Not saved: browser storage unavailable':!canStore()?(r.running?'Session only · not saved':'Paused · session only'):r.running?'Counting · saved automatically':r.idle?'Paused · idle':'Paused · window inactive';
      if(status.textContent!==state) status.textContent=state;
    }
    function step(wake=false, commit=false) {
      const now=performance.now();
      const r=sample(now,Date.now(),{wake,foreground:foreground()});
      if(r.interval) pending=mergeIntervals(pending,[r.interval]);
      if(commit || now-previousWrite>=SAVE) flush();
      paint(r);
    }
    function active(e) {
      if(e.type==='pointermove'){const now=performance.now();if(now-lastMove<500)return;lastMove=now;}
      step(true);
    }
    window.JPPlayClock={guestIntervals:()=>canStore()?mergeIntervals(saved,pending):[],flush:()=>step(false,true)};
    loadSaved();
    window.addEventListener('jp-account-mode',e=>{
      saved=e.detail.active?mergeIntervals(e.detail.intervals??[]):[];
      pending=[];available=true;previousWrite=performance.now();
      sample=tracker(performance.now(),Date.now(),foreground());
      loadSaved();step(true);
    });
    window.addEventListener('jp-saving-change',()=>{
      if(cloud())return;
      saved=[];pending=[];available=true;previousWrite=performance.now();
      sample=tracker(performance.now(),Date.now(),foreground());
      loadSaved();step(true);
    });
    document.addEventListener('visibilitychange',()=>step(document.visibilityState==='visible',true));
    window.addEventListener('blur',()=>{focusLost=true;step(false,true);});
    window.addEventListener('focus',()=>{focusLost=false;step(true,true);});
    window.addEventListener('pagehide',()=>{suspended=true;step(false,true)});
    window.addEventListener('pageshow',()=>{suspended=false;focusLost=!document.hasFocus();step(true)});
    window.addEventListener('storage',e=>{if(available&&canStore()&&e.key===KEY){saved=mergeIntervals(saved,read(localStorage,KEY));step();}});
    for(const ev of ['pointerdown','pointermove','keydown','wheel','touchstart','input']) document.addEventListener(ev,active,{passive:true});
    setInterval(step,500);
    step();
  }
  return {mergeIntervals,total,timeText,tracker,mount,IDLE,MAX_GAP};
})());
