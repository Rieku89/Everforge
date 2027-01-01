// Trial only: keep the current weapon name, branch and existing traits.
function rarityTrialReady(i){
 const r=RarityTrial.get(i?.grade+1);
 return !!r&&!s.running&&!storageBlocked&&!importing&&i.cat==='weapon'&&RarityTrial.valid(i,EquipmentRegistry,Trial)&&!!i.identity&&traitReady(i)&&i.level>=r.requiredLevel&&stat(i,'Attack')>=r.requiredAttack&&gradeRequirementMet(i,r.requiredDiscipline)&&s.gold>=r.gold&&s.cores>=r.cores;
}
function advanceRarityTrial(){
 const i=s.items[s.selected],r=RarityTrial.get(i?.grade+1);
 if(!rarityTrialReady(i))return false;
 return checkpointChange(()=>{initNatural(i);s.gold-=r.gold;s.cores-=r.cores;i.grade=r.grade;i.rarityTrial=true;i.level=0;i.xp=0;evolutionUpgrade(i);
 log(i.name+' reached '+r.rarity+' (trial)')});
}
function rarityTrialUI(i){
 if(i.cat!=='weapon'||i.grade<4)return '';
 const r=RarityTrial.get(i.grade+1);
 if(!r)return '<div class="ability"><b>Deity trial cap</b><small class="block">Deity tempering and higher Tier acquisition are not implemented.</small></div>';
 return '<div class="ability"><b>Temporary '+safe(r.rarity)+' playtest</b><p>+'+r.requiredLevel+' · Attack '+r.requiredAttack+' · '+safe(gradeRequirementText(i,r.requiredDiscipline))+' · '+fmt(r.gold)+'g · '+fmt(r.cores)+' cores</p><small class="block">New stat cap '+fmt(r.statCap)+' · level cap +'+r.levelCap+'. Same Tier, name and identity. No new trait. Temporary balance only.</small><button '+(rarityTrialReady(i)?'':'disabled')+' onclick="if(confirm(\'Advance this weapon with temporary playtest balance?\'))advanceRarityTrial()">Trial advance</button></div>';
}
