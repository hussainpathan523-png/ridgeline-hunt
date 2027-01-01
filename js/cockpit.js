// Grip anchors share the wheel transform in both first-person and remote poses.
const cockpit=(()=>{
 const hide=std(0x352e26,{roughness:.85}),knuckle=std(0x171d20),seam=std(0xb47944),cloth=std(0x515639,{roughness:.95});
 const lime=new T.MeshBasicMaterial({color:0xbad9a3}),lit=new T.MeshBasicMaterial({color:0xfa5536}),amber=new T.MeshBasicMaterial({color:0xffb851});
 function anchor(i,s){return rigs[i].type===1?V(s*.367,.092,.118):V(s*.177,.067,0)}
 function grip(i,s){
  const {wheel}=models[i],c=rigs[i],[x,z]=c.seats[0];
  return anchor(i,s).applyQuaternion(wheel.quaternion).add(wheel.position).sub(V(x,c.eye-1.64,z))
 }
 function hand(m,i,s){
  const bike=rigs[i].type===1,g=groupAt(m.wheel,...anchor(i,s).toArray());
  const palm=groupAt(g);
  const oval=(mat,x,y,z,w,h,d)=>piece(palm,sphere,mat,x,y,z,w,h,d);
  oval(hide,0,.005,.039,.048,.064,.037);
  oval(knuckle,.004*s,.008,.064,.04,.055,.014);
  for(let j=0;j<4;j++){
   const y=.045-j*.029,len=.052-.003*abs(j-1);
   strut(palm,hide,[s*.012,y,.042],[s*len,y,.005],.016);
   strut(palm,hide,[s*len,y,.005],[s*.03,y,-.04],.015);
   strut(palm,hide,[s*.03,y,-.04],[-s*.012,y,-.043],.014);
   oval(knuckle,s*.036,y,.036,.018,.013,.019)
  }
  strut(palm,hide,[-.02*s,-.019,.057],[-.052*s,.026,.023],.02);
  strut(palm,hide,[-.052*s,.026,.023],[-.043*s,.06,-.007],.018);
  strut(palm,seam,[-.014,-.031,.075],[.018,-.031,.075],.003);
  if(bike){palm.rotation.z=-s*1.24;palm.rotation.x=-.8}
  else palm.rotation.z=s*.35;
  bundle(palm);
  const fore=groupAt(m.g);
  piece(fore,cyl,cloth,0,.53,0,.068,.94,.068);
  for(let n=0;n<5;n++)piece(fore,cyl,n===1?seam:n<3?knuckle:cloth,0,.043+n*.053,0,.054+n*.004,.046,.054+n*.004);
  piece(fore,cyl,hide,0,.044,0,.045,.17,.045);bundle(fore);
  return {g,fore,s}
 }
 function decorate(m,i){
  const bike=rigs[i].type===1,c=rigs[i],wheel=m.wheel;
  m.hands=[-1,1].map(s=>hand(m,i,s));m.turn=0;m.bob=m.dive=m.prev=0;
  const bits=groupAt(m.g),trim=groupAt(wheel);
  if(bike){
   for(let s of [-1,1]){
    piece(trim,box,knuckle,s*.265,.085,.09,.084,.095,.081);
    piece(trim,box,s<0?amber:lit,s*.265,.107,.137,.04,.029,.01);
    piece(trim,cyl,steel,s*.485,.11,.16,.04,.024,.04,0,0,pi/2);
    strut(trim,metal,[s*.24,.06,.073],[s*.41,.055,.012],.011);
    strut(trim,steel,[s*.287,.095,.087],[s*.425,.248,.018],.009);
    piece(trim,box,rubber,s*.44,.26,.028,.155,.092,.042,0,-s*.23);
    piece(trim,box,std(0x779899),s*.44,.26,.047,.136,.077,.012,0,-s*.23)
   }
   piece(trim,box,knuckle,0,.078,.063,.172,.085,.022,-.38);
   m.screen=groupAt(wheel,0,.078,.085);m.screen.rotation.x=-.38;
   m.bars=Array.from({length:12},(_,n)=>piece(m.screen,box,n>8?amber:lime,-.066+.012*n,0,0,.008,.035,.003))
  }else{
   const [x,z]=c.seats[0];
   strut(bits,rubber,[x,c.eye-.45,-.78],[x,c.eye-.36,z-.56],.035);
   hoop(trim,steel,0,0,.024,.047,.004);
   piece(trim,box,seam,0,0,.033,.052,.016,.007);
   for(let j=0;j<18;j++){
    const a=tau*j/18;
    piece(trim,box,seam,.19*cos(a),.19*sin(a),.024,.002,.019,.003,0,0,a-pi/2)
   }
   m.needles=[];
   for(let side of [-1,1]){
    const dx=x+side*.104;
    for(let n=0;n<17;n++){
     const a=-2.24+n*.28;
     piece(bits,box,n>13?lit:lime,dx+.067*sin(a),c.eye-.418+.067*cos(a),-.593,.003,n%4?.008:.016,.003,0,0,-a)
    }
    const needle=groupAt(m.g,dx,c.eye-.418,-.588);
    piece(needle,box,lit,0,.03,0,.006,.068,.004);m.needles.push(needle)
   }
   for(let s of [-1,1]){
    const x=s*.69,z=rigs[i].type===0?2.06:1.66;
    piece(bits,box,steel,x,.48,z+.045,.24,.052,.11);
    piece(bits,box,metal,s*.76,c.eye-.57,-.576,.076,.15,.09)
   }
  }
  bundle(bits);bundle(trim);
  m.stops=[-1,1].map(s=>piece(m.g,box,lit,bike?s*.06:s*.67,bike?.89:rigs[i].type===0?.93:.72,bike?.91:rigs[i].type===0?2.09:1.69,bike?.083:.22,bike?.053:.13,.04))
 }
 function animate(m,v,p,dt){
  const i=v.id,bike=rigs[i].type===1,c=rigs[i],drive=driver(p)&&p.ride===i,rate=1-Math.exp(-dt*14);
  if(!m.hands)decorate(m,i);
  const velocity=abs(v.v)/c.max,brake=v.v*(players[v.seats[0]]?.throttle||0)<0;
  m.turn=mix(m.turn,v.steer,rate);
  m.dive=mix(m.dive,clamp((v.v-m.prev)/max(.01,dt),-20,20)*.0017,rate);m.prev=v.v;
  m.bob=mix(m.bob,clamp(v.springV*.012,-.041,.041),rate);
  m.g.rotation.x+=m.dive;
  if(bike){
   m.wheel.rotation.y=-m.turn*.49;
   m.bars.forEach((b,n)=>b.visible=n<1+velocity*11)
  }else{
   m.wheel.rotation.z=-m.turn*1.02;
   m.needles[0].rotation.z=2.24-velocity*4.48;m.needles[1].rotation.z=2-3.9*velocity-.21*abs(v.v?sin(time*9):0)
  }
  m.stops.forEach(b=>b.visible=brake);
  for(const {g,s,fore} of m.hands){
   g.visible=fore.visible=drive;
   if(!drive)continue;
   const wrist=g.position.clone().applyQuaternion(m.wheel.quaternion).add(m.wheel.position);
   wrist.z+=.053;wrist.y+=bike?.026:-.02;
   const end=V(c.seats[0][0]+s*(bike?.36:.277),c.eye-.55+m.bob,c.seats[0][1]+.053);
   const dir=end.sub(wrist);fore.position.copy(wrist);fore.scale.y=dir.length();fore.quaternion.setFromUnitVectors(up,dir.normalize())
  }
 }
 function ride(camera,p,g){
  const m=models[p.ride],bike=p.ride===1;
  camera.position.add(V(0,clamp(-m.bob,-.032,.032),0).applyQuaternion(g.quaternion));
  camera.rotateZ(-m.turn*min(abs(fleet[p.ride].v)*.0013,.024));camera.rotateX(-m.dive*.4)
 }
 return {animate,ride,grip}
})();
