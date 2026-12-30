'use strict';
const key='everforge01',result=[],frames=document.getElementById('frames'),summary=document.getElementById('summary');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const assert=(ok,msg)=>{if(!ok)throw Error(msg||'assertion failed')};
const raw=()=>localStorage.getItem(key),state=()=>JSON.parse(raw()||'null');
const clone=x=>JSON.parse(JSON.stringify(x));
const ids=x=>x.items.map(i=>i.itemId);
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const wait=async(f,ms=6500)=>{let end=Date.now()+ms,err;while(Date.now()<end){try{if(f())return true}catch(e){err=e}await sleep(35)}throw Error('wait timed out'+(err?': '+err.message:''))};
let owner=null;
const frame=async(path='/index.html',width=390,height=844)=>{
 const f=document.createElement('iframe');f.style.width=width+'px';f.style.maxWidth='none';f.style.height=height+'px';f.title='Synthetic '+path;
 let loaded=new Promise((r,j)=>{f.onload=r;setTimeout(()=>j(Error('frame load timeout')),12000)});f.src=path;frames.append(f);await loaded;
 return f;
};
const ev=(f,expr)=>f.contentWindow.eval(expr);
const drop=async f=>{f?.remove();await sleep(180)};
const owned=async(f)=>wait(()=>ev(f,'efOwner&&!!s&&!efRecovery'));
const click=(f,text,exact=true)=>{let nodes=[...f.contentDocument.querySelectorAll('button')].filter(x=>!x.disabled&&x.getClientRects().length);let b=nodes.find(x=>exact?x.innerText.trim()===text:x.innerText.includes(text));assert(b,'button missing: '+text);b.click()};
const test=async(name,fn)=>{summary.textContent='Running '+(result.length+1)+': '+name;let r={name,status:'PASS'};try{await fn()}catch(e){r.status='FAIL';r.error=e.message}result.push(r);let li=document.createElement('li');li.className=r.status.toLowerCase();li.textContent=r.status+' — '+name+(r.error?' — '+r.error:'');document.getElementById('results').append(li)};
const putFile=(f,obj)=>{let w=f.contentWindow,d=f.contentDocument;const input=d.querySelector('#panel-save input[type=file]')||d.querySelector('#app input[type=file]');assert(input,'file input missing');const fd=new w.DataTransfer();fd.items.add(new w.File([typeof obj==='string'?obj:JSON.stringify(obj)],'synthetic.json',{type:'application/json'}));input.files=fd.files;input.dispatchEvent(new w.Event('change',{bubbles:true}));};
async function run(){
 const run=document.getElementById('run');run.disabled=true;
 try{
  assert(!['everforge-rpg.vercel.app','everforge-rpg-hernajt89-6947.vercel.app'].includes(location.hostname),'Refusing production origin');
  assert(location.hostname.endsWith('.vercel.app')||location.hostname==='127.0.0.1'||location.hostname==='localhost','Unexpected origin');
  assert(!raw(),'Existing account on this preview; use a separate private browser context. No overwrite performed.');
  assert(!!navigator.locks&&window.isSecureContext,'Web Locks and secure context required');
  const fixture=await fetch('/qa-fixture.json').then(r=>r.json());
  owner=await frame();await owned(owner);
  owner.contentWindow.confirm=()=>true;
  await test('New account does not overwrite until starter chosen; real button',async()=>{assert(raw()===null);click(owner,'Sword',false);await wait(()=>state()?.chosen);assert(/^i-/.test(state().items[0].itemId),'missing stable ID')});
  await test('Legacy File input migration and exact verified backup',async()=>{ev(owner,"setTab('save')");const old=raw();putFile(owner,fixture);await wait(()=>state()?.items.some(i=>i.name==='Browser Donor'));assert(localStorage.getItem('everforge01-pre-foundation-import')===old,'backup mismatch');assert(state().items.length===fixture.items.length);assert(ids(state()).every(x=>/^i-/.test(x)));assert(new Set(ids(state())).size===ids(state()).length)});
  await test('Real bag selection and spectrum action consumes exactly chosen ID',async()=>{ev(owner,"setTab('equipment')");click(owner,'Bag');click(owner,'Browser Donor',false);const donor=ev(owner,'s.items[s.selected].itemId');click(owner,'Spectrum',false);click(owner,'Create spectrum crystal');await wait(()=>!state().items.some(i=>i.itemId===donor));assert(state().crystals.some(c=>c.name==='Browser Donor'&&c.crystalId))});
  let exported=null;
  await test('Export button creates actual JSON Blob and File import roundtrip',async()=>{ev(owner,"setTab('save')");let w=owner.contentWindow;let obj=w.URL.createObjectURL;w.URL.createObjectURL=function(blob){exported=blob.text();return obj.call(w.URL,blob)};click(owner,'Export save');await wait(()=>exported);let out=JSON.parse(await exported);w.URL.createObjectURL=obj;let oldLineage=state().saveLineage;putFile(owner,out);await wait(()=>state().saveLineage!==oldLineage);assert(same(ids(out),ids(state())),'restored IDs differ');exported=out});
  await test('Real browser Web Locks: second same-origin document blocked',async()=>{let second=await frame();try{await wait(()=>!!ev(second,'efRecovery'));assert(/another tab/i.test(second.contentDocument.querySelector('#app').innerText),'lock message missing');let initial=raw();ev(second,'save()');assert(raw()===initial,'blocked writer changed state')}finally{await drop(second)}});
  await test('Lock handoff after closing first document; reload preserves all IDs',async()=>{const prior=ids(state());await drop(owner);owner=await frame();await owned(owner);owner.contentWindow.confirm=()=>true;assert(same(prior,ids(state())),'ID mismatch on handoff')});
  for(const [w,h] of [[320,640],[390,844],[844,390],[1310,790]])await test('Responsive save controls '+w+'×'+h,async()=>{owner.style.width=w+'px';owner.style.height=h+'px';ev(owner,"setTab('save')");await sleep(100);const d=owner.contentDocument;assert(d.documentElement.scrollWidth<=d.documentElement.clientWidth+1,'horizontal overflow '+d.documentElement.scrollWidth+'/'+d.documentElement.clientWidth);assert([...d.querySelectorAll('button')].some(b=>b.innerText.trim()==='Export save'&&b.getClientRects().length),'export not visible')});
  owner.style.width='390px';owner.style.height='844px';
  await test('Storage write failure rolls back equipment purchase',async()=>{const before=raw(),n=state().items.length,w=owner.contentWindow;let store=w.Storage.prototype.setItem;w.Storage.prototype.setItem=function(k,v){if(k===key)throw new w.DOMException('synthetic quota','QuotaExceededError');return store.call(this,k,v)};try{ev(owner,"buyWeapon('Sword')");assert(raw()===before,'stored save changed');assert(ev(owner,'s.items.length')===n,'in-memory item count changed')}finally{w.Storage.prototype.setItem=store}});
  await test('Controlled same-origin downgrade and re-upgrade keeps original IDs and new legacy item',async()=>{const before=state(),prior=ids(before);await drop(owner);owner=await frame('/legacy-v0.4.3.html');await wait(()=>{try{return !!ev(owner,'s.chosen')}catch{return false}});ev(owner,"buyWeapon('Sword')");await wait(()=>state().items.length===before.items.length+1);let legacy=state();assert(!legacy.items.at(-1).itemId,'legacy writer unexpectedly assigned ID');await drop(owner);owner=await frame();await owned(owner);owner.contentWindow.confirm=()=>true;assert(same(ids(state()).slice(0,prior.length),prior),'old IDs lost');assert(/^i-/.test(state().items.at(-1).itemId),'new item ID missing')});
  await test('Corrupt raw state remains unchanged until deliberate restore',async()=>{const good=state();await drop(owner);localStorage.setItem(key,'{broken');owner=await frame();await wait(()=>!!ev(owner,'efRecovery'));assert(raw()==='{broken','corruption overwritten');owner.contentWindow.confirm=()=>true;let w=owner.contentWindow,blob;let obj=w.URL.createObjectURL;w.URL.createObjectURL=function(b){blob=b.text();return obj.call(w.URL,b)};click(owner,'Export stored save');await wait(()=>blob);assert(await blob==='{broken','raw export mismatch');w.URL.createObjectURL=obj;putFile(owner,good);await wait(()=>ev(owner,'efOwner&&!efRecovery&&!!s'));assert(localStorage.getItem('everforge01-pre-foundation-import')==='{broken','broken raw not preserved');assert(same(ids(state()),ids(good)))});
 }catch(e){result.push({name:'Harness setup',status:'FAIL',error:e.message});}
 finally{await drop(owner);frames.innerHTML='';let passed=result.filter(r=>r.status==='PASS').length;summary.textContent=passed+' / '+result.length+' passed. Synthetic preview data only; no actual iPhone, OS-level file picker/download or separate tab certification.';document.getElementById('report').textContent=JSON.stringify({userAgent:navigator.userAgent,secure:isSecureContext,webLocks:!!navigator.locks,results:result},null,2);run.textContent='Completed (use fresh private context to repeat)';}
}
document.getElementById('run').addEventListener('click',run);
