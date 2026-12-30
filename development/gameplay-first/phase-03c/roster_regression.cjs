/* Phase 03A: read-only roster audit against legacy subset against exact Phase 03C engine.
   node reconcile.cjs runtime.html atlas-source.json presentation-map.json weapon-registry.json */
const fs=require('node:fs'),vm=require('node:vm'),util=require('node:util'),crypto=require('node:crypto');
const [sourcePath,atlasPath,artPath,outPath]=process.argv.slice(2);
const bytes=fs.readFileSync(sourcePath),atlasBytes=fs.readFileSync(atlasPath),atlas=JSON.parse(atlasBytes),presentation=JSON.parse(fs.readFileSync(artPath));
const blob=b=>crypto.createHash('sha1').update('blob '+b.length+'\0').update(b).digest('hex');
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const F=['Sword','Hammer','Bracelet'],I=['Smash','Beast','Exorcism'],G=['Common','Uncommon','Rare','Superior','Unique','Ethereal','Mythical','Legendary','Deity'];
const root=(f)=>'weapon.'+f.toLowerCase()+'.base.g00';
const key=(f,i,g)=>g===0?root(f):'weapon.'+f.toLowerCase()+'.'+i.toLowerCase()+'.g'+String(g).padStart(2,'0');
const nodes=new Map(atlas.nodes.map(n=>[n.id,n])),observed=new Map(),stats=[],families={},gates=[],traits={};
let passed=0,failed=0;
const check=(n,v)=>{console.log((v?'PASS ':'FAIL ')+n);v?passed++:failed++};
const same=(a,b)=>util.isDeepStrictEqual(a,b),copy=x=>JSON.parse(JSON.stringify(x));
function context(){
 const src=bytes.toString('utf8').split('<script>')[1].split('</script>')[0],offset=src.lastIndexOf('render();catchup(away);save();'),disk=new Map();
 if(offset<0)throw Error('Unknown runtime bootstrap');
 class Clock extends Date{static now(){return 1700000000000}constructor(...a){super(...(a.length?a:[1700000000000]))}}
 const c=vm.createContext({console,Date:Clock,Blob,URL,localStorage:{getItem:k=>disk.get(k)??null,setItem:(k,v)=>disk.set(k,v)},confirm:()=>true,alert(){},setInterval(){},setTimeout(){},window:{addEventListener(){}},document:{hidden:false,addEventListener(){},getElementById(){return null}}});
 const ev=x=>vm.runInContext(x,c);ev(src.slice(0,offset));ev('render=()=>{}');
 return {ev,disk,obj:x=>JSON.parse(ev('JSON.stringify('+x+')'))};
}
const c=context(),ev=c.ev;
check('Runtime is exact Phase 03C candidate',blob(bytes)==='f9be825f01ffec9c489a9131375940428f080a25');
check('Atlas exact original repository blob',blob(atlasBytes)==='3a231add1d054df2b36ddad4f454de3b44135967');
check('Nine preserved rarity indices',same(atlas.grades,G)&&atlas.implemented_max_grade===4);
check('75 unique stable concept IDs',atlas.nodes.length===75&&nodes.size===75);
check('Three roots, nine 8-node lineages',atlas.nodes.filter(n=>n.grade===0).length===3&&F.every(f=>I.every(i=>atlas.nodes.filter(n=>n.family===f&&n.identity===i&&n.grade>0).length===8)));
check('39 implemented-grade and 36 future-only nodes',atlas.nodes.filter(n=>n.mechanics_status==='implemented_grade').length===39&&atlas.nodes.filter(n=>n.mechanics_status==='future_unimplemented').length===36);
check('Presentation map has exactly implemented-grade IDs',Object.keys(presentation.mapping).length===39&&atlas.nodes.every(n=>n.grade<=4?presentation.mapping[n.id]?.src===n.asset_game&&presentation.mapping[n.id]?.name===n.display_name_proposed:!presentation.mapping[n.id]));
for(const n of atlas.nodes){
 const expectedParent=n.grade===0?null:n.grade===1?root(n.family):key(n.family,n.identity,n.grade-1);
 check(n.id+' stable ID/parent/grade',n.id===key(n.family,n.identity,n.grade)&&n.parent_id===expectedParent&&(n.parent_id===null||nodes.has(n.parent_id))&&n.rarity===G[n.grade]&&(n.grade===0?n.identity===null:I.includes(n.identity)));
}
for(const f of F){
 let runtime=c.obj('forms['+JSON.stringify(f)+']');
 let baseName=ev('names['+JSON.stringify(f)+']');
 families[f]={base_attack:runtime.base,base_interval_seconds:runtime.interval,flat_hit_bonus:f==='Bracelet'?5:0,starter_runtime_name:baseName,common_merchant_gold:100,uncommon_names:runtime.branches};
 check(f+' family stats and lineage order match atlas',runtime.base===atlas.families[f].base_attack&&runtime.interval===atlas.families[f].attack_interval_s&&same(runtime.req,I.map(i=>[i,12])));
 ev('s=fresh('+JSON.stringify(f)+');s.chosen=true;s.gold=1000;save()');let start=c.obj('s.items[0]');
 check(f+' fresh Common root matches atlas',start.name===nodes.get(root(f)).legacy_runtime_name&&start.grade===0&&!start.identity&&start.family===f);
 observed.set(root(f),start.name);
 check(f+' merchant sells Common for 100 gold',ev('buyWeapon('+JSON.stringify(f)+')')===true&&ev('s.gold===900&&s.items[s.selected].grade===0&&s.items[s.selected].name===names[s.items[s.selected].family]&&s.items[s.selected].family==='+JSON.stringify(f)));
}
for(let g=0;g<=4;g++){
 const result=c.obj(`(()=>{let i=item("fixture","weapon","Sword");i.grade=${g};i.stats={Attack:20,Smash:20};i.natural={Attack:10};let n={base_stat_cap:cap(i),level_cap:10+i.grade*5,ability_rank_cap:rankCap(i),active_ability_slots:slots(i),first_level_xp:xp(i),donor_sample:donorYield(i),sp_per_level:0};gain(i,xp(i));n.sp_per_level=i.sp;n.natural_increment=i.natural.Attack-10;return n})()`);
 let expected={base_stat_cap:[30,60,110,180,280][g],level_cap:10+g*5,ability_rank_cap:g+1,active_ability_slots:g===0?1:2,first_level_xp:[100,150,220,320,460][g],donor_sample:{Attack:Math.floor(15*[.35,.4,.45,.5,.55][g]),Smash:Math.floor(20*[.35,.4,.45,.5,.55][g])},sp_per_level:3+g,natural_increment:1};
 check(G[g]+' current caps, XP, SP, natural Attack, donor yield',same(result,expected));
 check(G[g]+' mastery threshold uses level cap',ev(`masteryAtCap({grade:${g},level:${10+g*5}})&&!masteryAtCap({grade:${g},level:${9+g*5}})`));
 const gradeBonuses=[0,10,30,50,85];
 check(G[g]+' damage scaling and family base intervals',F.every(f=>{
  ev('s=fresh('+JSON.stringify(f)+');s.chosen=true;');return ev(`(()=>{let w=s.items[0];w.grade=${g};let e={name:"Test Beast",hp:100,max:100,atk:1,boss:false};return hitBase(w,e)===forms[w.family].base+${gradeBonuses[g]}+(w.family==="Bracelet"?5:0)&&Math.abs(attackInterval(w)-forms[w.family].interval)<1e-9})()`);
 }));
 stats.push({grade:g,rarity:G[g],...result,xp_multiplier:result.first_level_xp/100,base_hit_grade_bonus:gradeBonuses[g],identity_contribution_bonus:g/10,donor_retention:[.35,.4,.45,.5,.55][g]});
 if(g>=2)traits[g]=c.obj(`traitOptions({cat:"weapon"},${g})`).map((v,j)=>({index:j,name:v[0],effect:v[1]}));
}
// Use the existing actual gain, synth, and evolve transactions for all nine paths.
// Stocks, XP awards and lifetime floor are synthetic; no real player data or pacing claim.
function reset(f){
 ev(`s=fresh(${JSON.stringify(f)});s.chosen=true;s.gold=100000;s.cores=100;s.prestige.lifetime=60;s.materials={Ore:1000,Stone:1000,Fang:1000,Dust:1000};s.running=false;s.selected=0;s.items[0].abilities={Heal:1};s.items[0].active=["Heal"];s.items[0].fusionProgress={Heal:1};s.items[0].locked=true;s.items[0].special="Flame";s.items[0].mastery={rank:3,xp:123};s.items[0].refinement={Attack:1};save();`);
}
const levels=[5,8,15,20],gold=[250,750,1500,5000],cores=[1,1,2,4],mats={Smash:'Stone',Beast:'Fang',Exorcism:'Dust'};
function reach(level,identity,grade){
 ev(`while(s.items[0].level<${level})gain(s.items[0],xp(s.items[0]),true)`);
 const spec=[12,12,60,100][grade];
 ev(`{let i=s.items[0],need=${spec}-stat(i,${JSON.stringify(identity)});if(need>0)synth(${JSON.stringify(mats[identity])},Math.ceil(need/3));}`);
 if(grade===2)ev('{let need=90-stat(s.items[0],"Attack");if(need>0)synth("Ore",Math.ceil(need/2))}');
}
for(let f of F)for(let idx=0;idx<I.length;idx++){
 const identity=I[idx];reset(f);
 for(let g=0;g<4;g++){
  const label=f+' '+identity+' '+G[g]+'→'+G[g+1],j=g===0?idx:(idx+g)%3;
  reach(levels[g],identity,g);
  const pre=c.obj('s'),weapon=pre.items[0];
  // Each boundary tested independently with a valid synthetic state and one changed precondition.
  const blockers=[['minimum level',`s.items[0].level=${levels[g]-1}`],['gold',`s.gold=${gold[g]-1}`],['cores',`s.cores=${cores[g]-1}`],['combat running','s.running=true']];
  if(g===0)blockers.push(['specialization base stat',`s.items[0].stats[${JSON.stringify(identity)}]=11`]);
  if(g===1)blockers.push(['identity missing','delete s.items[0].identity']);
  if(g===2)blockers.push(['base Attack, refined points excluded','s.items[0].stats.Attack=89;s.items[0].refinement.Attack=100'],['specialization base stat',`s.items[0].stats[${JSON.stringify(identity)}]=59`],['prior trait missing','delete s.items[0].traits[2]']);
  if(g===3)blockers.push(['lifetime floor', 's.prestige.lifetime=59;s.cleared=0'],['specialization base stat',`s.items[0].stats[${JSON.stringify(identity)}]=99`],['prior trait missing','delete s.items[0].traits[3]']);
  for(const [why,mut] of blockers){ev('s='+JSON.stringify(pre)+';'+mut);const before=c.obj('s');let result=ev('evolve('+j+')');check(label+' rejects '+why,result===false&&same(c.obj('s'),before));}
  ev('s='+JSON.stringify(pre)+';evolutionChoice="Heal"');
  let ok=ev('evolve('+j+')'),after=c.obj('s'),w=after.items[0],id=key(f,identity,g+1),n=nodes.get(id);
  check(label+' actual evolution and exact costs',ok===true&&w.grade===g+1&&w.level===0&&w.xp===0&&after.gold===pre.gold-gold[g]&&after.cores===pre.cores-cores[g]&&w.name===n.legacy_runtime_name&&w.identity===identity);
  check(label+' preserves item stats, natural, SP, mastery, refinement, lock, legacy special, active ability and equipment order',same(w.stats,weapon.stats)&&same(w.natural,weapon.natural)&&w.sp===weapon.sp&&same(w.mastery,weapon.mastery)&&same(w.refinement,weapon.refinement)&&w.locked===weapon.locked&&w.special===weapon.special&&same(w.active,weapon.active)&&same(after.equipped,pre.equipped));
  check(label+' selected ability increments within cap; traits remain independent of identity',w.abilities.Heal===Math.min(g+2,weapon.abilities.Heal+1)&&w.fusionProgress.Heal===0&&(g===0?!w.traits:w.traits[g+1]===j&&Object.entries(weapon.traits||{}).every(([grade,value])=>w.traits[grade]===value)));
  observed.set(id,w.name);
  console.log('EVOLUTION '+JSON.stringify({id,name:w.name,level:levels[g],gold:gold[g],cores:cores[g],sp_left:w.sp,spec:w.stats[identity],attack:w.stats.Attack||0,trait:g===0?null:j}));
 }
 // Legacy trait action cannot promote Unique; valid grade5 may be imported.
 let pre=c.obj('s');check(f+' '+identity+' legacy trait action cannot promote Unique',ev('evolve(0)')===false&&same(c.obj('s'),pre));
 check(f+' '+identity+' valid grade5 save accepted by current schema',ev('(()=>{let x=JSON.parse(JSON.stringify(s));x.items[0].grade=5;return validImportStructure(x)})()'));
}
check('All 39 historical playable forms observed from actual fresh/evolve paths',observed.size===39&&atlas.nodes.filter(n=>n.grade<=4).every(n=>observed.get(n.id)===n.legacy_runtime_name));
check('21 distinct observed stored item names',new Set(observed.values()).size===21);
// Safe catalog resolver: family + grade + explicit valid identity only; do not alter game data.
// Current runtime migrateIdentity can resolve historical names first; this helper never infers from labels.
function resolve(i){if(i?.cat!=='weapon'||!F.includes(i.family)||!Number.isInteger(i.grade)||i.grade<0||i.grade>4||i.identityPending)return null;if(i.grade>0&&!I.includes(i.identity))return null;return key(i.family,i.identity,i.grade)}
for(const n of atlas.nodes){let i={cat:'weapon',family:n.family,grade:n.grade,identity:n.identity,name:n.display_name_proposed};let was=copy(i);check(n.id+' legacy reference resolver '+(n.grade<=4?'active':'future inactive'),resolve(i)===(n.grade<=4?n.id:null)&&same(i,was))}
for(const n of atlas.nodes.filter(n=>n.grade>=1&&n.grade<=4)){
 const historical={cat:'weapon',family:n.family,grade:n.grade,name:n.legacy_runtime_name};
 ev('var legacy='+JSON.stringify(historical)+';migrateIdentity(legacy)');
 let migrated=c.obj('legacy');check(n.id+' exact historical name migration',migrated.name===historical.name&&migrated.identity===n.identity&&resolve(migrated)===n.id);
}
const malformed=[
 {cat:'weapon',family:'Sword',grade:2,name:'Unknown Weapon'},
 {cat:'weapon',family:'Hammer',grade:3,identity:'Smash',identityPending:true,name:'Greater Ironbreaker'},
 {cat:'weapon',family:'Unknown',grade:1,identity:'Smash'},
 {cat:'weapon',family:'Sword',grade:2,identity:'Flame'},
 {cat:'weapon',family:'Sword',grade:2.5,identity:'Smash'},
 {cat:'armor',family:'Sword',grade:2,identity:'Smash'}
];
check('Unresolved legacy, pending identity, unknown family, invalid identity/grade and wrong category do not resolve',malformed.every(i=>resolve(i)===null));
ev('var unknownLegacy={cat:"weapon",family:"Sword",grade:3,name:"Unknown Weapon"};migrateIdentity(unknownLegacy)');
check('Unknown legacy name remains pending (no invented identity)',ev('unknownLegacy.identityPending===true&&!unknownLegacy.identity'));
ev('var crossFamily={cat:"weapon",family:"Hammer",grade:1,name:"Ironblade"};migrateIdentity(crossFamily)');
console.log('OBSERVATION current cross-family legacy-name result: '+JSON.stringify(c.obj('crossFamily')));
ev('var ambiguous={cat:"weapon",family:"Sword",grade:2,name:"Ironblade Spiritblade"};migrateIdentity(ambiguous)');
console.log('OBSERVATION current ambiguous legacy-name result: '+JSON.stringify(c.obj('ambiguous')));
for(let g=0;g<=4;g++){
 let n={grade:g, rarity:G[g],next:g<4?G[g+1]:null,development_only:false};
 if(g<4)Object.assign(n,{min_level:levels[g],gold:gold[g],cores:cores[g],min_base_specialization:[12,null,60,100][g],min_base_attack:g===2?90:null,min_lifetime_floor:g===3?60:null,identity_required:g>0,prior_traits_required:g>=2,choose_permanent_identity:g===0,choose_trait_grade:g===0?null:g+1,reset_level_xp:true});
 gates.push(n);
}
const registry={schema:1,status:'reconciled_design_only_not_runtime',sources:{runtime_blob:blob(bytes),runtime_sha256:sha(bytes),atlas_blob:blob(atlasBytes),atlas_sha256:sha(atlasBytes),presentation_source_blob:presentation.source_blob},grades:G,implemented_max_grade:4,families,grade_mechanics:stats,evolution_gates:gates,independent_weapon_traits:traits,identification:{key:'weapon.<family lower>.<identity lower or base>.gNN',derive_from:['family','grade','permanent identity'],stored_names_not_unique:true,unresolved_legacy:'no identity mapping until explicit legitimate migration or player selection',proposed_names:'secondary labels only; do not rewrite existing saves'},nodes:atlas.nodes.map(n=>({id:n.id,parent_id:n.parent_id,family:n.family,identity:n.identity,grade:n.grade,rarity:n.rarity,mechanics_status:n.grade<=4?'implemented_verified_path':'future_proposal_unimplemented',runtime_name:observed.get(n.id)||null,proposed_display_name:n.display_name_proposed,presentation_asset_path:n.asset_game,presentation_mapping_in_unreleased_candidate:!!presentation.mapping[n.id],numerical_mechanics:n.grade<=4?'grade_mechanics reference':null}))};
if(!failed)fs.writeFileSync(outPath,JSON.stringify(registry,null,2)+'\n');
console.log('Summary: '+passed+' passed, '+failed+' failed.');process.exitCode=failed?1:0;
