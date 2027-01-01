// Local-only steering memory. Don't send path nodes or object references in multiplayer snapshots.
const ecology=(()=>{
 const minds=new WeakMap(),enemy=new WeakMap();
 const radius=a=>clamp(species[a.s].h*(a.size||1)*.5,.19,2.1);
 const predator=s=>s.t===1||s.t===2&&!s.defensive;
 function follow(a,goal){
  let m=minds.get(a);
  if(!m){m={};minds.set(a,m)}
  if(goal!==m.goal){m.goal=goal;m.path=null;m.at=0}
 }
 function rally(a,p){
  for(const b of animals)if(b!==a&&b.s===a.s&&b.state!=='down'&&dist(a,b)<48){
   b.foe=p.id;b.foeLife=p.deaths||0;b.state='charge';b.panic=0;b.warn=0;b.alert=max(175,dist(b,p)+30)
  }
 }
 function retaliate(a,b,dt){
  if(b.state==='down'||dist(a,b)>60){enemy.delete(a);return false}
  follow(a,b);let d=dist(a,b),angle=bearing(a,b);
  a.yaw+=wrapped(angle-a.yaw)*min(1,dt*7);
  a.speed=species[a.s].v*1.45;a.state='charge';
  if(d<radius(a)+radius(b)+1.15){
   a.speed=0;a.state='attack';
   if(a.cool<=0){a.cool=1.3;animalCall(a);if((b.hp-=36+species[a.s].h*18)<=0)down(b,angle)}
  }
  return true
 }
 function counter(a,s,dt){
  const b=enemy.get(a);
  if(!b||a.foe||!s.defensive)return false;
  return retaliate(a,b,dt)
 }
 function bite(a,b){
  if((b.hp-=39*species[a.s].t)<=0){down(b,bearing(a,b));return}
  if(species[b.s].defensive||predator(species[b.s]))enemy.set(b,a)
  else{b.away=bearing(a,b);b.panic=4}
 }
 function rival(a){
  const r=enemy.get(a);
  return r&&r.state!=='down'&&dist(a,r)<35?r:null
 }
 function blocked(a){const m=minds.get(a);if(m?.goal){m.at=0;m.path=null}else a.yaw+=a.id%2?1.25:-1.25}
 // Bounded local A* on a metre grid. Route only if a direct approach is obstructed.
 function route(a,goal,r){
  const s=species[a.s],d=dist(a,goal),k=min(1,12/max(d,.1)),gx=(goal.x-a.x)*k,gz=(goal.z-a.z)*k;
  const cache=new Map(),tested=new Set(),cost=new Map();
  function clear(x,z){
   let id=(x+32)*64+z+32;
   if(cache.has(id))return cache.get(id);
   const X=a.x+x,Z=a.z+z,y=ground(X,Z);
   let ok=hypot(X,Z)>=18.3&&habitats.allows(a,s,X,Z)&&getTerrainNormal(X,Z).y>=gradeLimit;
   if(ok)ok=!resolveWorld({x:X,z:Z,y,yaw:0},X,Z,r+.13,1.52*s.h,false).hit;
   cache.set(id,ok);return ok
  }
  let best={x:0,z:0,g:0,f:0,h:hypot(gx,gz)},open=[best];
  for(let n=0;n<185&&open.length;n++){
   let j=0;for(let i=1;i<open.length;i++)if(open[i].f<open[j].f)j=i;
   let q=open[j];open[j]=open.at(-1);open.pop();
   const id=q.x*64+q.z;if(tested.has(id))continue;tested.add(id);
   if(q.h<best.h)best=q;
   if(q.h<.85)break;
   for(let u=-1;u<=1;u++)for(let v=-1;v<=1;v++){
    let x=q.x+u,z=q.z+v,key=x*64+z,g=q.g+(u*v?1.414:1);
    if(tested.has(key)||g>19||g>=(cost.get(key)??Infinity)||!clear(x,z))continue;
    if(u*v&&!clear(q.x,z)&&!clear(x,q.z))continue;
    cost.set(key,g);let h=hypot(gx-x,gz-z);open.push({x,z,g,h,f:g+1.16*h,prev:q})
   }
  }
  const path=[];
  for(let q=best;q.prev;q=q.prev)path.push({x:a.x+q.x,z:a.z+q.z});
  return path
 }
 function steer(a,s,dt){
  const m=minds.get(a);if(!m?.goal||a.speed<=0)return;
  const g=m.goal,r=clamp(.33*s.h,.2,1.36);
  if(day>=m.at){
   m.at=day+.29+(a.id%4)*.035;
   const d=dist(a,g),dir=bearing(a,g);
   m.path=null;
   for(let t=.48;t<min(d,4+a.speed*.23);t+=.58){
    let x=a.x+sin(dir)*t,z=a.z+cos(dir)*t;
    if(resolveWorld(a,x,z,r+.09,s.h*1.52,false).hit||!habitats.allows(a,s,x,z)){m.path=route(a,g,r);break}
   }
  }
  while(m.path?.length&&dist(a,m.path.at(-1))<.62)m.path.pop();
  if(m.path?.length){
   a.yaw=bearing(a,m.path.at(-1));
   a.speed=min(a.speed,1/max(.01,dt))
  }
 }
 function separate(){
  const cells=new Map(),all=animals.concat(reserve.wild());
  function push(a,dx,dz){
   const s=species[a.s],x=a.x+dx,z=a.z+dz;
   if(!habitats.allows(a,s,x,z)||hypot(x,z)<18.3||ground(x,z)<-.3)return;
   const q=resolveWorld(a,x,z,clamp(.33*s.h*(a.size||1),.14,1.36),s.h*1.52,false);
   if(!habitats.allows(a,s,q.x,q.z))return;
   a.x=q.x;a.z=q.z;if(a.onGround||a.youngWild)a.y=ground(q.x,q.z)
  }
  for(let a of all){
   if(a.state==='down')continue;
   const i=floor(a.x/5),j=floor(a.z/5),ra=radius(a);
   for(let u=i-1;u<=i+1;u++)for(let v=j-1;v<=j+1;v++){
    let group=cells.get(u*1024+v);if(!group)continue;
    for(let b of group){
     const rb=radius(b),d=dist(a,b),gap=ra+rb-d;
     if(gap<=0||abs(a.y-b.y)>ra+rb)continue;
     const dx=d?(a.x-b.x)/d:1,dz=d?(a.z-b.z)/d:0,f=rb/(ra+rb);
     push(a,dx*gap*f,dz*gap*f);push(b,-dx*gap*(1-f),-dz*gap*(1-f))
    }
   }
   const key=i*1024+j;if(!cells.has(key))cells.set(key,[]);cells.get(key).push(a)
  }
 }
 return {follow,rally,bite,counter,rival,steer,blocked,separate,radius,predator}
})();
