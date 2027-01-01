// All shafts point down local -Z. The rear of the nock is the draw anchor.
const archery=(()=>{
 const dark=std(0x18252a,{metalness:.49}),bronze=std(0xd69442,{metalness:.55}),cord=std(0xf3ce79),
 edge=std(0xe0eceb,{metalness:.46}),orange=std(0xf56828),green=std(0x35635b),white=std(0xf9efd3);
 const round=new T.CylinderGeometry(1,1,1,12),rim=new T.TorusGeometry(1,.12,7,28);
 function link(m,a,b,r){const v=b.clone().sub(a);m.position.copy(a).lerp(b,.5);m.scale.set(r,v.length(),r);m.quaternion.setFromUnitVectors(up,v.normalize())}
 function bar(g,m,a,b,r){let o=piece(g,round,m,0,0,0,1,1,1);link(o,V(...a),V(...b),r);return o}
 function plate(g,m,coords,angle){
  const geom=new T.BufferGeometry();
  geom.setAttribute('position',new T.Float32BufferAttribute(coords.flatMap(([x,z])=>[x*cos(angle),x*sin(angle),z]),3));
  geom.setAttribute('uv',new T.Float32BufferAttribute([0,0,0,1,1,1,1,0],2));geom.setIndex([0,1,2,0,2,3,2,1,0,3,2,0]);const flat=geom.toNonIndexed();flat.computeVertexNormals();mesh(flat,m,g)
 }
 function shaft(dart){
  const g=new T.Group();
  bar(g,dark,[0,0,0],[0,0,-.783],.0068);
  for(const [z,l,m,r] of [[0,.034,orange,.009],[.035,.165,white,.007],[.202,.016,bronze,.008],[.23,.009,orange,.008],[.718,.04,bronze,.008],[.758,.043,edge,.009]])
   bar(g,m,[0,0,-z],[0,0,-z-l],r);
  for(let k=0;k<3;k++){
   const a=k*tau/3+.51;
   plate(g,k===0?white:orange,[[.004,-.095],[.038,-.108],[.027,-.181],[.004,-.238]],a);
   if(!dart)plate(g,edge,[[0,-.925],[.041,-.756],[.01,-.788],[0,-.78]],a)
  }
  if(!dart){
   const tip=new T.OctahedronGeometry(1);piece(g,tip,edge,0,0,-.831,.017,.017,.094);
   bar(g,orange,[0,0,-.675],[0,0,-.712],.009);
  }
  if(dart)bar(g,edge,[0,0,-.78],[0,0,-.94],.003);
  bundle(g);return g
 }
 const arrow=shaft(false),dart=shaft(true);
 function missile(i){const o=(i===7?dart:arrow).clone();o.scale.setScalar(i===7?.26:i===4?.78:1);return o}
 function rig(parent,cross){
  const body=new T.Group(),sides=[],bolt=missile(cross?4:3);
  parent.add(body,bolt);
  if(cross){
   piece(body,box,dark,0,-.018,-.5,.085,.071,.76);
   for(let j of [-1,1])piece(body,box,bronze,.031*j,.023,-.51,.011,.012,.72);
   piece(body,box,green,0,-.091,-.225,.072,.153,.09,-.3);
   piece(body,rim,bronze,0,.094,-.58,.05,.05,.05);
  }else{
   bar(body,green,[-.046,-.168,-.665],[-.046,-.016,-.665],.031);
   const frame=[[-.046,-.022,-.665],[-.128,.007,-.665],[-.128,.104,-.665],[-.046,.146,-.665],[-.046,.17,-.665]];
   for(let i=1;i<frame.length;i++)bar(body,green,frame[i-1],frame[i],.016);
   bar(body,bronze,[-.115,.108,-.665],[-.02,.117,-.665],.005);
   for(let k=0;k<8;k++)bar(body,k%2?bronze:dark,[-.046,-.145+k*.018,-.665],[-.046,-.136+k*.018,-.665],.034);
   piece(body,rim,bronze,.024,.117,-.677,.048,.048,.048);
   piece(body,box,edge,.014,.117,-.677,.031,.003,.005);
   piece(body,box,dark,-.025,.002,-.653,.076,.008,.035)
  }
  for(let j of [-1,1]){
   const axis=(u,z,side=0)=>cross?V(u*j,.034+side,z):V(side,u*j,z);
   let base=axis(.275,-.735);
   for(let q of [-1,1]){
    const a=axis(.115,-.665,cross?q*.012:q*.012-.046),b=axis(.275,-.735,q*.013);
    bar(body,green,a.toArray(),b.toArray(),.017);
    bar(body,bronze,b.toArray(),axis(.30,-.725,q*.013).toArray(),.018);
   }
   bar(body,bronze,axis(.28,-.674,.078).toArray(),base.toArray(),.006);
   const wheel=new T.Group();parent.add(wheel);
   const disk=new T.Group();wheel.add(disk);if(!cross)disk.rotation.y=pi/2;
   piece(disk,rim,dark,0,0,0,.069,.069,.069);
   piece(disk,rim,bronze,0,0,0,.058,.058,.058);
   for(let k=0;k<3;k++)piece(disk,box,green,0,0,0,.012,.122,.014,0,0,k*pi/3);
   piece(disk,round,bronze,0,0,0,.016,.04,.016,pi/2);bundle(disk);
   const line=bar(parent,cord,[0,0,0],[0,1,0],.002);
   const pieces=[-1,1].map(q=>({q,limb:bar(parent,dark,[0,0,0],[0,1,0],.013),cable:bar(parent,bronze,[0,0,0],[0,1,0],.001)}));
   sides.push({j,axis,base,wheel,line,pieces})
  }
  bundle(body);
  const anchor=V();
  function set(draw,visible,seat=0){
   anchor.set(0,cross?.034:.047,-.505+draw*(cross?.355:.47));
   bolt.visible=visible;bolt.position.copy(anchor);bolt.position.y+=seat*.19;bolt.position.x-=seat*.12;
   bolt.rotation.y=seat*.35;
   for(const {j,axis,base,wheel,line,pieces} of sides){
    const tip=axis(.54-draw*.047,-.575+draw*.085);
    wheel.position.copy(tip);wheel.rotation[cross?'z':'x']=j*draw*2.8;
    link(line,axis(.54-draw*.047,tip.z+.062),anchor,.0023);
    for(const {q,limb,cable} of pieces){
     const a=base.clone(),b=tip.clone();a[cross?'y':'x']+=q*.014;b[cross?'y':'x']+=q*.014;
     link(limb,a,b,.013);
     link(cable,b,axis(-.28,-.674,.072+q*.004),.00135)
    }
   }
   return anchor
  }
  return {set,bolt,anchor}
 }
 let pending=false,age=0,epoch=-1,wait=0;
 function cancel(){pending=false;age=wait=0;const p=selfP();if(p)p.draw=0}
 function press(){
  const p=selfP();holding=true;
  if(p.kit!==3){command('fire');return}
  if(p.reload||p.cd||pending||wait>0)return;
  if(!p.ammo[3]){command('reload');return}
  pending=true;age=0;epoch=p.epoch
 }
 function tick(p,dt){
  wait=max(0,wait-dt);
  if(!pending)return;
  if(panel||mounted(p)||p.kit!==3||p.reload||p.epoch!==epoch||!p.ammo[3])return cancel();
  age+=dt;p.draw=ramp(0,.57,age);
  if(!holding&&age>=.48){
   pending=false;p.draw=0;wait=.3;command('fire')
  }
 }
 function pose(i,p,t,elapsed){
  if(i===4)return {draw:t?ramp(.04,.58,t):p.ammo[4]?1:0,visible:t?t>.58:!!p.ammo[4],seat:t?1-ramp(.58,.91,t):0};
  return {draw:elapsed<.09?1-ramp(0,.09,elapsed):p.draw||0,visible:!!p.ammo[3]&&elapsed>.32&&(!t||t>.5),seat:t?1-ramp(.50,.95,t):1-ramp(.32,.76,elapsed)}
 }
 const groundArrows=[];
 function drops(loot){
  let n=0;
  for(const a of loot)if(a.arrow&&dist(a,cam.position)<75){
   const o=groundArrows[n++]??=missile(3);if(!o.parent)scene.add(o);
   o.visible=true;o.position.set(a.x,ground(a.x,a.z)+.67,a.z);
   o.rotation.set(-1.14,.83,0,'YXZ');o.scale.setScalar(a.arrow===4?.85:1)
  }
  while(n<groundArrows.length)groundArrows[n++].visible=false
 }
 return {rig,missile,press,tick,cancel,pose,drops}
})();
