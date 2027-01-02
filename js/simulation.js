const HUNTER_HP=150,RESPAWN=3;
const weapons=[
// label, capacity, damage, speed, interval, reload, zoom, spread, pellets
['Bolt-action sniper',5,162,410,1.22,1.38,5,.0006,1],
['Semi-auto rifle',16,78,340,.23,1.12,2,.002,1],
['Pump shotgun',6,33,210,.87,1.54,1.6,.044,9],
['Compound bow',8,115,75,.84,.67,2,.003,1],
['Crossbow',1,157,106,.8,.98,3,.001,1],
['Heavy revolver',6,103,245,.45,1.09,1.7,.005,1],
['Hunting spear',1,132,38,.62,0,1.15,.02,1],
['Tranquilizer',7,83,128,.55,1.22,2.5,.002,1]];
$('kit').innerHTML=weapons.map((w,i)=>'<option value="'+i+'">'+w[0]+'</option>').join('');
const radius=p=>hypot(p.x,p.z),safe=p=>radius(p)<=18,dist=(a,b)=>hypot(a.x-b.x,a.z-b.z),random=Math.random,pick=a=>a[floor(random()*a.length)],wrapped=x=>atan2(sin(x),cos(x)),bearing=(p,a)=>atan2(a.x-p.x,a.z-p.z),active=()=>Object.values(players).filter(p=>p.online);
let playing=false,me='host',role='solo',players={},animals=[],loot=[],shots=[],serial=0,roomCode='',tick=0,dtAI=0,toastUntil=0;
const eyeHeight=p=>ground(p.x,p.z)<-1?1.66:p.prone?.49:p.crouch?1.04:1.66;
function slots(p){return [...new Set([p.primary,1,2,5,3])].slice(0,4)}
function player(id,name,kit){return {...motion(10),id,name,kit,ride:-1,seat:-1,steering:0,throttle:0,x:0,z:5,y:10,yaw:0,pitch:0,hp:HUNTER_HP,lesson:0,bank:0,earned:0,tags:[],records:[],book:{},grace:60,online:true,channel:0,hurt:0,prone:false,crouch:false,sprint:false,walking:false,shot:0,anim:0,ammo:weapons.map(w=>w[1]),reload:0,cd:0,camp:true,epoch:0}}
const selfP=()=>players[me];
function note(msg,t=3){if(msg?.impact){combatHUD.hit(msg);return}$('notice').textContent=msg;toastUntil=time+t}
function tell(p,msg){if(p.id===me)note(msg);else sendTo(p.id,{note:msg})}
function announce(msg){note(msg);broadcast({note:msg})}
function spawn(s,x,z){
 if(!habitats.fits(s,x,z)||getTerrainNormal(x,z).y<gradeLimit)return false;
 const a={...motion(ground(x,z)),y:ground(x,z),s:s.id,id:++serial,x,z,hp:s.hp,yaw:random()*tau,state:'graze',age:0,speed:0,panic:0,cool:0,seen:false};const roll=random();a.grade=roll<.008?3:roll<.025?2:roll<.15?1:0;habitats.register(a,s);animals.push(a);return true}
function populateWild(){
 let ps=active();animals=animals.filter(a=>a.state==='down'?a.age<240:ps.some(p=>dist(p,a)<355));
 for(let p of ps){
 let n=animals.filter(a=>dist(a,p)<290&&a.state!=='down').length;
 for(let i=0;i<96&&n<39;i++){
 let angle=random()*tau,r=65+random()*195,x=p.x+r*sin(angle),z=p.z+r*cos(angle);
 if(max(abs(x),abs(z))>1980||ground(x,z)<.1||ps.some(q=>hypot(q.x-x,q.z-z)<50))continue;
 let t=hypot(x,z)>1140&&random()<.39?(random()<.12?3:2):random()<.25?1:0,s=pick(habitats.pools[habitats.zone(x,z)][t]);
 for(let j=0;j<(t?1:3)&&n<39;j++){
  let xx=x+(j?random()*9:0),zz=z+(j?random()*9:0);
  if(spawn(s,xx,zz))n++
 }
 }}
 loot=loot.filter(l=>day-l.time<480)}
