// Terrain contact uses the exact triangle used by ground(), not a smoothed render normal.
const GRAVITY=-25,gradeLimit=Math.SQRT1_2;
function getTerrainNormal(x,z){
 let u=clamp((x+2000)/8,0,N-.001),v=clamp((z+2000)/8,0,N-.001),i=floor(u)+floor(v)*(N+1),h=heights;
 return (u%1+v%1<=1?V(h[i]-h[i+1],8,h[i]-h[i+N+1]):V(h[i+N+1]-h[i+N+2],8,h[i+1]-h[i+N+2])).normalize()
}
function motion(y){return {vy:0,onGround:true,highestAirY:y,slideX:0,slideZ:0,carryX:0,carryZ:0,rise:0}}
const worldCells=new Map(),keyAt=(i,j)=>i*1024+j;
function collider(x,z,r,base,height,kind,depth=0,angle=0){
 let a={x,z,r,base,top:base+height,kind,depth,c:cos(angle),s:sin(angle)};
 let k=keyAt(floor(x/12),floor(z/12));if(!worldCells.has(k))worldCells.set(k,[]);worldCells.get(k).push(a)
}
for(let {x,z,h,type,s,a} of props){
 if(type<.72)collider(x,z,type<.64?(6+s*11)*.019:.4,h-1,type<.64?7+s*9:7,'tree');
 else if(type<.84)collider(x,z,.87+2.69*s,h-1,.81+2*s,'rock',.63+s*1.86,a);
 else if(type>=.97)collider(x,z,.25,h-.1,.65,'log',2,0)
}
for(let j of [-1,1]){
 collider(j*9,-4,2.34,10,3.05,'tent',2.55,-j*.65);
 collider(j*8,-17,.22,10,3.52,'gate');collider(j*9.75,-17,1.78,10,1.27,'rail',.11)
}
collider(4,0,1.5,10,3,'board',.2);collider(-3,1,1.3,10,1.04,'fire');
function contact(x,z,r,y,h,a){
 if(y>=a.top||y+h<a.base)return null;
 let dx=x-a.x,dz=z-a.z;
 if(a.depth){
  let u=dx*a.c-dz*a.s,w=dx*a.s+dz*a.c;
  let du=u-clamp(u,-a.r,a.r),dw=w-clamp(w,-a.depth,a.depth);
  if(du===0&&dw===0){
   let m=a.r-abs(u),n=a.depth-abs(w);r+=min(m,n)+1;
   if(m<n)du=u<0?-1:1;else dw=w<0?-1:1}
  dx=du*a.c+dw*a.s;dz=dw*a.c-du*a.s
 }else r+=a.r;
 let d2=dx*dx+dz*dz;if(d2>=r*r)return null;
 let d=sqrt(d2);return {nx:d?dx/d:1,nz:d?dz/d:0,push:r-d+.0001}
}
// Short substeps and iterative contact projection keep tangential motion along walls.
function resolveWorld(e,x,z,r,height,vehicle){
 let impact=0,hit=false,dx=x-e.x,dz=z-e.z;
 let reach=vehicle?[0,rigs[e.id].base*.84,-rigs[e.id].base*.84]:[0];
 for(let pass=0;pass<3;pass++){
  let changed=false;
  for(let offset of reach){
   let px=x+sin(e.yaw)*offset,pz=z+cos(e.yaw)*offset,i=floor(px/12),j=floor(pz/12);
   for(let m=i-1;m<=i+1;m++)for(let n=j-1;n<=j+1;n++){
    let items=worldCells.get(keyAt(m,n));if(!items)continue;
    for(let a of items){
     let c=contact(px,pz,r,e.y,height,a);if(!c)continue;
     let sx=c.nx*c.push,sz=c.nz*c.push;px+=sx;pz+=sz;x+=sx;z+=sz;hit=changed=true;
     impact=max(impact,-dx*c.nx-dz*c.nz)
    }
   }
  }
  if(!changed)break
 }
 return {x,z,hit,impact}
}
function fallDamage(drop){return drop<4?0:drop<=12?Math.round(10+(drop-4)*15/8):50}
let shake=0;
function landingFX(damage){
 shake=max(shake,damage*.011);note('Hard landing  −'+damage+' HP',1.5);
 if(!audioCtx)return;
 let t=audioCtx.currentTime,g=audioCtx.createGain(),filter=audioCtx.createBiquadFilter();filter.frequency.value=480;filter.connect(g).connect(audioCtx.destination);
 g.gain.setValueAtTime(.001,t);g.gain.linearRampToValueAtTime(.18,t+.025);g.gain.exponentialRampToValueAtTime(.001,t+.38);
 for(let n of [134,138,71]){let o=audioCtx.createOscillator();o.type='sawtooth';o.frequency.setValueAtTime(n,t);o.frequency.exponentialRampToValueAtTime(n*.47,t+.32);o.connect(filter);o.start();o.stop(t+.4)}
}
function stepBody(e,vx,vz,dt,kind,r,h){
 let car=kind==='car',human=kind==='human',floorY=car?max(-.29,ground(e.x,e.z)):ground(e.x,e.z),n=getTerrainNormal(e.x,e.z),steep=n.y<gradeLimit-1e-7;
 let grounded=e.onGround&&e.y<=max(floorY,human?-.85:-1e4)+.01&&e.vy<=0;
 if(grounded&&steep&&!(car&&floorY<=0)){
  let along=vx*n.x+vz*n.z,k=n.x*n.x+n.z*n.z;
  if(along<0){vx-=along*n.x/k;vz-=along*n.z/k}
  e.slideX=(e.slideX+25*n.y*n.x*dt)*Math.exp(-.86*dt);
  e.slideZ=(e.slideZ+25*n.y*n.z*dt)*Math.exp(-.86*dt)
 }else if(grounded){e.slideX*=Math.exp(-12*dt);e.slideZ*=Math.exp(-12*dt)}
 vx+=e.slideX+e.carryX;vz+=e.slideZ+e.carryZ;
 let x=e.x+vx*dt,z=e.z+vz*dt,nd=getTerrainNormal(x,z);
 if(!(car&&floorY<=0)&&nd.y<gradeLimit-1e-7&&ground(x,z)>floorY&&e.y<=ground(x,z)+.15){
  let k=min(0,vx*nd.x+vz*nd.z)/(nd.x*nd.x+nd.z*nd.z);
  x-=k*nd.x*dt;z-=k*nd.z*dt
 }
 let q=resolveWorld(e,x,z,r,h,car);x=clamp(q.x,-1995,1995);z=clamp(q.z,-1995,1995);
 let b=ground(x,z);
 if(car&&!rigs[e.id].boat&&b<-.85&&b<ground(e.x,e.z)){
  // Project travel along the bank. The depth stop isn't a crash.
  const n=getTerrainNormal(x,z),k=n.x*n.x+n.z*n.z;
  const dot=k?min(0,((x-e.x)*n.x+(z-e.z)*n.z)/k):0;
  x-=n.x*dot;z-=n.z*dot;
  if(ground(x,z)<-.85){x=e.x;z=e.z}
  b=ground(x,z);q.shore=true
 }
 if((car&&(rigs[e.id].boat&&b>-.12||fleet.some(a=>!a.off&&a!==e&&hypot(x-a.x,z-a.z)<r+rigs[a.id].track+.83&&abs(e.y-a.y)<2&&hypot(x-a.x,z-a.z)<dist(e,a))))||
 (kind==='animal'&&(b<-.55||hypot(x,z)<18.3)&&e.state!=='down')){
  x=e.x;z=e.z;b=floorY;q.hit=true;q.impact=max(q.impact,hypot(vx,vz)*dt)
 }
 let level=car?max(-.29,b):human?max(b,-.85):b,grade=(level-(human?max(floorY,-.85):floorY))/dt;
 if(grounded){
  if(car&&e.rise>1.15&&e.rise-grade>.6&&abs(e.v)>6&&!q.hit){e.vy=min(20,e.rise);grounded=false}
  else if(grade<-.2&&grade>=e.rise-.9)e.vy=grade;
  else e.vy=0
 }
 e.x=x;e.z=z;e.highestAirY=max(e.highestAirY,e.y);
 e.y+=e.vy*dt+.5*GRAVITY*dt*dt;e.vy+=GRAVITY*dt;
 if(e.y<=level&&e.vy<=0){
  let drop=e.highestAirY-level;
  if(!grounded&&car)e.springV-=min(5,abs(e.vy)*.32);
  e.y=level;e.vy=0;e.onGround=true;e.highestAirY=level;
  e.rise=grounded?clamp(grade,-36,25):0;
  e.carryX=e.carryZ=0;
  if(human&&!grounded&&b>=-.85&&drop>=4){let damage=fallDamage(drop);landingFX(damage);
   if(role==='guest')command('land',drop);else hurt(e,damage,null,true)}
 }else{e.onGround=false;e.highestAirY=max(e.highestAirY,e.y)}
 return q
}
function moveFeet(p,x,z,dt){
 let n=Math.ceil(dt*90),epoch=p.epoch;
 for(let i=0;i<n&&p.epoch===epoch;i++)stepBody(p,x,z,dt/n,'human',.34,eyeHeight(p)+.16)
}
function moveWildlife(dt){
 for(let a of animals){
  if(a.state!=='down'&&!a.speed&&a.onGround&&!a.slideX&&!a.slideZ&&a.y===ground(a.x,a.z)&&getTerrainNormal(a.x,a.z).y>=gradeLimit)continue;
  if(a.state==='down'&&a.age>1.4&&a.onGround&&getTerrainNormal(a.x,a.z).y>=gradeLimit)continue;
  let s=species[a.s],dead=a.state==='down',push=dead?max(0,1-a.age/.7):0;
  if(!dead){ecology.steer(a,s,dt);habitats.guide(a,s)}
  let vx=dead?a.kx*push:sin(a.yaw)*a.speed,vz=dead?a.kz*push:cos(a.yaw)*a.speed;
  let n=Math.ceil(dt*max(30,a.speed*4)),blocked=false;
  for(let i=0;i<n;i++){
   let ox=a.x,oz=a.z,oy=a.y;
   if(stepBody(a,vx,vz,dt/n,'animal',clamp(.33*s.h,.2,1.36),1.52*s.h).hit)blocked=true;
   if(!dead&&!habitats.allows(a,s,a.x,a.z)){
    a.x=ox;a.z=oz;a.y=oy;a.slideX=a.slideZ=0;a.yaw+=pi;blocked=true;break
   }
  }
  if(blocked&&!dead&&a.speed>.1){a.avoid=.35;ecology.blocked(a)}
 }
}
