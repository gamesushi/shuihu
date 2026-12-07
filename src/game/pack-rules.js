export function createPackRules(RARITIES, weighted) {
const BASE_CARD_WEIGHTS=[1000,500,100,10,1];
// Pack kinds: themed anime shelves. Rare packs never hold N.
// two thirds N; the rest keep their usual proportions
const NAME_PACK_WEIGHTS=[2*BASE_CARD_WEIGHTS.slice(1).reduce((a,b)=>a+b,0),...BASE_CARD_WEIGHTS.slice(1)];
const PACK_KINDS={
  base:{name:'小当家原味包',groups:null,weights:BASE_CARD_WEIGHTS,lon:null},
  rare:{name:'天罡精选包',groups:null,weights:[0,500,100,10,1],lon:null},
  gold:{name:'三十六天罡包',groups:null,weights:[0,0,0,1,0],lon:null},
  past:{name:'梁山好汉包',groups:null,weights:NAME_PACK_WEIGHTS,lon:null,theme:{part:'主角'}},
  namesake:{name:'水浒恶人包',groups:null,weights:NAME_PACK_WEIGHTS,lon:null,theme:{part:'配角'}},
};
// Anime shelves replace country, era, gender and famous packs.
const SERIES={
  heat:'小当家水浒卡',
  isekai:'小当家水浒卡',
  fantasy:'小当家水浒卡',
  daily:'小当家水浒卡',
  sport:'小当家水浒卡',
  mystery:'小当家水浒卡',
  idol:'小当家水浒卡',
};
const RARE_WEIGHTS=[0,500,100,10,1];
const POP_WEIGHTS=[0,0,15,55,30];
function themeOf(spec){
  if(typeof spec==='string')return {series:new RegExp(SERIES[spec]||spec)};
  return spec;
}
function addPack(key,name,shelf,weights,accent,theme,famous){
  PACK_KINDS[key]={name,groups:null,weights,lon:null,shelf,accent,theme:themeOf(theme),famous};
}
for(const [key,name,accent,spec] of [
  ['heat','经典好汉包','#e23d2b','heat'],
  ['isekai','聚义包','#7c4dff','isekai'],
  ['fantasy','英雄包','#1f8f86','fantasy'],
  ['daily','童年包','#e07a9a','daily'],
  ['sport','武将包','#14b8a6','sport'],
  ['mystery','好汉包','#3d4a66',{group:'好汉',unowned:true}],
  ['idol','女将包','#ff4f8b','idol'],
  ['heroine','一丈青包','#e0558a',{female:true,part:'主角'}],
  ['hero','天罡男将包','#2456c8',{female:false,part:'主角'}],
  ['support','恶人传包','#6b7c75',{part:'配角'}],
]){
  addPack(key,name,'normal',BASE_CARD_WEIGHTS,accent,spec);
  addPack(key+'Rare','稀有'+name,'blue',RARE_WEIGHTS,accent,spec);
}
for(const [key,name,accent,spec] of [
  ['popHeat','人气好汉包','#e23d2b','heat'],
  ['popIsekai','人气聚义包','#7c4dff','isekai'],
  ['popHeroine','人气女将包','#e0558a',{female:true,part:'主角'}],
  ['popLead','人气天罡包','#e2a23a',{part:'主角'}],
]) addPack(key,name,'purple',POP_WEIGHTS,accent,spec);
PACK_KINDS.superRare={name:'水浒典藏包',groups:null,weights:[0,0,100,10,1],lon:null,shelf:'purple'};
PACK_KINDS.mega={name:'百单八将包',groups:null,weights:[0,500,100,10,1],lon:null,shelf:'purple'};
PACK_KINDS.rare.shelf='blue';
PACK_KINDS.gold.shelf='gold';
const FAMOUS_PACK_ODDS={regularTiers:[3],urChance:.35};
// Themed hero packs: every draw stays inside its star group. Villains are the only UR,
// so the tiangang pack uses the two tiers that actually exist among the 36 heavenly heroes.
PACK_KINDS.goldFamous={name:'天罡好汉包',groups:null,weights:[0,0,65,35,0],lon:null,shelf:'gold',accent:'#e2a23a',theme:{group:'天罡'}};
PACK_KINDS.disha={name:'地煞好汉包',groups:null,weights:[50,50,0,0,0],lon:null,shelf:'gold',accent:'#5a7d3c',theme:{group:'地煞'}};
const packKind=key=>PACK_KINDS[String(key).split(':')[0]]??PACK_KINDS.base;
const packCards=key=>Number(String(key).split(':')[1])||1;
function packTiers(key){
  const kind=packKind(key);
  return kind.famous?[...kind.famous.regularTiers,4].map(tier=>RARITIES[tier].key):
    kind.weights.flatMap((weight,tier)=>weight?[RARITIES[tier].key]:[]);
}
function rollCardTier(weights=BASE_CARD_WEIGHTS,rng=Math.random){
  return weighted(weights.map((weight,tier)=>[weight,tier]),rng);
}

return {BASE_CARD_WEIGHTS,NAME_PACK_WEIGHTS,PACK_KINDS,FAMOUS_PACK_ODDS,packKind,packCards,packTiers,rollCardTier};
}

export function createFamousDraw(HISTORICAL_TIERS, retiredHistoricalIds, birthGroup, snapshot) {
function famousPackPool(tiers,groups){
  const people=new Map();
  for(const tier of tiers)for(const [,{identity,start,span}] of HISTORICAL_TIERS[tier]){
    if(retiredHistoricalIds.has(identity.id)||groups&&!groups.includes(birthGroup(identity)))continue;
    if(!people.has(identity.id))people.set(identity.id,{identity,ages:[],months:0});
    const entry=people.get(identity.id);
    entry.ages.push({start,span});entry.months+=span;
  }
  return [...people.values()];
}
const FAMOUS_PACK_POOLS=new Map();
function drawFamousPack(kind,rng=Math.random){
  if(!FAMOUS_PACK_POOLS.has(kind)){
    FAMOUS_PACK_POOLS.set(kind,{
      ur:famousPackPool([4],kind.groups),
      regular:famousPackPool(kind.famous.regularTiers,kind.groups),
    });
  }
  const {ur,regular}=FAMOUS_PACK_POOLS.get(kind);
  const pool=rng()<kind.famous.urChance?ur:regular;
  // Choose a person first, then an age from that person's eligible age ranges.
  const {identity,ages,months}=pool[Math.floor(rng()*pool.length)];
  let offset=Math.floor(rng()*months);
  const stage=ages.find(({span})=>{
    if(offset<span)return true;
    offset-=span;return false;
  });
  return snapshot(identity,stage.start+offset);
}

return drawFamousPack;
}
