// Display clocks only. The host still owns magazine completion, shot count and ammo.
function loadProgress(track,p,dt){
 const duration=weapons[p.kit][5];
 if(!duration||!p.reload){track.active=false;return 0}
 const target=clamp(1-p.reload/duration);
 if(!track.active||track.kit!==p.kit||track.epoch!==p.epoch||track.player!==p.id||target+.3<track.last){
  Object.assign(track,{active:true,kit:p.kit,epoch:p.epoch,player:p.id,pos:target})
 }else{
  const predicted=track.pos+dt/duration;
  track.pos=role==='guest'?min(.999,max(track.pos,mix(predicted,target,1-Math.exp(-dt*5)))):target
 }
 track.last=target;return track.pos
}
const hunterArt=(()=>{
 const cloth=std(0xffffff,{vertexColors:true,roughness:.87}),templates=new Map();
 const palette=[0x626947,0x4d6771,0x89704d,0x595a61,0x69534c],pitchBlack=0x151b1c,web=0x393b2e,tan=0xb88b56,strap=0x272925,boots=0x392c24,orange=0xe79236;
 const ball=new T.SphereGeometry(1,14,10),tube=new T.CylinderGeometry(1,1,1,14);
 // Reuse a colored geometry for each rigid section across the room.
 function shape(parent,key,fn){
  let geometry=templates.get(key);
  if(!geometry){
   const pos=[],norm=[],colors=[];
   function part(geo,color,x,y,z,w,h,d,rx=0,ry=0,rz=0){
    const m=new T.Matrix4().compose(V(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz)),V(w,h,d));
    const g=geo.index?geo.toNonIndexed():geo.clone();g.applyMatrix4(m);
    const c=C(color),p=g.attributes.position,n=g.attributes.normal;
    for(let j=0;j<p.count;j++){
     pos.push(p.getX(j),p.getY(j),p.getZ(j));norm.push(n.getX(j),n.getY(j),n.getZ(j));
     const ao=.89+.11*n.getY(j);colors.push(c.r*ao,c.g*ao,c.b*ao)
    }g.dispose()
   }
   fn((...args)=>part(ball,...args),(...args)=>part(box,...args),(...args)=>part(tube,...args));
   geometry=new T.BufferGeometry();
   for(let [name,values] of [['position',pos],['normal',norm],['color',colors]])geometry.setAttribute(name,new T.Float32BufferAttribute(values,3));
   templates.set(key,geometry)
  }
  return mesh(geometry,cloth,parent)
 }
 function makeWeapon(parent,i){
  return shape(parent,'kit'+i,(e,b,c)=>{
   let len=[.93,.78,.85,.58,.61,.37,1.28,.75][i];
   if(i===6){c(tan,0,0,-.24,.02,2,.02,pi/2);e(0x9ba9ae,0,0,-1.23,.046,.021,.16);return}
   if(i===3||i===4)return;
   b(i===0||i===2?0x865331:strap,0,-.023,i===5?-.09:-.124,.079,.092,i===5?.24:.7);
   b(pitchBlack,0,-.074,.012,.062,.168,.068,-.26);
   b(0x424849,0,.026,-.086,.072,.064,.255);
   c(pitchBlack,0,.018,-len*.55,.021,len*.9,.021,pi/2);
   c(strap,0,.018,-len,.033,.078,.033,pi/2);
   if(i===5)c(0x525758,0,.004,-.09,.059,.127,.059,pi/2);
   if(i===2)c(0x775336,0,-.039,-.447,.049,.21,.049,pi/2);
   if([0,1,7].includes(i)){
    b(strap,0,.071,-.124,.045,.04,.168);c(pitchBlack,0,.11,-.124,.038,.31,.038,pi/2);
    c(0x35515c,0,.11,-.281,.041,.014,.041,pi/2)
   }
   if(i===7)c(0x3b8983,.038,.042,-.322,.032,.21,.032,pi/2)
  })
 }
 function create(p){
  let idx=0;for(let ch of p.name+p.id)idx=(idx*31+ch.charCodeAt(0))%palette.length;
  if(p.guard)idx=palette.length;const coat=p.guard?0x425947:palette[idx],root=groupAt(scene),torso=groupAt(root),head=groupAt(torso,0,.725,-.028),weapon=groupAt(root);
  shape(torso,'body'+idx,(e,b,c)=>{
   e(coat,0,.318,0,.217,.352,.154);
   e(coat,0,.476,0,.265,.157,.144);
   e(web,0,.354,-.018,.222,.255,.16);
   b(web,0,.345,-.119,.322,.276,.094);
   e(strap,0,.063,0,.207,.097,.148);
   b(tan,0,.069,-.149,.079,.055,.019);
   c(strap,0,.611,0,.094,.14,.092);
   // Harness, radio, magazine pouches and rolled bed mat.
   for(const s of [-1,1]){
    b(strap,s*.14,.462,-.121,.052,.302,.043,0,0,-s*.19);
    b(tan,s*.147,.475,-.147,.046,.024,.015);
    b(web,s*.207,.113,0,.078,.111,.114);
    for(let j=0;j<2;j++){
     b(0x55523e,s*(.043+.085*j),.257,-.176,.079,.151,.062);
     b(0x78705a,s*(.043+.085*j),.286,-.21,.078,.037,.021)
    }
   }
   b(pitchBlack,-.094,.427,-.18,.067,.108,.04);c(strap,-.102,.543,-.181,.006,.16,.006);
   e(0x484833,0,.352,.158,.202,.279,.116);b(web,0,.321,.222,.304,.25,.094);
   for(let j=0;j<3;j++)b(0x726448,0,.246+.062*j,.275,.289,.024,.016);
   c(tan,0,.55,.206,.072,.381,.072,0,0,pi/2);
   for(let s of [-1,1])c(strap,s*.11,.55,.206,.076,.028,.076,0,0,pi/2)
  });
  shape(head,'cap'+idx,(e,b,c)=>{
   e(0x43372d,0,0,0,.119,.154,.121);
   e(strap,0,-.066,-.042,.112,.096,.112);
   e(web,0,-.038,-.127,.062,.062,.044);
   for(let s of [-1,1]){
    e(pitchBlack,s*.053,.023,-.097,.066,.049,.05);
    e(0x634825,s*.052,.025,-.113,.054,.033,.041);
    e(0xe9b15e,s*.052,.036,-.147,.035,.006,.005);
    e(strap,s*.12,.002,.003,.034,.079,.058);
    e(coat,s*.136,.002,.003,.024,.063,.047)
   }
   e(coat,0,.112,.002,.139,.091,.144);c(0x363821,0,.082,0,.146,.041,.146);
   e(coat,0,.068,-.03,.184,.018,.203,.035);
   b(orange,0,.11,-.137,.056,.025,.012);
   b(strap,.106,-.047,-.089,.012,.013,.216,0,-.34);e(pitchBlack,.065,-.047,-.183,.026,.021,.018)
  });
  const limbs=[];
  for(let side of [-1,1]){
   const upper=shape(root,'sleeve'+idx,(e,b,c)=>{
    e(coat,0,0,0,.087,.641,.088);c(web,0,.213,0,.09,.175,.09);c(orange,0,.235,0,.092,.063,.092)
   });
   const fore=shape(root,'fore'+idx,(e,b,c)=>{e(coat,0,0,0,.068,.621,.07);c(strap,0,-.353,0,.065,.213,.065)});
   const hand=shape(root,'glove',(e,b)=>{e(boots,0,0,0,.06,.061,.083);b(web,0,.026,0,.084,.049,.087)});
   const thigh=shape(root,'trousers'+idx,(e,b,c)=>{e(coat,0,0,0,.104,.628,.105);c(web,0,-.11,0,.107,.126,.106);b(web,0,-.061,.034,.18,.34,.135)});
   const shin=shape(root,'gaiter'+idx,(e,b,c)=>{e(coat,0,0,0,.083,.574,.083);e(strap,0,.42,-.046,.085,.212,.066);c(boots,0,-.297,0,.082,.427,.083)});
   const foot=shape(root,'boot',(e,b)=>{e(boots,0,0,-.042,.083,.078,.15);b(pitchBlack,0,-.061,-.046,.151,.041,.25)});
   limbs.push({upper,fore,hand,thigh,shin,foot,side})
  }
  let flare=new T.Sprite(new T.SpriteMaterial({map:glowTex,color:0xffbc4c,transparent:true,blending:T.AdditiveBlending,depthWrite:false}));
  flare.scale.setScalar(.39);flare.visible=false;weapon.add(flare);
  const clip=shape(weapon,'magazine',(e,b,c)=>{
   b(strap,0,0,0,.058,.152,.093);b(pitchBlack,0,-.072,0,.068,.015,.097);
   for(let j=0;j<3;j++)b(0x686959,-.031,0,-.022+j*.023,.004,.103,.006)
  });
  const label=document.createElement('span');
  label.style.cssText='position:absolute;transform:translate(-50%,-100%);pointer-events:none;white-space:nowrap;letter-spacing:.5px;color:#ffe1a2;background:#0a161abb;border-radius:4px;padding:3px 6px;font:600 11px monospace';
  if(p.guard){label.style.background='#5c241cd9';label.style.color='#ffd2af'}
  $('hud').prepend(label);
  root.addEventListener('removed',()=>{label.remove();flare.material.dispose()});
  root.data={torso,head,weapon,flare,clip,limbs,label,kit:-1,step:0,pitch:0,load:{},kick:0,shot:p.shot,walk:0,run:0,duck:0,low:0,jump:0,clock:0};
  return root
 }
 function span(o,a,b){
  let axis=b.clone().sub(a),len=axis.length();
  o.position.copy(a).lerp(b,.5);o.scale.y=max(.01,len);
  if(len>.0001)o.quaternion.setFromUnitVectors(up,axis.multiplyScalar(-1/len))
 }
 function bend(a,b,pole,length){
  const dir=b.clone().sub(a),len=dir.length();dir.normalize();
  pole.addScaledVector(dir,-pole.dot(dir)).normalize();
  return a.clone().lerp(b,.5).addScaledVector(pole,sqrt(max(.0003,length*length-len*len*.25)))
 }
 function poseHunter(g,p,dt){
  const r=g.data,{torso,head,weapon,limbs,flare,label}=r,seat=mounted(p),bike=seat&&rigs[p.ride].type===1;
  if(p.fallen){
   r.wasDown=true;hunterLife.pose(g,p,span,bend);return
  }
  if(r.wasDown){r.wasDown=false;g.rotation.set(0,p.yaw,0);r.epoch=-1}
  const snap=r.epoch!==p.epoch||dist(g.position,p)>7||r.ride!==p.ride||r.seat!==p.seat||!g.visible;
  const k=snap?1:1-Math.exp(-dt*19),blend=snap?1:1-Math.exp(-dt*12);
  if(snap){r.kick=0;r.shot=p.shot;r.walk=0;r.load.active=false}
  g.visible=true;r.epoch=p.epoch;r.ride=p.ride;r.seat=p.seat;
  if(seat){
   const model=models[p.ride].g,c=rigs[p.ride],[x,z]=c.seats[p.seat];
   g.position.set(x,c.eye-1.64,z).applyQuaternion(model.quaternion).add(model.position);
   g.quaternion.copy(model.quaternion)
  }else{
   const target=V(p.x,p.y,p.z);
   // Between incoming samples, spread the displacement over the observed interval.
   if(snap||!r.dest){
    r.dest=target.clone();r.start=target.clone();r.age=0;r.span=.08;g.position.copy(target);
    r.sample=performance.now()
   }else{
    if(!r.dest.equals(target)){
     const now=performance.now();
     r.span=clamp((now-r.sample)*.001,.025,.125);r.sample=now;
     r.start.copy(g.position);r.dest.copy(target);r.age=0
    }
    r.age+=dt;g.position.lerpVectors(r.start,r.dest,clamp(r.age/r.span))
   }
   g.rotation.set(0,g.rotation.y+wrapped(p.yaw-g.rotation.y)*k,0)
  }
  r.pitch=mix(r.pitch,p.pitch,k);
  r.since=(r.since??9)+dt;if(p.shot!==r.shot){r.since=0;r.shot=p.shot;r.kick=1}
  if(r.kit!==p.kit){
   if(r.model)weapon.remove(r.model);r.kit=p.kit;r.model=makeWeapon(weapon,p.kit);r.kick=0;
   if(p.kit===3||p.kit===4){
    r.rigs??={};
    if(!r.rigs[p.kit]){
     const local=new T.Group();local.position.z=.125;local.scale.setScalar(.78);
     r.rigs[p.kit]={local,rig:archery.rig(local,p.kit===4)}
    }
    r.model.add(r.rigs[p.kit].local)
   }
   flare.position.set(0,.018,-[1,.83,.92,.58,.61,.435,1.28,.81][p.kit])
  }
  const onFoot=!seat,walk=onFoot&&p.walking&&p.onGround;
  r.walk=mix(r.walk,walk?1:0,blend);r.run=mix(r.run,walk&&p.sprint?1:0,blend);
  r.duck=mix(r.duck,onFoot&&p.crouch?1:0,blend);
  r.low=mix(r.low,onFoot&&p.prone?1:0,blend);
  r.jump=mix(r.jump,onFoot&&!p.onGround?1:0,blend);
  const {low,duck,run,jump}=r;
  r.clock+=dt;r.step+=dt*(10.6+4.4*run-3*duck-4*low)*r.walk;
  const bob=.022*r.walk*cos(2*r.step),breath=.005*sin(r.clock*2.6);
  const reload=loadProgress(r.load,p,visualDelta),lift=ramp(0,.29,reload)*(1-ramp(.7,1,reload));
  const hips=V(0,(seat?.889:.917)-duck*.31-low*.71+jump*.03+bob,duck*.096+low*.49);
  torso.position.copy(hips);torso.rotation.set(-.034-run*.245-duck*.28-low*1.44+(bike?-.28:0),seat?p.yaw*.24:.039*sin(r.step)*r.walk,.03*sin(r.step)*r.walk,'YXZ');
  head.rotation.set(r.pitch*.68-torso.rotation.x*.85,seat?p.yaw*.4:0,.012*sin(r.clock));
  function body(x,y,z){return V(x,y,z).applyQuaternion(torso.quaternion).add(hips)}
  const aim=clamp(r.pitch,-1.19,1.18);
  weapon.visible=!seat;
  weapon.position.copy(body(.119,.474+breath,-.315+.22*low)).add(V(-low*.05,-lift*(.12-.09*low)+.155*low+(.16-.12*low)*aim,.12*lift+r.kick*.08));
  weapon.rotation.set(aim+r.kick*.147-lift*.57-run*.45,-.48*run-.19*lift,-lift*.74-.06*run);
  if(p.kit===3||p.kit===4){
   const q=archery.pose(p.kit,p,reload,r.since);r.pull=mix(r.pull||0,q.draw,clamp(dt*20));
   r.anchor=r.rigs[p.kit].rig.set(r.pull,q.visible,q.seat).z*.78+.125;
   weapon.rotation.x-=r.kick*.12;weapon.position.z-=.05*r.pull
  }
  if(p.kit===6)weapon.position.add(V(0,0,-.35*sin(pi*ramp(0,.38,r.since))).applyQuaternion(weapon.quaternion));
  const remove=ramp(.22,.46,reload)*(1-ramp(.53,.77,reload));
  r.clip.visible=[0,1,7].includes(p.kit);
  r.clip.position.set(-.065*remove,-.103-.167*remove,-.133+.092*remove);
  r.clip.rotation.x=.07+remove*.37;
  flare.visible=r.kick>.61&&![3,4,6,7].includes(p.kit);
  r.kick=max(0,r.kick-dt*6.8);
  for(const l of limbs){
   const s=l.side,phase=r.step+(s<0?pi:0),stride=sin(phase)*r.walk,raise=max(0,cos(phase))*r.walk;
   const hip=hips.clone().add(V(.105*s,0,0));
   const ankle=seat?V(s*(bike?.205:.137),bike?.395:.301,bike?.085:-.399):
    V(s*(.125+.07*low),.085+raise*(.165+.087*run-.104*low)+jump*(s===1?.19:.31),stride*(.31+.13*run-.125*duck-.19*low)+low*1.296+.167*jump);
   let knee=bend(hip,ankle,V(s*(seat?.36:.14),.17,-1),.422);
   if(low>.01)knee.lerp(hip.clone().lerp(ankle,.52).add(V(s*.112,-.037,.02)),low);
   span(l.thigh,knee,hip);span(l.shin,ankle,knee);
   l.foot.position.copy(ankle);l.foot.rotation.set(-raise*.48-low*1.17-.3*jump,-.12*s,0);
   const shoulder=body(.213*s,.489,0);
   let grip;
   if(seat){
    let steer=fleet[p.ride].steer;
    grip=driver(p)?cockpit.grip(p.ride,s):V(s*.157,.955,-.317)
   }else{
    const reach=[.38,.359,.421,.394,.335,.099,.39,.355][p.kit];
    grip=V(s<0?-.016:.018,s<0?-.044:-.071,s<0?-reach:0);
    if(s<0){
     const dest=r.clip.visible?r.clip.position.clone().add(V(-.032,-.009,0)):V(-.026,-.124,-.093);
     grip.lerp(dest,ramp(.015,.24,reload)*(1-ramp(.74,.98,reload)))
    }else if(p.kit===3)grip.set(.014,.022,r.anchor);
    if(p.kit===2&&s<0)grip.z+=.115*sin(pi*ramp(.105,.51,r.since));
    if(p.kit===0&&s>0)grip.y+=.105*sin(pi*ramp(.105,.88,r.since));
    if(p.kit===4&&s<0)grip.z=mix(grip.z,r.anchor,lift);
    grip.applyQuaternion(weapon.quaternion).add(weapon.position)
   }
   const elbow=bend(shoulder,grip,V(s*.6,-1,.62),.348);
   span(l.upper,elbow,shoulder);span(l.fore,grip,elbow);l.hand.position.copy(grip);l.hand.quaternion.copy(weapon.quaternion)
  }
  const distance=dist(p,selfP());label.hidden=distance>65||distance<1.4||panel!==''||seat&&p.ride===selfP().ride;
  if(!label.hidden){
   const pt=body(0,.76,0).applyQuaternion(g.quaternion).add(g.position);pt.y+=.32;pt.project(cam);
   label.hidden=abs(pt.x)>1||abs(pt.y)>1||abs(pt.z)>1;
   label.style.left=((pt.x+1)*50)+'%';label.style.top=((1-pt.y)*50)+'%';
   const text=p.name+' · '+Math.round(distance)+' m'+(p.reload?' · Reloading':'');
   if(label.textContent!==text)label.textContent=text
  }
 }
 return {create,poseHunter}
})();
function others(dt=.016){
 const seen=new Set();cam.updateMatrixWorld();
 if(playing)for(const p of active().flatMap(h=>h.ally&&!mounted(h)?[h,h.ally]:[h]).concat(reserve.units()))if((p.id!==me||p.fallen)&&(!mounted(p)||models[p.ride]?.g.visible)){
  seen.add(p.id);
  let g=people.get(p.id);
  if(!g){g=hunterArt.create(p);people.set(p.id,g)}
  hunterArt.poseHunter(g,p,dt)
 }
 for(const [id,g] of people)if(!seen.has(id)){scene.remove(g);people.delete(id)}
}
