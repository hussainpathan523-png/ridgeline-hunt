const patrol=(()=>{
 let zones=[],guards=[],next=0;
 const cars=new Map(),pool=[],R=295;
 function reset(){
  guards=[];next=0;
  zones=Array.from({length:16},(_,i)=>({x:0,z:0,phase:random()*tau}));
  moveZones(0)
 }
 function moveZones(t){
  zones.forEach((a,i)=>{
   let u=a.phase+t*.024;
   a.x=-1500+1000*(i%4)+sin(u)*326;
   a.z=-1500+1000*floor(i/4)+sin(1.6*u+i)*337
  })
 }
 function spawn(x,z,zone,target){
  let r={id:'warden'+(++next),guard:true,onGround:true,name:'Reserve patrol',kit:1,ride:-1,epoch:0,x,z,y:max(0,ground(x,z)),hp:110,zone,target,yaw:0,pitch:0,shot:0,cd:2,driving:ground(x,z)>=-.85,angle:random()*tau};
  guards.push(r);return r
 }
 function escalate(p){
  p.heat=min(5,(p.heat||0)+1);p.escape=38;p.wave=0;p.channel=0;
  tell(p,'Patrol alert · '+p.heat+' / 5 · Break contact to escape')
 }
 function report(p,a){
  p.marked=a.id;p.markEnd=day+12;
  if(safe(p)||p.heat||a.checkedBy===p.id)return;
  const z=zones.findIndex(o=>dist(o,p)<=R);
  if(z<0)return;
  a.checkedBy=p.id;
  if(Math.random()>.47)return;
  escalate(p);
  for(let r of guards)if(r.zone===z&&!r.target){r.target=p.id;r.name='Ranger';r.driving=ground(r.x,r.z)>=-.85}
 }
 function strike(p,r,dmg){
  if(!guards.includes(r))return;
  r.hp-=dmg;
  tell(p,{impact:[r.x,r.y+1.3,r.z],damage:dmg,zone:'BODY',run:0,victim:r.id});
  if(r.hp<=0){guards.splice(guards.indexOf(r),1);escalate(p)}
  else{if(!p.heat)escalate(p);r.target=p.id;if(r.driving)r.park={x:r.x,z:r.z,y:r.y,yaw:r.yaw};r.driving=false;r.name='Ranger'}
 }
 function step(dt){
  moveZones(day);
  let ps=active();
  for(let p of ps)if(p.heat){
   if(safe(p)){p.heat=0;continue}
   const pack=guards.filter(r=>r.target===p.id);
   if(pack.some(r=>dist(r,p)<68&&sight(r,p)))p.escape=38;else p.escape-=dt;
   if(p.escape<=0){p.heat=0;tell(p,'Patrol lost your trail');continue}
   p.wave-=dt;
   if(p.wave<=0&&pack.length<p.heat*2){
    p.wave=2.6;
    const theta=random()*tau;
    for(let j=0;j<min(2,p.heat*2-pack.length);j++){
     let a=theta+.4*j;
     spawn(clamp(p.x+sin(a)*105,-1990,1990),clamp(p.z+cos(a)*105,-1990,1990),-1,p.id).name='Ranger'
    }
   }
  }
  for(let i=0;i<zones.length;i++)if(!guards.some(r=>r.zone===i))spawn(zones[i].x,zones[i].z,i,null);
  for(let r of guards){
   let p=players[r.target],chase=!!(p?.heat&&p.online&&!safe(p));
   if(!chase&&r.target){r.remove=true;continue}
   let a=r.angle+day*.065,o=zones[r.zone],goal=chase?p:{x:o.x+140*sin(a),z:o.z+140*cos(a)};
   let d=dist(r,goal);if(chase&&r.driving&&d<34){r.driving=false;r.park={x:r.x,z:r.z,y:r.y,yaw:r.yaw}}
   if(chase&&!r.driving&&d>86&&ground(r.x,r.z)>=0){r.driving=true;r.park=null}
   let speed=chase?(r.driving?22:d>(p.hp<30?1:11)?5.7:0):min(16,d*2);
   r.yaw+=wrapped(bearing(r,goal)+pi-r.yaw)*min(1,dt*6);
   r.walking=speed>0;r.sprint=speed>5;
   const nx=r.x-sin(r.yaw)*speed*dt,nz=r.z-cos(r.yaw)*speed*dt;
   if(r.driving&&ground(nx,nz)<-.85){
    if(chase){r.park={x:r.x,z:r.z,y:r.y,yaw:r.yaw};r.driving=false}
    else{r.angle+=1.15;continue}
   }
   r.x=nx;r.z=nz;r.y=max(r.driving?-.22:-.85,ground(r.x,r.z));
   if(!chase)continue;
   r.cd-=dt;r.pitch=atan2(p.y-r.y,d);
   if(d<2.1&&!mounted(p)){p.heat=0;camp(p);tell(p,'Captured · returned to camp');continue}
   if(!r.driving&&d<56&&r.cd<=0&&sight(r,p)){
    r.cd=1.6+random()*.85;r.shot++;
    const o=V(r.x,r.y+1.42,r.z),v=V(p.x,p.y+1.1,p.z).sub(o).normalize().multiplyScalar(240);
    const fx=[r.id,1,o.toArray(),v.toArray(),r.shot];effects(...fx);broadcast({fx});
    if(random()<(p.sprint?.36:.63)){if(mounted(p))ramRig(fleet[p.ride],22);else hurt(p,6+floor(random()*6),r)}
   }
  }
  guards=guards.filter(r=>!r.remove)
 }
 function draw(p){
  let seen=new Set();
  for(let r of guards){
   let v=r.driving?r:r.park;if(!v||dist(v,p)>190)continue;
   let m=cars.get(r.id);
   if(!m){
    m=pool.pop();if(!m){m=vehicleModel(rigs[0],0);m.body.color.setHex(0x284439);
    piece(m.g,box,0xf3edd6,0,2.43,.25,1.25,.06,.21);
    m.flash=[-1,1].map(s=>piece(m.g,box,new T.MeshBasicMaterial({color:s<0?0xff3024:0xffbc35}),s*.4,2.52,.25,.38,.12,.18));
    piece(m.g,sphere,0x52442d,-.46,1.83,.04,.16,.21,.16);
    piece(m.g,cyl,0x293631,-.46,1.99,.04,.23,.08,.23);
    }cars.set(r.id,m)
   }
   seen.add(r.id);m.g.visible=true;m.g.position.set(v.x,v.y,v.z);m.g.rotation.y=v.yaw;
   m.flash.forEach((b,i)=>b.visible=!!r.target&&floor(time*6)%2===i);
   for(let w of m.wheels)w.tire.rotation.x=r.driving?time*23:0
  }
  for(let [id,m] of cars)if(!seen.has(id)){m.g.visible=false;pool.push(m);cars.delete(id)}
 }
 function radar(c,p,point){
  c.save();c.fillStyle='#ff33353e';c.strokeStyle='#ff7167bb';c.lineWidth=1.5;
  for(const z of zones)if(dist(p,z)<760){
   c.beginPath();for(let i=0;i<=64;i++){
    let a=i*tau/64;const [x,y]=point({x:z.x+R*sin(a),z:z.z+R*cos(a)});c.lineTo(x,y)
   }c.closePath();c.fill();c.stroke()
  }c.restore()
 }
 return {step,draw,reset,report,strike,radar,zones:()=>zones,radius:R,targets:()=>guards,units:()=>guards.filter(r=>!r.driving),packet:p=>({zones,guards:guards.filter(r=>dist(p,r)<230)}),receive:data=>{zones=data.zones;guards=data.guards}}
})();
