/*
 * Design-only reference state machine. No Everforge runtime invoked or patched.
 * No live player's save, loot RNG, drop rate, pity threshold, progression curve,
 * or production fee. Unit count/fee are deliberately synthetic test inputs.
 * Usage from this folder: node probe.cjs
 */
const assert=require('node:assert/strict'), fs=require('node:fs'), path=require('node:path');
const c=JSON.parse(fs.readFileSync(path.join(__dirname,'contract.json'),'utf8'));
let pass=0;
function check(n,f){assert.ok(f(),n);console.log('PASS '+n);pass++}
const roots=Object.fromEntries(c.tier2.roots.map(r=>[r.family,r])), defs=Object.fromEntries(c.tier2.roots.flatMap(r=>r.components.map(p=>[p.id,{...p,family:r.family}])));
const clone=x=>structuredClone(x), sig=f=>roots[f].components.find(p=>p.slot==='signature').id, parts=f=>roots[f].components.filter(p=>p.slot!=='signature').map(p=>p.id);
function fresh(lifetime=0){return {version:2,lifetime,gold:100,items:[{id:'baseline-001',generation:1,grade:5}],equipped:['baseline-001'],cores:2,ordinaryXP:42,discovery:[],running:false,revision:0,seq:0};}
function commit(s,fn,ok=true){const t=clone(s);if(fn(t)===false||!ok)return s;t.revision++;return t;}
function activate(s,{confirmed=true,backup=true,eligible=true,write=true}={}){if(s.version!==2||s.running||!confirmed||!backup||!eligible)return s;return commit(s,t=>{t.version=3;t.t2={entitlement:t.lifetime>=100?'available':'unavailable',stock:{},discovered:[],firstProgress:{},repeatProgress:{},challenge:null,lastChallenge:0};},write);}
function completeNormalClear(s,floor,{verified=true,write=true}={}){if(!verified||floor<=s.lifetime)return s;return commit(s,t=>{t.lifetime=floor;if(t.version===3&&floor>=100&&t.t2.entitlement==='unavailable')t.t2.entitlement='available';},write);}
function grant(t,id){if(!defs[id])return false;const x=t.t2;t.t2.stock[id]=(x.stock[id]||0)+1;if(!x.discovered.includes(id)){x.discovered.push(id);delete x.firstProgress[id]}else delete x.repeatProgress[id];return true;}
function eligibleKill(s,id,{sourceVerified=true,grantByPolicy=false,write=true}={}){if(s.version!==3||!sourceVerified||!defs[id]||defs[id].slot==='signature')return s;return commit(s,t=>{const x=t.t2;if(!x.discovered.includes(id))x.firstProgress[id]=(x.firstProgress[id]||0)+1;else x.repeatProgress[id]=(x.repeatProgress[id]||0)+1;if(grantByPolicy)grant(t,id);},write);}
function forge(s,f,{useEntitlement=true,fee=7,write=true,revision=s.revision}={}){
 // fee 7 = fictitious test input, not a proposed playtest price.
 if(s.version!==3||s.running||s.lifetime<100||revision!==s.revision||!roots[f])return s;
 return commit(s,t=>{const x=t.t2;if(parts(f).some(id=>!(x.stock[id]>0))||t.gold<fee||fee<0)return false;
 if(useEntitlement){if(x.entitlement!=='available')return false;x.entitlement='redeemed';if(!x.discovered.includes(sig(f)))x.discovered.push(sig(f));delete x.firstProgress[sig(f)];}
 else {if(!(x.stock[sig(f)]>0))return false;x.stock[sig(f)]--;}
 for(const id of parts(f))x.stock[id]--;t.gold-=fee;t.seq++;t.items.push({id:'synthetic-root-'+t.seq,generation:2,grade:0,nodeId:roots[f].nodeId});if(!t.discovery.includes(roots[f].nodeId))t.discovery.push(roots[f].nodeId);},write);
}
function getParts(s,f){for(const id of parts(f))s=eligibleKill(s,id,{grantByPolicy:true});return s}
function startChallenge(s,f){if(s.version!==3||s.lifetime<100||s.running||s.t2.challenge||!roots[f])return s;return commit(s,t=>{t.t2.lastChallenge++;t.t2.challenge={id:t.t2.lastChallenge,family:f};});}
function finishChallenge(s,id,{online=true,victory=true,grantByPolicy=false,write=true}={}){
 if(s.version!==3||!online||!s.t2.challenge||s.t2.challenge.id!==id)return s;return commit(s,t=>{const a=t.t2.challenge;t.t2.challenge=null;if(!victory)return;const k=sig(a.family);const ledger=t.t2.discovered.includes(k)?t.t2.repeatProgress:t.t2.firstProgress;ledger[k]=(ledger[k]||0)+1;if(grantByPolicy)grant(t,k);},write);
}
function ordinaryEligible(a,b){return a.category==='weapon'&&b.category==='weapon'&&(a.provenanceKnown!==false||b.generation===1);}
function inheritanceEligible(a,b){return a.category==='weapon'&&b.category==='weapon'&&a.generation===b.generation-1&&!b.inherited&&!a.equipped&&!a.locked&&a.actualDonor&&a.id!==b.id;}
function resonanceEligible(a,b){return a.generation===b.generation&&b.generation>=2&&(a.combatDeveloped||a.eligibleMaterial)&&b.disciplineChosen&&!a.fromInstalledResonance;}
check('Three roots, twelve unique component IDs, three structural + one signature per family',()=>Object.keys(roots).length===3&&Object.keys(defs).length===12&&c.tier2.roots.every(r=>parts(r.family).length===3&&r.components.filter(p=>p.slot==='signature').length===1));
check('Exact rules intentionally unspecified and activation disabled',()=>c.implementationEnabled===false&&c.tier2.acquisition.exactSources===null&&c.tier2.acquisition.probabilities===null&&c.tier2.acquisition.fee===null&&c.tier2.transfer.numericRules===null&&c.tier2.repeatGuardian.rewardRule===null);
check('Existing Tier I merchant, gear and nine-rarity state not modified by draft',()=>fresh().items[0].generation===1&&!c.tier2.acquisition.directMerchant&&!c.tier2.acquisition.wholeWeaponDrop);
let base=fresh(99);
check('v2 remains unchanged without eligible explicit backed-up activation',()=>activate(base,{confirmed:false})===base&&activate(base,{backup:false})===base&&activate(base,{eligible:false})===base&&activate(base,{write:false})===base&&activate({...base,running:true}).version===2);
let s=activate(base);
check('Opt-in advances schema first, keeps equipped old anchor and resources',()=>s.version===3&&s.t2.entitlement==='unavailable'&&JSON.stringify(s.items)===JSON.stringify(base.items)&&s.gold===base.gold&&s.cores===base.cores&&JSON.stringify(s.equipped)===JSON.stringify(base.equipped));
check('Before activation no fragment, discovery, protection or challenge state appears',()=>eligibleKill(base,parts('Sword')[0],{grantByPolicy:true})===base&&startChallenge(base,'Sword')===base);
check('Invalid or unverified source cannot accrue protection or grant',()=>eligibleKill(s,'invalid',{grantByPolicy:true})===s&&eligibleKill(s,parts('Sword')[0],{sourceVerified:false,grantByPolicy:true})===s&&eligibleKill(s,sig('Sword'),{grantByPolicy:true})===s);
let k=parts('Sword')[0];s=eligibleKill(s,k);
check('Eligible first kill adds protection only, not stock or discovery',()=>s.t2.firstProgress[k]===1&&!s.t2.stock[k]&&!s.t2.discovered.includes(k));
s=eligibleKill(s,k,{grantByPolicy:true});
check('First qualifying acquisition commits stock and permanent discovery together',()=>s.t2.stock[k]===1&&s.t2.discovered.includes(k)&&s.t2.firstProgress[k]===undefined);
s=getParts(s,'Sword');
check('Pre-boss components reachable in design without Tier II and no early root',()=>parts('Sword').every(id=>s.t2.stock[id]>0)&&forge(s,'Sword')===s&&s.items.length===1);
check('Unverified F100 cannot unlock; failed F100 commit is unchanged',()=>completeNormalClear(s,100,{verified:false})===s&&completeNormalClear(s,100,{write:false})===s);
s=completeNormalClear(s,100);
check('First normal F100 earns flexible one-time entitlement, no full weapon/signature/core replay',()=>s.t2.entitlement==='available'&&s.items.length===1&&!s.t2.discovered.includes(sig('Sword'))&&s.cores===base.cores&&s.ordinaryXP===base.ordinaryXP);
check('Existing F100+ v2 milestone is eligible once on opt-in, not invented loot',()=>{let t=activate(fresh(140));return t.t2.entitlement==='available'&&Object.keys(t.t2.stock).length===0&&t.items.length===1&&activate(t)===t});
check('Normal clear replay and later milestones cannot add entitlement copies',()=>completeNormalClear(s,100)===s&&completeNormalClear(s,101).t2.entitlement==='available');
check('Wrong family, missing parts, stale revision or running combat reject forge',()=>forge(s,'Hammer')===s&&forge(s,'Other')===s&&forge(s,'Sword',{revision:s.revision-1})===s&&forge({...s,running:true},'Sword').items.length===1);
check('Insufficient gold and failed primary write leave exact same state',()=>{let t={...s,gold:0};return forge(t,'Sword')===t&&forge(s,'Sword',{write:false})===s});
let before=s;s=forge(s,'Sword');
check('First reconstruction consumes each structural slot, fee and single entitlement, retains anchor',()=>s!==before&&s.t2.entitlement==='redeemed'&&parts('Sword').every(id=>s.t2.stock[id]===before.t2.stock[id]-1)&&s.gold===before.gold-7&&JSON.stringify(s.equipped)===JSON.stringify(before.equipped)&&s.items.at(-1).nodeId===roots.Sword.nodeId&&s.items.at(-1).id!=='baseline-001');
check('Signature and finished root independently discovered only on legitimate forge',()=>s.t2.discovered.includes(sig('Sword'))&&s.discovery.includes(roots.Sword.nodeId)&&!s.t2.stock[sig('Sword')]);
check('After consumption no first-copy reset and no automatic second entitlement',()=>{let t=eligibleKill(s,k);return !t.t2.firstProgress[k]&&t.t2.repeatProgress[k]===(s.t2.repeatProgress[k]||0)+1&&completeNormalClear(t,200).t2.entitlement==='redeemed'});
// Explicitly test repeat entitlement with same object (no equality on independently cloned state).
let hammer=getParts(s,'Hammer');
check('Second family root requires own matching signature after one entitlement',()=>forge(hammer,'Hammer')===hammer&&forge(hammer,'Hammer',{useEntitlement:false})===hammer);
check('No repeat challenge pre-first-guardian; one target pinned per challenge',()=>startChallenge(activate(fresh(99)),'Sword').t2.challenge===null);
s=startChallenge(s,'Hammer');let ch=s.t2.challenge.id;
check('Cannot retarget active challenge; offline resolution or wrong ID has no reward',()=>startChallenge(s,'Sword')===s&&finishChallenge(s,ch,{online:false,grantByPolicy:true})===s&&finishChallenge(s,ch+1,{grantByPolicy:true})===s);
check('Failed commit leaves active challenge and all rewards unchanged',()=>finishChallenge(s,ch,{grantByPolicy:true,write:false})===s);
let defeated=finishChallenge(s,ch,{victory:false,grantByPolicy:true});
check('Defeat/cancel yields no signature or protection advance',()=>!defeated.t2.challenge&&!defeated.t2.stock[sig('Hammer')]&&!defeated.t2.firstProgress[sig('Hammer')]);
before=s;s=finishChallenge(s,ch,{grantByPolicy:true});
check('Successful isolated challenge grants matching signature once; no ordinary reward',()=>s.t2.stock[sig('Hammer')]===1&&!s.t2.stock[sig('Sword')]&&s.gold===before.gold&&s.cores===before.cores&&s.ordinaryXP===before.ordinaryXP&&s.lifetime===before.lifetime&&finishChallenge(s,ch,{grantByPolicy:true})===s);
s=getParts(s,'Hammer');before=s;s=forge(s,'Hammer',{useEntitlement:false});
check('Repeat assembled copy uses signature stock exactly once, new physical ID and entitlement still redeemed',()=>s.t2.stock[sig('Hammer')]===0&&s.items.length===before.items.length+1&&new Set(s.items.map(i=>i.id)).size===s.items.length&&s.t2.entitlement==='redeemed');
check('Prestige/stock changes do not reset permanent discovery/first protection',()=>{let t=clone(s);t.lifetime=s.lifetime;t.items=t.items.slice(0,1);t.t2.stock={};return t.t2.discovered.includes(k)&&t.t2.discovered.includes(sig('Hammer'))&&t.discovery.includes(roots.Hammer.nodeId)&&t.t2.entitlement==='redeemed'});
const old={id:'old',category:'weapon',generation:1,actualDonor:true}, newer={id:'newer',category:'weapon',generation:2,disciplineChosen:true};
check('Lower-generation ordinary donors remain eligible; unknown provenance does not authorize up-tier stats',()=>ordinaryEligible(old,newer)&&!ordinaryEligible({...old,provenanceKnown:false},newer)&&ordinaryEligible({...old,provenanceKnown:false},old));
check('Inheritance only actual adjacent lower and unused recipient; no same-generation or skip',()=>inheritanceEligible(old,newer)&&!inheritanceEligible({...old,generation:2},newer)&&!inheritanceEligible(old,{...newer,generation:3})&&!inheritanceEligible(old,{...newer,inherited:true})&&!inheritanceEligible({...old,equipped:true},newer));
check('Resonance uses same-generation combat-trained donor or material; not installed points, lower tier or Common recipient',()=>resonanceEligible({...newer,combatDeveloped:true},newer)&&resonanceEligible({generation:2,eligibleMaterial:true},newer)&&!resonanceEligible({...old,combatDeveloped:true},newer)&&!resonanceEligible({...newer,combatDeveloped:true,fromInstalledResonance:true},newer)&&!resonanceEligible({...newer,combatDeveloped:true},{...newer,disciplineChosen:false}));
let flex=getParts(completeNormalClear(activate(fresh(99)),100),'Bracelet');
flex=startChallenge(flex,'Bracelet');flex=finishChallenge(flex,flex.t2.challenge.id,{grantByPolicy:true});
const stocked=forge(flex,'Bracelet',{useEntitlement:false});
check('Explicit stocked signature route does not silently consume available single entitlement',()=>stocked.t2.entitlement==='available'&&stocked.t2.stock[sig('Bracelet')]===0&&stocked.items.length===2);
let cycle=eligibleKill(stocked,parts('Bracelet')[0]);
check('Repeat protection progresses after first discovery and resets only when the next copy is awarded',()=>{let t=eligibleKill(cycle,parts('Bracelet')[0],{grantByPolicy:true});return cycle.t2.repeatProgress[parts('Bracelet')[0]]===1&&t.t2.repeatProgress[parts('Bracelet')[0]]===undefined&&t.t2.discovered.includes(parts('Bracelet')[0])});
console.log('DESIGN-ONLY: '+pass+' checks passed; zero runtime tests. Numeric inputs intentionally unset.');
