'use strict';
// Alpha foundation only. Never replace the legacy combat cap or reinterpret a save.
const raw = require('./registry.json');
const WORLD = Object.freeze({ realms:4, biomesPerRealm:5, floorsPerBiome:200, floorsPerRegion:100, floorsPerRealm:1000, maxFloor:4000 });
const LEGACY = Object.freeze(['Verdant Hollow','Ironroot Mines','Ashen Barrens','Frostveil Ruins','Hollow Citadel','Glasswaste','Stormvault','Umbral Fens','Astral Foundry','Shattered Expanse']);
const biomes = Object.freeze(raw.biomes.map(b=>Object.freeze({...b, regions:Object.freeze(b.regions.map(r=>Object.freeze({...r})))})));
function validFloor(f,max) {
  if (!Number.isSafeInteger(f) || f<1 || f>max) throw new RangeError('Floor outside topology');
}
function getMilestone(f) {
  validFloor(f,WORLD.maxFloor);
  if (f % WORLD.floorsPerRealm === 0) return 'realm-guardian';
  if (f % WORLD.floorsPerBiome === 0) return 'biome-guardian';
  if (f % 100 === 0) return 'major-boss';
  if (f % 50 === 0) return 'elite';
  if (f % 10 === 0) return 'miniboss';
  return 'regular';
}
function getFloor(f) {
  validFloor(f,WORLD.maxFloor);
  const biome=biomes[Math.floor((f-1)/WORLD.floorsPerBiome)];
  const region=biome.regions[Math.floor((f-biome.first)/WORLD.floorsPerRegion)];
  return Object.freeze({floor:f,realm:biome.realm,realmFloor:(f-1)%WORLD.floorsPerRealm+1,
    biome:biome.name,biomeId:biome.id,biomeFloor:f-biome.first+1,
    region:region.id,regionName:region.name,regionFloor:f-region.first+1,
    regionId:biome.id+'-'+region.id,milestone:getMilestone(f)});
}
// Historical topology, deliberately independent of planned floor identity.
function getLegacyFloor(f) {
  validFloor(f,200);
  const i=Math.floor((f-1)/20);
  return Object.freeze({floor:f,biome:LEGACY[i],biomeIndex:i+1,biomeFloor:(f-1)%20+1});
}
module.exports={WORLD,biomes,getFloor,getMilestone,getLegacyFloor};