function sight(a,b){
 for(let j=1;j<6;j++){let k=j/6;if(ground(mix(a.x,b.x,k),mix(a.z,b.z,k))>mix(ground(a.x,a.z),ground(b.x,b.z),k)+1.15)return false}return true}
function down(a,yaw,live=false){a.state='down';a.foe=a.focus=null;a.windup=0;a.age=0;a.roll=0;a.spin=1.7;a.live=live;a.kx=sin(yaw)*3;a.kz=cos(yaw)*3;a.speed=0}
function ai(elapsed){
 let ps=active().filter(p=>!p.fallen);
 for(let a of animals){
 const dt=runtime.think(a,ps,elapsed);if(!dt)continue;
 a.age+=dt;a.cool-=dt;
 if(a.state==='down'){if(a.age<1.3){a.spin+=dt*9;a.roll+=a.spin*dt;if(a.roll>1.54){a.roll=1.54;a.spin*=-.25}}continue}
 let s=species[a.s],hunter=s.t===1||s.t===3||s.t===2&&['saber','bear','wolf','rex'].includes(s.f),target=null,best=Infinity;
 a.avoid=max(0,(a.avoid||0)-dt);
 if(s.t===3){bossMind(a,s,ps,dt);continue}
 a.focus=null;
 if(ecology.counter(a,s,dt))continue;
 if(s.defensive&&defend(a,s,ps,dt))continue;
 if(s.defensive)ecology.follow(a,null);
 if(!s.defensive)for(let p of ps){let d=dist(p,a);if(d<95&&s.t===3&&!a.seen){announce('Legend spotted • '+s.name);a.seen=true}
 if(mounted(p)&&hunter&&s.h<1.05)continue;
 if(safe(p)||d>best||d>90)continue;
 let angle=bearing(a,p),smell=cos(angle-wind)<-.55,range=s.t===2?80:(mounted(p)?48:p.prone?6:p.crouch?10:p.sprint?47:p.walking?28:18)+(smell?16:0)+(hunter?14:0);
 const quiet=!mounted(p)&&(p.crouch||p.prone);
 if(quiet)range=a.tracking===p.id?max(36,range):p.prone?15:20;
 if(d<range&&(quiet||s.t===2||d<10||p.sprint||smell||cos(angle-a.yaw)>-.38&&sight(a,p))){target=p;best=d}}
 a.panic-=dt;
 if(hunter&&(!target||best>19)){
 const rival=ecology.rival(a);
 if(rival){best=dist(a,rival);target=rival}
 else for(let b of animals){
  if(a===b||a.s===b.s||species[b.s].t===3||b.live||b.eaten||b.youngWild)continue;
  let d=dist(a,b);
  if(d<min(ecology.predator(species[b.s])?28:37,best)&&sight(a,b)){best=d;target=b}
 }}
 a.tracking=hunter&&target?.tags?target.id:null;
 ecology.follow(a,hunter?target:null);
 let speed=0,dir=a.yaw,state='graze';
 if(!hunter&&(target||a.panic>0)){if(target){a.away=bearing(a,target)+pi;a.panic=3}dir=a.away;speed=s.v;state='flee'}
 else if(hunter&&target){
 if(s.t===2&&target.tags)a.focus=target.id;dir=bearing(a,target);speed=s.v*(s.t===2?1.28:best>24?.56:1);state='stalk';
 if(best<(target.tags?(mounted(target)?3:1.75)+s.h*.56:ecology.radius(a)+ecology.radius(target)+.88)){speed=0;state='attack';
 if(target.state==='down'){state='eat';target.eat=(target.eat||0)+dt;if(target.eat>7)target.eaten=true}
 else if(s.t===2&&target.tags)epicCombo(a,target,best);
 else if(a.cool<=0){a.cool=1.4;if(mounted(target))ramRig(fleet[target.ride],Math.round(14+s.h*8));else if(target.tags)hurt(target,10+s.t*7);else ecology.bite(a,target)}}}
 else if(sin(day*.43+a.id)>-.18){state='walk';speed=s.v*.145;dir+=sin(day*.8+a.id)*dt*.7}
 a.state=state;a.speed=speed;a.yaw+=wrapped(dir-a.yaw)*min(1,dt*5);
 }}
