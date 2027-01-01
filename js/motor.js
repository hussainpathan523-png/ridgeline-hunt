// Vehicle art. Batch fixed panels and hardware by material, keeping moving parts separate.
function bundle(group){
 let byMaterial=new Map();
 for(let o of [...group.children]){
  if(!o.isMesh)continue;o.updateMatrix();let g=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();g.applyMatrix4(o.matrix);
  let m=o.material;if(!byMaterial.has(m))byMaterial.set(m,[[],[],[]]);let arr=byMaterial.get(m);
  ['position','normal','uv'].forEach((key,i)=>{for(let n of g.attributes[key].array)arr[i].push(n)});
  group.remove(o);g.dispose()}
 for(let [m,arr] of byMaterial){let g=new T.BufferGeometry();['position','normal','uv'].forEach((key,i)=>g.setAttribute(key,new T.Float32BufferAttribute(arr[i],i===2?2:3)));mesh(g,m,group)}
}
const steel=std(0x929c9d,{metalness:.61,roughness:.42}),tread=std(0x18191a),seatMat=std(0x44382d),headlamp=new T.MeshBasicMaterial({color:0xffefbd}),redLamp=new T.MeshBasicMaterial({color:0xff381b});
function groupAt(parent,x=0,y=0,z=0){let g=new T.Group();parent.add(g);g.position.set(x,y,z);return g}
function strut(p,m,start,end,r=.037){
 let a=V(...start),b=V(...end),v=b.clone().sub(a),mid=a.lerp(b,.5);
 let o=piece(p,cyl,m,...mid.toArray(),r,v.length(),r);o.quaternion.setFromUnitVectors(up,v.normalize());return o}
