'use strict';
// Read-only bridge against the actual A4a/b isolated account contract.
// No new key/version, no imports into a current account, no higher Tier grant.
const Account=require('../growth-spectrum-foundation/account.cjs'),S=require('../growth-spectrum-foundation/spectrum.cjs');
function inspect(account){
 Account.validate(account);
 if(account.fixture===true||account.items.some(i=>i.inheritance!==undefined||i.legacy!==undefined))throw Error('Fixture inheritance data is not a live save feature');
 const weapons=account.items.flatMap((i,index)=>i.cat==='weapon'?[{index,name:i.name,family:i.family,generation:S.generation(i),grade:i.grade,level:i.level,locked:!!i.locked,equipped:account.equipped.includes(index)}]:[]);
 return {status:'read-only-preflight',grantEnabled:false,paused:!account.running,
  higherGenerationAvailable:weapons.some(i=>i.generation>1),
  possibleLowerTierDonors:weapons.filter(i=>!i.locked&&!i.equipped).map(i=>({...i,status:'no eligible higher Tier recipient'})),
  currentWeapons:weapons.length,blocker:'Actual Tier II–IV acquisition and inheritance activation are not implemented. No weapon consumed or altered.'};
}
module.exports={inspect};
