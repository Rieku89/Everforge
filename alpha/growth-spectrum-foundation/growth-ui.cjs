function selectGrowthFocus(focus){
 const i=s.items[s.selected];
 if(s.running||storageBlocked||importing||i?.cat!=='weapon'||!Growth.validFocus(focus))return false;
 return checkpointChange(()=>{initNatural(i);i.growthTrial={focus,step:i.growthTrial?.step??0}});
}
function naturalWeaponGain(i){
 initNatural(i);
 if(!i.growthTrial||i.growthTrial.focus==='standard'){
  if(stat(i,'Attack')<cap(i)){i.stats.Attack=stat(i,'Attack')+1;i.natural.Attack=(i.natural.Attack||0)+1}
  return;
 }
 const plan=Growth.plan(i,cap(i));i.growthTrial.step=plan.next;
 if(plan.key){i.stats[plan.key]=stat(i,plan.key)+1;i.natural[plan.key]=(i.natural[plan.key]||0)+1}
}
function growthUI(i){
 if(i.cat!=='weapon')return '';
 const focus=i.growthTrial?.focus||'standard',labels={standard:'Standard (+1 Attack)',balanced:'Balanced',attack:'Attack focus',discipline:'Discipline focus'};
 const counts=Growth.counts(i,focus);
 return '<div class="ability"><h3>Natural growth</h3><small class="block">Optional playtest focus. One natural stat point per earned level; no retroactive stat change or SP cost.</small><p>80-level profile: '+Object.entries(counts).map(([k,v])=>safe(k)+' '+v).join(' · ')+'</p><div class="tabs">'+Growth.focuses.map(f=>'<button aria-pressed="'+(focus===f)+'" '+(s.running?'disabled':'')+' onclick="selectGrowthFocus(\''+f+'\')">'+labels[f]+'</button>').join('')+'</div><small class="block">Natural points: '+Object.entries(i.natural||{}).map(([k,v])=>safe(k)+' '+v).join(' · ')+'</small></div>'
}
