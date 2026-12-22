const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const src=fs.existsSync(__dirname+'/../dist/index.html')?'../dist':'..';
const Core=require(src+'/jp-account-core');
const app=fs.readFileSync(require.resolve(src+'/jp-account.js'),'utf8');
const owner=process.env.JP_LEVEL_OWNER_TEST; // local test input, never a public source constant
const base={id:'synthetic-test-id',app_metadata:{provider:'google'},email_confirmed_at:'2026-01-01T00:00:00Z'};
(async()=>{
 assert.equal(await Core.levelAdmin(null),false);
 assert.equal(await Core.levelAdmin({...base,email:'other@example.com',user_metadata:{email:owner,role:'admin',levelAdmin:true}}),false);
 if(owner){
  assert.equal(await Core.levelAdmin({...base,email:owner.toUpperCase()}),true);
  assert.equal(await Core.levelAdmin({...base,email:owner,email_confirmed_at:null}),false);
  assert.equal(await Core.levelAdmin({...base,email:owner,app_metadata:{provider:'email'}}),false);
  assert.equal(await Core.levelAdmin({...base,email:owner},{}),false);
 }
 async function flow(profile,expected){
  const events=[],listeners={},docEvents={};let handler,authenticated=true;
  const fields={};for(const id of ['accountView','jp-account-status','navAccount','navDesk','saveMessage'])fields['#'+id]={textContent:'',innerHTML:'',click(){}};
  const nav=fields['#navAccount'],attrs={};nav.dataset={};nav.setAttribute=(k,v)=>attrs[k]=v;
  for(const [suffix,node] of [['avatar',{querySelector(){return null;}}],['initials',{}],['badge-status',{}],['person',{toggleAttribute(){}}]])fields['#navAccount .jp-account-'+suffix]=node;
  const client={auth:{onAuthStateChange(f){handler=f},async getUser(){return {data:{user:authenticated?profile:null}}},async signOut(){authenticated=false;handler('SIGNED_OUT');return {}}},from(){return {select(){return this},eq(){return this},async maybeSingle(){return{data:null}}}}};
  const window={JPAccountCore:Core,JP_ACCOUNT_CONFIG:{url:'https://test-project.supabase.co',publishableKey:'sb_publishable_fake'},supabase:{createClient:()=>client},JPLevels:{max:20},addEventListener(n,f){listeners[n]=f},dispatchEvent(e){events.push(e)}};
  const document={querySelector:s=>fields[s]??null,querySelectorAll:()=>[],addEventListener:(n,f)=>docEvents[n]=f,createElement(){return {}},head:{append(s){s.onload()}}};
  vm.runInNewContext(app,{window,document,sessionStorage:{getItem:k=>k==='jp-google-session-v1'?'mock-session':null},location:{href:'https://example.test/',search:''},URL,URLSearchParams,queueMicrotask,CustomEvent:class{constructor(type,opt){this.type=type;this.detail=opt.detail}},setTimeout,clearTimeout,setInterval,clearInterval});
  docEvents.DOMContentLoaded();for(let i=0;i<20;i++){await new Promise(r=>setTimeout(r,5));if(fields['#accountView'].innerHTML.includes('Start a fresh cloud save'))break;}
  assert.equal(window.JPAccount.isLevelAdmin(),expected);
  assert.equal(fields['#accountView'].innerHTML.includes('Admin · all 20 career levels unlocked'),expected);
  assert.equal(fields['#navAccount .jp-account-badge-status'].hidden,!expected);
  if(expected)assert.ok(events.some(e=>e.type==='jp-level-access'&&e.detail.active));
  docEvents.click({target:{closest:()=>({dataset:{accountAction:'signout'}})}});
  await new Promise(r=>setTimeout(r,20));
  assert.equal(window.JPAccount.isLevelAdmin(),false);
  assert.equal(nav.dataset.accountState,'guest');
  assert.equal(fields['#accountView'].innerHTML.includes('Admin · all 20 career levels unlocked'),false);
 }
 await flow({...base,email:'different@example.com',user_metadata:{email:owner,role:'admin'}},false);
 if(owner)await flow({...base,email:owner},true);
 console.log('Verified Auth identity role, non-owner/metadata denial, admin badge and signout revocation passed.');
})().catch(err=>{process.exitCode=1;console.error(err)});
