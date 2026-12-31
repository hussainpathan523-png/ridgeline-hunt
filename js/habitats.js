// Species IDs follow the reserve catalogue. S is the snow belt above the rocky alpine zone.
const habitats=(()=>{
 const groups={
  F:[0,1,2,3,4,5,6,7,8,12,13,25,30,32,38,41,42,48,49,50,51,55,58,59,60,61,62,66,67,68,69,70,72,74,75,77,78,79,89,90,92,95,96,99,102,103,104,105,109,110,112],
  G:[14,15,16,17,18,19,20,21,22,23,24,28,31,33,34,35,36,37,39,40,41,43,50,52,53,54,56,57,64,65,70,71,73,76,80,81,82,86,90,91,93,94,97,98,100,101,103,108,115],
  M:[9,12,27,28,30,38,49,66,69,73,83,84,85,87,89,99,102,113,116],
  A:[1,8,10,11,13,26,34,44,45,46,47,48,58,60,67,75,77,88,92,96,100,104,106,111,114],
  S:[10,11,26,29,42,48,63,88,92,104,106,107,109]
 };
 const pools={},homes=new WeakMap();
 for(const [key,ids] of Object.entries(groups)){
  pools[key]=tiers.map(list=>list.filter(s=>ids.includes(s.id)));
  for(const i of ids){const s=species[i];s.zones=(s.zones||'')+key}
 }
 for(const s of species){
  if(!s.zones)throw Error('Missing range for '+s.name);
  const factor=s.t===3?1.2:s.t===2?1.35:s.f==='hare'?1.5:s.defensive||s.hp>=145?1.85:2.55;
  s.hp=Math.ceil(s.hp*factor)
 }
 function zone(x,z,h=ground(x,z)){
  if(h>=145)return 'S';
  return {'Marsh':'M','Alpine':'A','Grassland':'G','Pine forest':'F'}[biome(x,z,h)]
 }
 function fits(s,x,z){
  const h=ground(x,z);
  return h>=.08&&abs(x)<1996&&abs(z)<1996&&s.zones.includes(zone(x,z,h))
 }
 function register(a,s){
  homes.set(a,{x:a.x,z:a.z,r:s.t===3?205:s.t?155:s.h<.7?43:s.defensive?108:91})
 }
 function allows(a,s,x,z){
  const home=homes.get(a);
  return !home||hypot(x-home.x,z-home.z)<=home.r&&fits(s,x,z)
 }
 function guide(a,s){
  const home=homes.get(a);if(!home||a.speed<=0)return;
  let range=dist(a,home),ahead=clamp(a.speed*.75,2,13);
  if(allows(a,s,a.x+sin(a.yaw)*ahead,a.z+cos(a.yaw)*ahead))return;
  const turn=bearing(a,home),prefer=wrapped(turn-a.yaw)>0?1:-1;
  for(const delta of [.58,-.58,1.18,-1.18,1.78,-1.78,2.55,-2.55,pi]){
   let dir=a.yaw+delta*prefer;
   if(allows(a,s,a.x+sin(dir)*ahead,a.z+cos(dir)*ahead)){a.yaw=dir;return}
  }
  a.yaw=range>.5?turn:a.yaw+pi
 }
 return {pools,zone,fits,register,allows,guide}
})();
