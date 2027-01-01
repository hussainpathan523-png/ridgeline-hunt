// Host owns vehicle motion, damage and seat allocation. Local -Z is forward.
const rigs=[
 {name:'Safari Jeep',x:-6,z:-21,hp:480,max:25,acc:9,turn:1.37,track:.94,base:1.37,r:.47,eye:1.96,seats:[[-.46,.04],[.46,.04],[-.46,1.04],[.46,1.04]]},
 {name:'Dirt bike',x:-2.4,z:-21,hp:145,max:42,acc:17,turn:2.55,track:0,base:.84,r:.36,eye:1.62,seats:[[0,.18]]},
 {name:'Dune buggy',x:5.7,z:-21,hp:295,max:34,acc:13,turn:1.87,track:1,base:1.15,r:.45,eye:1.53,seats:[[-.41,.16],[.41,.16]]}
];
function newRig(c,id){return {...motion(ground(c.x,c.z)),spring:0,springV:0,hitTimer:0,id,x:c.x,z:c.z,y:ground(c.x,c.z),yaw:0,roll:0,pitch:0,steer:0,v:0,spin:0,hp:c.hp,repair:0,idle:0,seats:c.seats.map(()=>null)}}
let fleet=rigs.map(newRig);
const mounted=p=>p&&p.ride>=0,driver=p=>mounted(p)&&p.seat===0;
function nearestRig(p){return fleet.filter(v=>dist(p,v)<(v.id===1?2.8:3.55)).sort((a,b)=>dist(p,a)-dist(p,b))[0]}
function rigPoint(v,x,z){return {x:v.x+x*cos(v.yaw)+z*sin(v.yaw),z:v.z-x*sin(v.yaw)+z*cos(v.yaw)}}
function placeRider(p,v){let a=rigPoint(v,...rigs[v.id].seats[p.seat]);p.x=a.x;p.z=a.z;p.y=v.y+v.spring+rigs[v.id].eye-1.66;p.vy=v.vy;p.onGround=v.onGround;p.highestAirY=p.y;p.netPeak=p.y}
function dismount(p){
 if(!mounted(p))return;
 let v=fleet[p.ride],seat=p.seat,c=rigs[v.id];v.seats[seat]=null;
 let exit=rigPoint(v,(seat%2?1:-1)*(c.track+1.3),c.seats[seat][1]);
 p.x=clamp(exit.x,-1997,1997);p.z=clamp(exit.z,-1997,1997);p.y=max(v.y+.6,ground(p.x,p.z));Object.assign(p,motion(p.y),{onGround:false,vy:v.vy,carryX:-sin(v.yaw)*v.v*.66,carryZ:-cos(v.yaw)*v.v*.66,netPeak:p.y});
 Object.assign(p,{ride:-1,seat:-1,yaw:v.yaw+p.yaw,throttle:0,steering:0,epoch:p.epoch+1});
 if(!seat&&v.hp>0){
 let i=v.seats.findIndex(Boolean);
 if(i>0){let next=players[v.seats[i]];v.seats[0]=next.id;v.seats[i]=null;next.seat=0;next.epoch++;placeRider(next,v);tell(next,'You are driving • '+c.name)}}
}
function toggleRig(p){
 if(mounted(p))return dismount(p);
 let v=nearestRig(p);if(!v)return tell(p,'Move closer to a vehicle');
 if(v.hp<=0)return tell(p,'Repairing • '+Math.ceil(v.repair)+' s');
 let seat=v.seats.indexOf(null);if(seat<0)return tell(p,'All seats occupied');
 v.seats[seat]=p.id;v.idle=0;
 Object.assign(p,{ride:v.id,seat,yaw:0,pitch:v.id===1?-.245:-.16,channel:0,reload:0,walking:false,sprint:false,prone:false,crouch:false,steering:0,throttle:0,epoch:p.epoch+1});
 placeRider(p,v);tell(p,rigs[v.id].name+(seat?' • Passenger':' • Driver'));
}
function ramRig(v,damage){
 if(v.hp<=0)return;
 v.hp=max(0,v.hp-damage);v.springV+=2;v.v*=.6;
 for(let id of [...v.seats])if(id){let p=players[id];p.hurt=4;tell(p,v.hp?'Impact • vehicle −'+damage+' HP':'Vehicle disabled • returning to garage in 20 s');if(!v.hp)dismount(p)}
 if(!v.hp){v.repair=20;v.v=0}
}
function advanceRig(v,dt){
 let c=rigs[v.id],p=players[v.seats[0]];
 if(v.repair){v.repair-=dt;if(v.repair<=0)Object.assign(v,newRig(c,v.id));return}
 if(!p){v.idle+=dt;if(v.idle>90&&dist(v,c)>6&&!active().some(a=>dist(a,v)<45)){Object.assign(v,newRig(c,v.id));return}}
 let steer=p?.steering||0,gas=p?.throttle||0;
 v.steer=mix(v.steer,steer,1-Math.exp(-9*dt));
 let brake=gas*v.v<0,force=gas*(brake?25:c.acc),drag=gas?.09:p?1.35:3.8;
 let grip=v.onGround;
 if(grip){
  v.v=clamp(v.v+(force-drag*v.v-(gas?sin(v.pitch)*7:0))*dt,-c.max*.36,c.max);
  if(!gas&&abs(v.v)<.06)v.v=0;
  v.yaw-=v.steer*c.turn*clamp(v.v/6,-1,1)*dt/(1+.025*abs(v.v))}
 let q=stepBody(v,-sin(v.yaw)*v.v,-cos(v.yaw)*v.v,dt,'car',c.track+(v.id===1?.35:.18),c.eye+.24);
 v.hitTimer=max(0,v.hitTimer-dt);
 if(q.hit){
  let impact=q.impact/dt;
  if(impact>8&&!v.hitTimer){
   v.hitTimer=.7;v.v*=-.27;ramRig(v,clamp(Math.round(impact*.55),5,20));
   if(v.repair)return
  }else if(impact>abs(v.v)*.72)v.v*=.54
 }
 v.spin-=v.v*dt/c.r;
 let n=getTerrainNormal(v.x,v.z),k=1-Math.exp(-dt*(v.id===2?13:9));
 let pitch=v.onGround?atan2(n.x*sin(v.yaw)+n.z*cos(v.yaw),n.y):clamp(atan2(v.vy,max(7,abs(v.v)))*Math.sign(v.v),-.62,.65);
 v.pitch=mix(v.pitch,clamp(pitch,-.78,.78),k);
 let bank=v.onGround?atan2(-n.x*cos(v.yaw)+n.z*sin(v.yaw),n.y)-v.steer*min(1,abs(v.v)/13)*(v.id===1?.42:-.055):0;
 v.roll=mix(v.roll,clamp(bank,-.64,.64),k);
 let rest=v.onGround?sin(v.spin*1.6)*min(.035,abs(v.v)*.002):.045;
 v.springV+=((rest-v.spring)*(v.id===2?112:176)-v.springV*(v.id===2?13:21))*dt;
 v.spring=clamp(v.spring+v.springV*dt,-.2,.18);
 for(let id of v.seats)if(id)placeRider(players[id],v)
}
function updateFleet(dt){let n=Math.ceil(dt/.016);for(let j=0;j<n;j++)for(let v of fleet)advanceRig(v,dt/n)}
function provoke(a,p){
 let s=species[a.s];if(!s.defensive){if(!s.t){a.away=bearing(p,a);a.panic=6;a.state='flee'}return}
 if(a.foe!==p.id){tell(p,s.name+' • charging!');animalCall(a)}
 a.foe=p.id;a.foeLife=p.deaths||0;a.state='charge';a.panic=0;a.warn=0;a.alert=max(175,dist(a,p)+30)
}
function animalCall(a){let msg={call:[a.x,a.z]};broadcast(msg);roar(a.x,a.z)}
function defend(a,s,ps,dt){
 let foe=players[a.foe];a.panic=0;
 if(!foe?.online||dist(foe,a)>a.alert||(foe.deaths||0)!==a.foeLife){a.foe=null;foe=null}
 if(!foe){
  a.quiet=(a.quiet||0)-dt;a.warn=(a.warn||0)-dt;
  if(a.quiet<=0)for(let p of ps)if(!mounted(p)&&p.sprint&&dist(p,a)<2.4+s.h*.74&&cos(bearing(p,a)-p.yaw-pi)>.5){
   a.warn=1.05;a.quiet=6;a.yaw=bearing(a,p);animalCall(a);tell(p,s.name+' • warning stomp');break}
  if(a.warn>0){a.speed=0;a.state='warn';return true}
  return false
 }
 let v=mounted(foe)?fleet[foe.ride]:null,target=v||foe,d=dist(a,target),reach=s.h*.94+(v?1.55:.67),delta=wrapped(bearing(a,target)-a.yaw);
 a.alert=min(a.alert,max(175,d+30));a.state='charge';a.yaw+=clamp(delta,-dt*5,dt*5);
 let speed=clamp(s.v*1.84,13,s.t===2?31:21);a.speed=min(speed,max(0,(d-reach*.79)/dt))*max(0,cos(delta));
 if(s.t===2){a.focus=foe.id;if(d<=reach+.25&&abs(delta)<1.2)epicCombo(a,foe,d)}
 else if(d<=reach+.25&&a.cool<=0&&abs(delta)<1.2&&!safe(foe)){
  a.cool=1.42;animalCall(a);if(v)ramRig(v,Math.round(54+s.h*17));else hurt(foe,Math.round(29+s.h*7))}
 return true
}
