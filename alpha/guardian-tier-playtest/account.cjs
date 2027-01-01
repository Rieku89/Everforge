'use strict';
// Shared candidate contract; no browser or production storage dependency.
const P=require('../world/progression.cjs'),T=require('../world/world.cjs'),{describeLegacySave}=require('../world/legacy-core.cjs');
const KEY='everforge-alpha-accessory-a5c-v1',VERSION=30011,CAP=1000;
const EquipmentRegistry=require('../equipment-foundation/registry.cjs'),Trial=require('../equipment-foundation/trial.cjs'),RarityTrial=require('../tier-guardian-foundation/rarity.cjs'),Growth=require('../growth-spectrum-foundation/growth.cjs'),Spectrum=require('../growth-spectrum-foundation/spectrum.cjs'),Training=require('../donor-training-foundation/training.cjs'),Slots=require('../armor-slot-foundation/slots.cjs');
const Tier=require('./tier2.cjs');
const supported=i=>Tier.isTier2(i)?Tier.valid(i):RarityTrial.valid(i,EquipmentRegistry,Trial);
const clone=x=>JSON.parse(JSON.stringify(x)),whole=(v,a,b)=>Number.isSafeInteger(v)&&v>=a&&v<=b;
const routeKeys=['floor','cleared','mode','count','enemy','clock','enemyClock','wait','efficiency','bestiary'];
function routeCopy(s){const out={};for(const k of routeKeys)if(s[k]!==undefined)out[k]=clone(s[k]);return out}
function install(s,r){for(const k of routeKeys){delete s[k];if(r[k]!==undefined)s[k]=clone(r[k])}}
function total(w){return Object.values(w.clearedThrough).reduce((a,b)=>a+b,0)}
function expandedFrontier(w,f){const b=T.biomes[Math.floor((f-1)/200)];return b.first+(w.clearedThrough[b.id]||0)-1}
function expandedRoute(w,efficiency){return {floor:w.position.floor,cleared:expandedFrontier(w,w.position.floor),mode:w.position.mode,count:0,enemy:null,clock:0,enemyClock:0,wait:0,efficiency,bestiary:{}}}
function basic(s){if(s?.equipmentSchema!==undefined||s?.equipmentSlotSchema!==undefined)throw Error("Other development branch equipment schema; original export not changed");if(!s||!Array.isArray(s.items)||!s.items.length||!Array.isArray(s.equipped)||!s.items.every(i=>i&&typeof i.name==='string'&&['weapon','armor','accessory'].includes(i.cat)&&Number.isSafeInteger(i.grade)&&i.grade>=0&&i.grade<=(i.cat==='weapon'?8:4)&&i.stats&&typeof i.stats==='object')||!s.equipped.length||new Set(s.equipped).size!==s.equipped.length||s.equipped.some(j=>!whole(j,0,s.items.length-1))||s.items[s.equipped[0]]?.cat!=='weapon'||!supported(s.items[s.equipped[0]])||!Number.isFinite(s.gold)||s.gold<0||!whole(s.cores,0,Number.MAX_SAFE_INTEGER)||!s.materials||typeof s.materials!=='object'||!s.prestige||s.prestige.schema!==1||!whole(s.prestige.lifetime,0,200)||!whole(s.prestige.count,0,Number.MAX_SAFE_INTEGER)||!whole(s.prestige.relics,0,Number.MAX_SAFE_INTEGER)||!Number.isFinite(s.hp)||!Number.isFinite(s.time))throw Error('Unsupported or invalid account data');if(s.items.some(i=>i.growthTrial!==undefined&&(i.cat!=='weapon'||!Growth.validState(i.growthTrial)))||(s.crystals||[]).some(c=>c.generation!==undefined&&(c.cat!=='weapon'||![1,2].includes(c.generation))))throw Error('Unsupported growth or crystal generation');if(s.items.some(i=>i.cat==='weapon'&&!supported(i)))throw Error('Unsupported weapon family, tier or rarity; original export left intact');return s}
function checkRoute(r,route,w){
 if(!r||!whole(r.floor,1,route==='legacy'?200:CAP)||!whole(r.cleared,0,route==='legacy'?200:CAP)||!['push','farm'].includes(r.mode)||!whole(r.count,0,Number.MAX_SAFE_INTEGER)||r.efficiency?.schema!==1)throw Error('Invalid combat route');
 if(route==='legacy'){
  if(r.mode==='farm'&&r.floor>r.cleared&&!(r.floor===1&&r.cleared===0)||r.mode==='push'&&r.floor!==Math.min(200,r.cleared+1))throw Error('Inconsistent legacy frontier');
 }else{
  const p=w.position;
  if(!p||p.floor!==r.floor||p.mode!==r.mode||r.cleared!==expandedFrontier(w,r.floor))throw Error('Expanded position mismatch');
 }
 if(r.enemy&&(!Number.isFinite(r.enemy.hp)||r.enemy.hp<=0||!Number.isFinite(r.enemy.atk)||typeof r.enemy.name!=='string'))throw Error('Invalid active enemy');
}
function validate(s){
 basic(s);Training.validate(s);Slots.validate(s);Tier.validate(s);
 if(s.version!==VERSION||s.alphaSchema!==1||!whole(s.alphaRevision,0,Number.MAX_SAFE_INTEGER)||!s.alphaRoutes||!s.pilotWorld)throw Error('Invalid integrated candidate schema');
 const w=P.assertWorld(s.pilotWorld);
 if(Object.keys(w.clearedThrough).some(k=>!T.biomes.slice(0,CAP/200).some(b=>b.id===k))||w.position?.floor>CAP)throw Error('Beyond playable content');
 const routes=s.alphaRoutes,active=w.route,other=active==='legacy'?'expanded':'legacy';
 if(routes[active]!==null)throw Error('Duplicate active route');
 checkRoute(s,active,w);
 if(w.legacyLifetime!==null){
  if(!s.alphaOrigin||s.alphaOrigin.version!=='0.4.3'||typeof s.alphaOrigin.originalExport!=='string'||!/^([0-9a-f]{64})$/.test(s.alphaOrigin.hash)||!whole(s.alphaOrigin.bytes,1,Number.MAX_SAFE_INTEGER)||s.prestige.lifetime!==w.legacyLifetime)throw Error('Legacy origin or lifetime invalid');
  const origin=describeLegacySave(s.alphaOrigin.originalExport,s.alphaOrigin.hash,s.alphaOrigin.bytes);
  if(origin.legacy.lifetime>w.legacyLifetime)throw Error('Historical lifetime decreased');
  if(other==='legacy')checkRoute(routes.legacy,'legacy',w);
  else if(w.position===null){if(routes.expanded!==null)throw Error('Uninitialized expanded route');}
  else checkRoute(routes.expanded,'expanded',w);
  const legacy=active==='legacy'?s:routes.legacy;
  if(legacy.cleared>s.prestige.lifetime)throw Error('Legacy frontier exceeds lifetime');
 }else if(active!=='expanded'||routes.legacy!==null||s.alphaOrigin!==null||s.prestige.lifetime!==0||s.prestige.count!==0)throw Error('Fresh account cannot acquire a legacy route');
 return s;
}
function installTraining(s){if(s.donorTraining!==undefined||s.items.some(i=>i.trainingId!==undefined))throw Error('Training data not supported in older export');s.donorTraining=Training.defaults();return s}
function newAccount(s){installTraining(s);Slots.install(s);s.version=VERSION;s.alphaSchema=1;s.alphaRevision=0;s.alphaOrigin=null;s.alphaRoutes={legacy:null,expanded:null};s.pilotWorld=P.createWorld();Tier.install(s);return validate(s)}
function fromLegacy(raw,hash,bytes){
 const p=describeLegacySave(raw,hash,bytes),s=basic(JSON.parse(raw));if(s.crystals?.some(c=>c.generation!==undefined)||s.items.some(i=>i.hybridTrial===true||i.rarityTrial!==undefined||i.growthTrial!==undefined||i.grade>4))throw Error('Trial weapons are not part of the original save schema');
 installTraining(s);Slots.install(s);s.version=VERSION;s.alphaSchema=1;s.alphaRevision=0;s.alphaOrigin={version:'0.4.3',hash,bytes,originalExport:raw};s.alphaRoutes={legacy:null,expanded:null};s.pilotWorld=P.createWorld(p.legacy.lifetime);s.running=false;
 Tier.install(s);return validate(s);
}
function fromPilot(raw){
 const s=basic(JSON.parse(raw));
 if(s.crystals?.some(c=>c.generation!==undefined)||s.items.some(i=>i.hybridTrial===true||i.rarityTrial!==undefined||i.growthTrial!==undefined||i.grade>4))throw Error('Trial weapons are not part of the prior save schema');
 if(s.version!==30001||s.pilotSchema!==1||s.pilotWorld?.legacyLifetime!==null||s.pilotWorld?.route!=='expanded'||s.prestige.count!==0||s.prestige.lifetime!==s.cleared||s.cleared>200||s.floor>200||Object.keys(s.pilotWorld.clearedThrough).some(k=>k!=='r01-b01'))throw Error('Invalid Verdant-only pilot');
 delete s.pilotSchema;installTraining(s);Slots.install(s);s.version=VERSION;s.alphaSchema=1;s.alphaRevision=0;s.alphaOrigin=null;s.alphaRoutes={legacy:null,expanded:null};s.prestige.lifetime=0;s.running=false;Tier.install(s);return validate(s)
}
// Accept prior isolated candidates only within their own original schema/boundary.
function fromIntegrated(x){
 const s=clone(x),limit=s.version===30002?400:s.version===30003?800:([30004,30005,30006,30007,30008,30009,30010].includes(s.version))?1000:0;
 if(!limit||(![30007,30008,30009,30010].includes(s.version)&&s.crystals?.some(c=>c.generation!==undefined))||s.items?.some(i=>(![30007,30008,30009,30010].includes(s.version)&&i.growthTrial!==undefined)||(![30006,30007,30008,30009,30010].includes(s.version)&&(i.rarityTrial!==undefined||i.grade>4))||(![30005,30006,30007,30008,30009,30010].includes(s.version)&&i.hybridTrial===true))||s.alphaSchema!==1||Object.keys(s.pilotWorld?.clearedThrough||{}).some(k=>!T.biomes.slice(0,limit/200).some(b=>b.id===k))||s.pilotWorld?.position?.floor>limit||s.pilotWorld?.route==='expanded'&&(s.floor>limit||s.cleared>limit)||s.alphaRoutes?.expanded&&(s.alphaRoutes.expanded.floor>limit||s.alphaRoutes.expanded.cleared>limit))throw Error('Invalid prior integrated candidate boundary');
 if(![30008,30009,30010].includes(s.version))installTraining(s);if(![30009,30010].includes(s.version))Slots.install(s);const preserveRunning=s.version===30010;s.version=VERSION;if(!preserveRunning)s.running=false;Tier.install(s);return validate(s)
}
// Caller must persist full state transactionally; no account duplication.
function switchRoute(s,target,w,emptyEfficiency){
 validate(s);
 const old=s.pilotWorld.route;
 if(target===old)throw Error('Already on requested route');
 if(target==='legacy'&&s.alphaRoutes.legacy===null)throw Error('No legacy expedition');
 s.alphaRoutes[old]=routeCopy(s);
 let r=s.alphaRoutes[target];
 if(target==='expanded'&&!r)r=expandedRoute(w,emptyEfficiency);
 // Same expanded position when returning; explicit portal travel is applied separately.
 if(!r)throw Error('Route absent');
 s.alphaRoutes[target]=null;install(s,r);s.pilotWorld=w;s.running=false;
 if(s.enemy)delete s.enemy.weapon;
 return validate(s)
}
function load(s){return s.version===30010?fromIntegrated(s):validate(s)}
module.exports={load,KEY,VERSION,CAP,validate,basic,newAccount,fromLegacy,fromPilot,fromIntegrated,switchRoute,total,expandedFrontier,routeCopy,expandedRoute};
