const assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm');
const G=require('../prime-logic.js'),Core=require('../jp-account-core.js');
const src=fs.readFileSync(require.resolve('../jp-account.js'),'utf8');
(async()=>{
 const guest=G.defaults();guest.cabinet={label:'Guest drawer'};
 const rows=new Map(),storage=new Map([['jp-google-session-v1','mock-session']]);
 let auth=true, updateCount=0, confirm=true;
 const listeners={},docEvents={},elements={},events=[];
 for(const id of ['accountView','jp-account-status','navAccount','navDesk','saveMessage']) elements['#'+id]={textContent:'',innerHTML:'',click(){}};
 const id='test-owner-id';
 function chain(action,p){
   const filters={};
   return {
     eq(k,v){filters[k]=v;return this;},
     select(){return this;},
     async single(){
      assert(auth);assert.equal(action,'insert');assert(!('user_id' in p));
      if(rows.has(id))return {error:{code:'23505'}};
      const data={version:1,payload:p.payload};rows.set(id,data);return {data};
     },
     async maybeSingle(){
      assert(auth);assert.equal(filters.user_id,id);
      const old=rows.get(id);
      if(action==='select')return {data:old??null};
      if(old?.version!==filters.version)return {data:null};
      assert.equal(p.version,old.version+1);updateCount++;
      rows.set(id,p);return {data:p};
     },
   };
 }
 const client={auth:{onAuthStateChange(){},async getUser(){return {data:{user:auth?{id}:null}}},async signOut(){auth=false;return {}},async signInWithOAuth(){return {}}},from(name){assert.equal(name,'jourpapers_cloud_saves');return {select:()=>chain('select'),update:p=>chain('update',p),insert:p=>chain('insert',p)}}};
 const window={confirm:()=>confirm,JPAccountCore:Core,JP_ACCOUNT_CONFIG:{url:'https://test-project.supabase.co',publishableKey:'sb_publishable_fake'},supabase:{createClient:()=>client},JPrime:G,
  JPPlayClock:{guestIntervals:()=>[[200,400]],flush(){}},addEventListener(n,f){listeners[n]=f},dispatchEvent(e){events.push(e);}};
 const document={querySelector:s=>elements[s]??null,querySelectorAll:()=>[],addEventListener(n,f){docEvents[n]=f},createElement(){return {}},head:{append(s){s.onload();}}};
 vm.runInNewContext(src,{window,document,sessionStorage:{getItem:k=>storage.get(k)},location:{href:'https://example.test/',search:''},URL,URLSearchParams,Blob,setTimeout:()=>111,clearTimeout(){},queueMicrotask,CustomEvent:class{constructor(type,opt){this.type=type;this.detail=opt.detail}},confirm:()=>confirm});
 const idle=()=>new Promise(resolve=>setImmediate(resolve));
 function click(k){docEvents.click({target:{closest:()=>({dataset:{accountAction:k}})}});return idle();}
 window.JPAccount.bridge(()=>guest);
 docEvents.DOMContentLoaded();await idle();
 assert.match(elements['#accountView'].innerHTML,/Start a fresh cloud save/);
 assert.equal(rows.size,0,'Google login alone must not upload startup data');
 confirm=false;await click('import');assert.equal(rows.size,0);
 confirm=true;await click('import');assert(window.JPAccount.isCloudMode(),elements["#jp-account-status"].textContent);
 assert.equal(rows.get(id).payload.game.cabinet.label,'Guest drawer');
 assert.deepEqual(rows.get(id).payload.intervals,[[200,400]]);
 assert.equal(guest.cabinet.label,'Guest drawer');
 window.JPAccount.changeGame({...guest,cabinet:{label:'Cloud drawer'}});
 window.JPAccount.changeTime([[300,700]]);
 await click('save');
 assert.equal(updateCount,1);
 assert.equal(rows.get(id).payload.game.cabinet.label,'Cloud drawer');
 assert.deepEqual(rows.get(id).payload.intervals,[[200,700]]);
 const original=rows.get(id);
 rows.set(id,{...original,version:original.version+1});
 window.JPAccount.changeGame({...guest,cabinet:{label:'Unsynced drawer'}});
 await click('save');
 assert.equal(updateCount,1);
 assert.match(elements['#jp-account-status'].textContent,/Another tab or device saved first/);
 await click('load');
 assert.equal(events.at(-1).detail.game.cabinet.label,'Cloud drawer');
 await click('leave');assert(!window.JPAccount.isCloudMode());assert.equal(guest.cabinet.label,'Guest drawer');
 console.log('Mock-provider login stays separate from guest, explicit import, CAS conflict, cloud intervals, and leave all passed.');
})().catch(err=>{process.exitCode=1;console.error(err)});