function hoop(p,m,x,y,z,r,t,rx=0,ry=0){return piece(p,new T.TorusGeometry(r,t,8,32),m,x,y,z,1,1,1,rx,ry)}
function vehicleModel(c,i){
 let jeep=i===0,bike=i===1,body=std([0x778151,0xe04723,0xe49a24][i],{metalness:.28,roughness:.38});
 let g=groupAt(scene),wheels=[],wheel=groupAt(g),lights=[];
 const panel=(m,...a)=>piece(g,box,m,...a),bar=(a,b,r,m=metal)=>strut(g,m,a,b,r);
 for(let side of bike?[0]:[-1,1])for(let end of [-1,1]){
  let pivot=groupAt(g,side*c.track,c.r,end*c.base),tire=groupAt(pivot);
  let thick=bike?.083:.16;hoop(tire,tread,0,0,0,c.r-thick,thick,0,pi/2);
  piece(tire,cyl,metal,0,0,0,bike?.085:.205,thick*2,.2*(bike?.42:1),0,0,pi/2);
  for(let j=0;j<20;j++){
   let a=j*pi/10;piece(tire,box,rubber,0,cos(a)*c.r,sin(a)*c.r,thick*1.94,.048,.092,a,(j%2?1:-1)*.17);
   if(bike||j%4===0)strut(tire,steel,[0,0,0],[0,cos(a)*c.r*.8,sin(a)*c.r*.8],bike?.009:.029)}
  for(let sign of [-1,1]){hoop(tire,steel,sign*thick*.73,0,0,bike?.27:.19,.016,0,pi/2);
   piece(tire,cyl,body,sign*thick,0,0,.064,.04,.064,0,0,pi/2)}
  bundle(tire);wheels.push({pivot,tire,side,end});
  if(!bike){bar([side*.44,.62,end*c.base],[side*c.track,c.r,end*c.base],.07);
   panel(body,side*.95,1.02,end*c.base,.44,.08,1.12);
   if(!jeep)for(let j=0;j<8;j++)piece(g,cyl,body,side*.83,.58+j*.048,end*c.base,.081,.026,.081)}
 }
 if(bike){
  panel(rubber,0,.87,.33,.33,.15,1.05,-.055);
  piece(g,sphere,body,0,.91,-.22,.22,.22,.37);
  piece(g,cyl,steel,0,1.12,-.18,.064,.026,.064);
  panel(metal,0,.52,-.04,.41,.4,.51);
  for(let j=0;j<6;j++)panel(steel,0,.45+j*.043,-.14,.43,.014,.28);
  for(let s of [-1,1]){
   bar([s*.135,.35,-.84],[s*.135,1.23,-.53],.036,steel);
   bar([s*.14,.36,.84],[s*.14,.55,-.32],.044,body);
   bar([s*.13,.35,-.23],[s*.13,1.08,-.48],.036,body);
   bar([s*.16,.46,0],[s*.33,.46,0],.038,rubber)}
  bar([.23,.41,-.24],[.24,.69,.9],.064,steel);panel(body,0,.81,-.91,.25,.052,.72,.09);
  panel(body,0,1.11,-.69,.32,.32,.13);panel(headlamp,0,1.13,-.77,.23,.14,.046);
  panel(redLamp,0,.89,.88,.21,.062,.04);wheel.position.set(0,1.365,-.653);bar([0,1.22,-.53],[0,1.365,-.653],.052,steel);
  for(let s of [-1,1]){
   strut(wheel,steel,[0,0,0],[s*.39,.095,.13],.023);
   strut(wheel,rubber,[s*.29,.073,.09],[s*.485,.11,.16],.039);
   strut(wheel,steel,[s*.26,.04,.085],[s*.43,.045,.014],.012)}
  piece(wheel,box,rubber,0,.067,.02,.23,.122,.06,-.38);
  piece(wheel,box,headlamp,0,.072,.052,.16,.064,.01,-.38)
 }else{
  let L=jeep?2.06:1.66,deck=jeep?.69:.48,dash=c.eye-.47;
  panel(metal,0,deck-.08,0,1.79,.22,2*L);
  panel(body,0,dash-.26,-L+.54,1.69,.4,1.08);
  panel(body,0,deck+.24,L-.29,1.8,.57,.57);
  panel(rubber,0,dash-.08,-.78,1.77,.32,.29);
  panel(metal,0,deck+.16,0,.23,.32,1.61);
  bar([0,deck+.27,.15],[0,deck+.61,.06],.03,steel);
  panel(metal,0,deck,-L-.08,2.02,.16,.17);
  for(let s of [-1,1]){
   panel(body,s*.9,deck+.22,0,.1,.5,2.34);
   panel(metal,s*.88,dash+.27,-.63,.2,.15,.079);
   panel(steel,s*.88,dash+.27,-.585,.16,.107,.012);
   panel(redLamp,s*.67,deck+.34,L+.011,.22,.13,.05);
   piece(g,cyl,headlamp,s*.65,dash-.23,-L-.026,.13,.06,.13,pi/2);
   let roof=c.eye+.36;
   bar([s*.86,deck,-.92],[s*.82,roof,-.49],.046);
   bar([s*.82,roof,-.49],[s*.82,roof,L-.62],.048);
   bar([s*.82,roof,L-.62],[s*.89,deck,L-.16],.052);
   bar([s*.82,roof,.61],[s*.86,deck,.61],.043);
   if(!jeep)bar([s*.83,deck,-.79],[s*.83,deck+.72,.61],.047,body);
   if(jeep){panel(body,s*.9,1.08,.14,.11,.58,2.25);
    for(let z of [-.09,.92])panel(rubber,s*.97,1.29,z,.04,.048,.24)}
  }
  for(let z of [-.49,.61,L-.62])bar([-.82,c.eye+.36,z],[.82,c.eye+.36,z],.042);
  if(jeep){panel(sleeve,0,c.eye+.39,.48,1.81,.082,2.12);hoop(g,tread,0,1.27,L+.15,.314,.13)}
  for(let n=-3;n<=3;n++)panel(rubber,n*.125,dash-.25,-L-.011,.067,.295,.032);
  for(let [x,z] of c.seats){
   panel(seatMat,x,c.eye-.8,z,.66,.14,.62);panel(seatMat,x,c.eye-.51,z+.33,.64,.72,.155,.11);
   panel(rubber,x,c.eye-.055,z+.39,.37,.24,.14)}
  let sx=c.seats[0][0];wheel.position.set(sx,c.eye-.36,c.seats[0][1]-.56);
  hoop(wheel,rubber,0,0,0,.19,.024);
  for(let j=0;j<3;j++){let a=j*tau/3+.52;strut(wheel,steel,[0,0,0],[.185*cos(a),.185*sin(a),0],.016)}
  piece(wheel,cyl,rubber,0,0,0,.064,.06,.064,pi/2);
  piece(wheel,box,body,0,.19,0,.04,.05,.05);
  for(let s of [-1,1]){
   let x=sx+s*.104;
   piece(g,cyl,rubber,x,dash+.052,-.619,.089,.038,.089,pi/2);
   hoop(g,steel,x,dash+.052,-.597,.084,.005);
   }
  for(let j=0;j<4;j++)panel(j%2?headlamp:redLamp,.055*j,dash-.01,-.626,.025,.026,.022);
  if(jeep){
   let lamp=new T.SpotLight(0xffeac0,0,54,.48,.58,1.4);lamp.position.set(0,1.29,-2.15);lamp.target.position.set(0,-.15,-19);g.add(lamp,lamp.target);lights.push(lamp)}
 }
 bundle(g);bundle(wheel);g.visible=false;
 return {g,wheels,wheel,lights,body,ready:false}
}
const models=rigs.slice(0,3).map(vehicleModel);
function renderFleet(dt){
 let p=selfP();
 for(let v of fleet){
  let c=rigs[v.id];
  if(v.off||dist(v,p)>450){if(models[v.id])models[v.id].g.visible=false;continue}
  let model=models[v.id]??=c.boat?skiff(c):vehicleModel(c,c.type),{g,wheels,wheel,body}=model;
  g.visible=playing&&dist(v,p)<450;
  if(!g.visible){model.ready=false;continue}
  let k=role==='guest'&&model.ready&&dist(g.position,v)<10?1-Math.exp(-dt*18):1;
  let forward=role==='guest'?min(.09,max(0,time-lastRigPacket))*v.v:0;
  g.position.lerp(V(v.x-sin(v.yaw)*forward,v.y+v.spring,v.z-cos(v.yaw)*forward),k);
  g.rotation.set(mix(g.rotation.x-(model.dive||0),v.pitch,k),g.rotation.y+wrapped(v.yaw-g.rotation.y)*k,mix(g.rotation.z,v.roll,k),'YXZ');
  model.ready=true;body.color.set(v.hp?[0x778151,0xe04723,0xe49a24,0x247779][c.type]:0x292929);
  cockpit.animate(model,v,p,dt);
  for(let lamp of model.lights)lamp.intensity=v.seats[0]?145:0;
  for(let {pivot,tire,side,end} of wheels){
   let a=rigPoint(v,side*c.track,end*c.base);
   pivot.position.y=c.r+clamp(ground(a.x,a.z)-v.y-v.spring+sin(v.pitch)*end*c.base-sin(v.roll)*side*c.track,-.22,.22);
   if(end<0)pivot.rotation.y=-model.turn*.48;
   tire.rotation.x+=wrapped(v.spin-forward/c.r-tire.rotation.x)*k}
 }
}