function bank(p){if(!p.tags.length)return;let total=p.tags.reduce((a,b)=>a+b,0);p.bank+=total;if(p.lessonTag){p.lesson=3;p.lessonTag=false}
 for(const key of p.records){p.book[key]=(p.book[key]||0)+1}
 p.records=[];p.tags=[];tell(p,'Banked +'+total+' points')}
function camp(p){dismount(p);Object.assign(p,{...motion(10),x:0,z:5,y:10,hp:HUNTER_HP,grace:60,channel:0,camp:true,epoch:p.epoch+1});bank(p)}
function hurt(p,d,killer,fall=false){
 if(p.fallen||safe(p)&&!fall)return;p.hurt=4;p.channel=0;p.hp-=d;
 if(p.hp<=0){p.heat=0;p.ally=null;p.deaths=(p.deaths||0)+1;if(p.tags.length)loot.push({x:p.x,z:p.z,tags:p.tags,records:p.records,time:day});p.tags=[];p.records=[];p.lessonTag=false;
 dismount(p);
 Object.assign(p,{hp:0,fallen:RESPAWN,epoch:p.epoch+1,walking:false,sprint:false,reload:0,draw:0,channel:0,cd:0,vy:0,heat:0});
 announce(p.name+' fell to '+(killer?killer.name:fall?'a fall':'wildlife'))}}
function nearest(p){return [...loot,...animals.filter(a=>a.state==='down')].filter(a=>dist(a,p)<4.8).sort((a,b)=>dist(a,p)-dist(b,p))[0]}
function act(p,cmd,arg){
 if(p.fallen)return;
 if(cmd==='reserve')return reserve.action(p,arg);
 if(cmd==='companion'||cmd==='dose')return support.action(p,cmd,arg);
 if(cmd==='finish'){if(Number.isInteger(arg)&&catalog[arg])p.finish=arg;else p.finish=-1;return}
 if(cmd==='ride')return toggleRig(p);
 if(mounted(p))return;
 let i=p.kit,w=weapons[i];
 if(cmd==='land'&&Number.isFinite(arg)&&p.id!==me){let drop=min(arg,(p.netPeak??p.y)-p.y+.12);p.netPeak=p.y;if(drop>=4)hurt(p,fallDamage(drop),null,true);return}
 if(cmd==='home'){if(safe(p))bank(p);else if(p.hurt>0||p.cd>0)tell(p,'In combat • wait a moment');else if(!p.channel)p.channel=3}
 if(cmd==='take'){
 let a=nearest(p);if(!a){if(safe(p))bank(p);return}
 if(a.youngWild){
   p.earned++;animals.splice(animals.indexOf(a),1);
   if(a.bolt)p.ammo[a.bolt]=min(weapons[a.bolt][1],p.ammo[a.bolt]+1);
   tell(p,'Young '+species[a.s].name+' · +1 coin');return
 }
 if(a.tags){p.tags.push(...a.tags);p.records.push(...(a.records||[]))}else if(a.arrow){p.ammo[a.arrow]=min(weapons[a.arrow][1],p.ammo[a.arrow]+1)}
 else{let s=species[a.s];const grade=a.grade||0,risk=1+Math.min(5,p.tags.length)*.1;
 let value=Math.round(s.pts*(a.live?1.5:1)*[1,1.5,3,5][grade]*risk);
 p.tags.push(value);p.records.push(a.s+'_'+grade);
 p.earned+=s.coins;if(a.claim===p.id){p.lesson=max(2,p.lesson);p.lessonTag=true}
 a.receipt="+"+s.coins+" coins · "+['Common','Gold','Melanistic','Albino'][grade]+' '+s.name+' · '+risk.toFixed(1)+'× · '+value+' pts';animals.splice(animals.indexOf(a),1);if(a.bolt)p.ammo[a.bolt]=min(weapons[a.bolt][1],p.ammo[a.bolt]+1)}
 loot=loot.filter(l=>l!==a);if(safe(p))bank(p);tell(p,a.arrow?'Arrow recovered':a.receipt||'Trophy collected • return to camp')}
 if(cmd==='equip'&&safe(p)&&Number.isInteger(arg)&&weapons[arg]){p.primary=arg;cmd='swap'}
 if(cmd==='swap'&&Number.isInteger(arg)&&weapons[arg]&&(safe(p)||slots(p).includes(arg))){p.kit=arg;p.reload=0;p.cd=max(.32,p.cd)}
 if(cmd==='reload'&&!p.reload&&p.ammo[i]<w[1])p.reload=w[5];
 if(cmd!=='fire'||p.cd>0||p.reload>0)return;

 if(p.ammo[i]<=0){act(p,'reload');return}
 p.channel=0;p.cd=w[4];p.shot++;if(i!==6)p.ammo[i]--;
 let origin=V(p.x,p.y+eyeHeight(p),p.z);
 for(let j=0;j<w[8];j++){
 let yaw=p.yaw+(random()-.5)*w[7]*2,pitch=p.pitch+(random()-.5)*w[7]*2,v=V(-sin(yaw)*cos(pitch),sin(pitch),-cos(yaw)*cos(pitch)).multiplyScalar(w[3]);
 shots.push({sequence:p.shot,finish:p.finish,o:origin.clone(),v,p,i,life:i===6?.076:3})}
 for(let a of animals)if(!species[a.s].defensive&&dist(a,p)<(i===3||i===6?6:i===4||i===7?24:107)){a.away=bearing(p,a);a.panic=4}
 let e={fx:[p.id,i,origin.toArray(),shots.at(-1).v.toArray(),p.shot]};effects(...e.fx);broadcast(e)}
// Combat bookkeeping is local to the authority and never added to player snapshots.
const huntingRuns=new WeakMap();
function scoreHunt(p){
 let run=huntingRuns.get(p);
 if(!run||run.deaths!==p.deaths){run={deaths:p.deaths,count:0};huntingRuns.set(p,run)}
 return ++run.count
}
// Solve the first contact along the segment, rather than sampling the endpoint.
// Vitals inside the torso are tested along the incoming direction through the hide.
function animalContact(a,o,d,len){
 if(!len)return null;
 const {head,heart,skull,core,b}=wildlife.vitals(a),h=species[a.s].h*(a.size||1);
 function entry(x,y,z,r){
  const dx=x-o.x,dy=y-o.y,dz=z-o.z,dot=dx*d.x+dy*d.y+dz*d.z;
  const disc=dot*dot-len*(dx*dx+dy*dy+dz*dz-r*r);
  if(disc<0)return Infinity;
  const root=sqrt(disc);
  return dot+root<0?Infinity:max(0,(dot-root)/len)
 }
 const headAt=entry(head.x,head.y,head.z,skull),heartAt=entry(heart.x,heart.y,heart.z,core);
 const x=sin(a.yaw)*h,z=cos(a.yaw)*h,y=a.y+h*b.B;
 let body=Infinity;
 for(const j of [-.72,-.36,0,.36,.72]){
  const w=(j===0?.94:1.04)*max(b.W,b.D*.95)*h;
  body=min(body,entry(a.x+x*j*b.L,y,a.z+z*j*b.L,w))
 }
 const joint=V(a.x+x*b.L*.53,y,a.z+z*b.L*.53);
 for(let k=1;k<6;k++){
  const t=k/6;
  body=min(body,entry(mix(joint.x,head.x,t),mix(y,head.y,t),mix(joint.z,head.z,t),mix(b.W*.8,b.H*.78,t)*h))
 }
 const at=min(body,heartAt,headAt);if(at>1)return null;
 const depth=.49*h/sqrt(len);
 const zone=headAt<=heartAt&&headAt<=at+depth?'HEAD':heartAt<=at+depth?'HEART':'BODY';
 return {at,zone}
}
function ballistics(dt){
 if(!shots.length)return;let ps=active(),shootable=animals.concat(reserve.wild());
 shots=shots.filter(b=>{
 let {o,v,p,i}=b,t=min(b.life,dt),end=o.clone().addScaledVector(v,t),d=end.clone().sub(o),len=d.lengthSq(),target=null,best=1.01,zone=null;
 v.y-=9.81*t;v.x+=sin(wind)*1.6*t;v.z+=cos(wind)*1.6*t;b.life-=dt;
 function hit(x,y,z,r,a){let u=clamp(((x-o.x)*d.x+(y-o.y)*d.y+(z-o.z)*d.z)/len);if(u<best&&(x-o.x-d.x*u)**2+(y-o.y-d.y*u)**2+(z-o.z-d.z*u)**2<r*r){target=a;best=u;zone=null}}
 for(let a of shootable){if(a.state==='down'||a.trapped||abs(a.x-o.x)>abs(d.x)+7||abs(a.z-o.z)>abs(d.z)+7)continue;
 const contact=animalContact(a,o,d,len);
 if(contact&&contact.at<best){best=contact.at;zone=contact.zone;target=a}}
 if(!b.helper&&i!==6)skyLife.check(p,o,d,hit);
 if(!b.helper&&!safe(p))for(const r of patrol.targets())for(const h of [.45,1,1.55])hit(r.x,r.y+h,r.z,.45,r);
 if(!b.helper&&!p.grace&&!safe(p))for(let a of ps)if(a!==p&&!a.fallen&&!a.grace&&!safe(a))for(let j of [.36,.98,1.55])hit(a.x,a.y+j*(a.prone?.28:a.crouch?.67:1),a.z,.37,a);
 for(let j=0;j<=1;j+=.125){if(j>=best)break;let x=o.x+d.x*j,z=o.z+d.z*j;if(o.y+d.y*j<ground(x,z)){target=null;b.life=0;end.copy(o).addScaledVector(d,j);break}}
 if((target||b.life<=0)&&[3,4,7].includes(i)){
  stopArrow(p.id,b.sequence);broadcast({stopArrow:[p.id,b.sequence]})
 }
 if(target){
  const a=target,damage=(b.helper?48:weapons[i][2])*(a.tags?1:finishPower(b.finish,i))*(zone&&zone!=='BODY'?2.5:1);
  if(a.bird){skyLife.claim(p,a);return false}
   if(a.guard)reserve.strike(p,a,damage);else if(a.tags)hurt(a,damage,p);
  else{
   if(!b.helper)reserve.report(p,a);
   if(a.youngWild)reserve.scare(a,p);
   if(!a.youngWild&&a.hp<=damage&&species[a.s].defensive)ecology.rally(a,p);
   if(!b.helper&&p.ally){p.ally.mark=a.id;p.ally.until=day+10}
   const fatal=(a.hp-=damage)<=0;
   if(fatal){
    if(a.youngWild)reserve.fallen(a);
    down(a,atan2(v.x,v.z),i===7);if(lessons.deer(a)){a.claim=p.id;p.lesson=max(p.lesson,1)}if(i===3||i===4)a.bolt=i;
    tell(p,(a.youngWild?'Young ':'')+species[a.s].name+(i===7?' captured':' down')+' • collect tag')
   }else{tell(p,'Hit • '+species[a.s].name+' • '+a.hp+' HP');if(!a.youngWild)provoke(a,p)}
   const run=fatal&&i!==7?scoreHunt(p):0;
   tell(p,{impact:o.clone().addScaledVector(d,best).toArray(),damage,zone,run,victim:a.id})
  }
  return false
 }
 o.copy(end);if(b.life<=0&&(i===3||i===4))loot.push({x:o.x,z:o.z,arrow:i,time:day});return b.life>0})}
function simulate(dt,elapsed=dt){
 day+=dt;updateFleet(dt);reserve.step(dt);ecology.separate();moveWildlife(dt);
 for(let p of active()){
 if(p.fallen){
  p.fallen=max(0,p.fallen-dt);
  if(p.fallen<.00001){p.fallen=0;camp(p);tell(p,'Back at camp · '+HUNTER_HP+' HP')}
  continue
 }
 if(p.ally)support.follow(p,dt);
 p.cd=max(0,p.cd-dt);p.hurt=max(0,p.hurt-dt);
 if(p.reload&&(p.reload=max(0,p.reload-elapsed))===0)p.ammo[p.kit]=weapons[p.kit][1];
 if(safe(p)){if(!p.camp)bank(p);p.camp=true;p.grace=60;p.hp=min(HUNTER_HP,p.hp+dt*14)}
 else{p.camp=false;p.grace=max(0,p.grace-dt)}
 if(p.channel){if(p.walking)p.channel=0;else if((p.channel-=dt)<=0)camp(p)}
 }
 ballistics(dt);dtAI+=dt;if(dtAI>.095){ai(dtAI);dtAI=0}if(day>tick){populateWild();tick=day+2}}
