// Local viewmodel accessories. Meshes and materials are reused across weapon swaps.
const armory=(()=>{
 let parts=new Map(),clockShot=10,side=1;
 const alloy=std(0x596262,{metalness:.38,roughness:.39}),blued=std(0x232c30,{metalness:.44,roughness:.4}),
  leather=std(0x493b30,{...bake('fur',2),roughness:.9}),pad=std(0x252724),canvas=std(0x626448,{...bake('fur',2)}),copper=std(0xbd8048,{metalness:.35}),paint=std(0x939a88);
 const ring=new T.TorusGeometry(1,.052,8,48),round=new T.CylinderGeometry(1,1,1,24),bead=new T.SphereGeometry(1,12,8);
 const lensCanvas=document.createElement('canvas');lensCanvas.width=lensCanvas.height=256;
 let ctx=lensCanvas.getContext('2d'),grad=ctx.createLinearGradient(20,4,166,252);
 ['#040a14','#427489','#1d404c','#101a27','#060d11','#356271'].forEach((c,i)=>grad.addColorStop(i/5,c));
 ctx.fillStyle=grad;ctx.fillRect(0,0,256,256);
 ctx.fillStyle='#101f29';for(let i=0;i<34;i++){let x=i*8,h=80+33*sin(i*77)+i*1.44;ctx.beginPath();ctx.moveTo(x,h);ctx.lineTo(x-13,200);ctx.lineTo(x+13,200);ctx.fill()}
 ctx.fillStyle='#c8fcff55';ctx.beginPath();ctx.ellipse(74,48,59,10,-.47,0,tau);ctx.fill();
 const tex=new T.CanvasTexture(lensCanvas);tex.colorSpace=T.SRGBColorSpace;
 const lens=new T.MeshBasicMaterial({map:tex,toneMapped:false});
 let current;
 function group(p,x=0,y=0,z=0){let o=new T.Group();p.add(o);o.position.set(x,y,z);return o}
 const detail=(p,g,m,...v)=>piece(p,g,m,...v);
 function link(p,m,a,b,r){
  let v=V(...b).sub(V(...a)),center=V(...a).lerp(V(...b),.5);
  let o=piece(p,round,m,...center.toArray(),r,v.length(),r);
  o.quaternion.setFromUnitVectors(up,v.normalize());return o
 }
 function glove(parent,side,x,y,z,vertical){
  const hand=group(parent,x,y,z);
  const ball=(m,x,y,z,w,h,d)=>piece(hand,bead,m,x,y,z,w,h,d);
  const wrist=[side*.061,-.071,.071];
  link(hand,canvas,wrist,[side*.215,-.242,.39],.065);
  link(hand,pad,[side*.05,-.057,.053],[side*.082,-.092,.109],.068);
  link(hand,leather,[side*.059,-.069,.069],[side*.065,-.076,.084],.069);
  ball(leather,side*.032,-.028,.011,.061,.058,.084);
  ball(pad,side*.069,-.018,.012,.033,.047,.066);
  for(let j=0;j<4;j++){
   let a=(j-1.5)*.029,yy=vertical?a:-.023,zz=vertical?-.048:a;
   const seg=group(hand,0,yy,zz);if(vertical)seg.rotation.x=pi/2;
   link(seg,leather,[side*.049,-.015,0],[-side*.035,-.014,0],.016);
   link(seg,pad,[-side*.035,-.014,0],[-side*.052,.023,0],.015);
   for(let [u,v] of [[-.034,-.012],[-.051,.023],[.053,-.01]])piece(seg,bead,leather,side*u,v,0,.017,.017,.015)
  }
  link(hand,leather,[side*.066,0,.066],[side*.052,.067,-.001],.021);
  ball(pad,side*.051,.064,-.015,.022,.022,.036);
  return hand
 }
 function attach(i){
  clockShot=9;
  if(parts.has(i)){current=parts.get(i);gun.add(current.parent);return}
  let parent=group(gun),long=i!==5,arch=i===3||i===4,melee=i===6;
  const tube=(p,m,x,y,z,r,l)=>piece(p,round,m,x,y,z,r,l,r,pi/2);
  let left=glove(parent,-1,i===3?0:-.018,i===3?0:i===6?-.023:-.093,i===3?-.74:i===5?-.251:i===6?-.51:-.575,i===3||i===5);
  let right=glove(parent,1,.018,i===6||i===3?-.028:-.103,i===3?-.134:i===5?-.212:-.223,true);
  let bolt=group(parent,0,.012,-.28),mag=group(parent,0,-.109,-.364),action=group(parent,0,-.052,-.61);
  if(!arch&&!melee){
   const end=i===5?-.512:-1.094;
   tube(parent,blued,0,.022,end,.034,.062);
   for(let j=0;j<4;j++)tube(parent,alloy,0,.022,end+j*.013,.035,.003);
   tube(parent,blued,0,.021,-.328,.052,.282);
   for(let side of [-1,1]){
    piece(parent,box,alloy,side*.046,.006,-.327,.009,.038,.232);
    for(let j=0;j<4;j++)piece(parent,round,rubber,side*.052,.004,-.24-j*.058,.007,.006,.007,0,0,pi/2);
    if(long)for(let j=0;j<8;j++)piece(parent,box,blued,side*.046,-.053,-.453-j*.021,.008,.049,.012,.23);
   }
   if(i===1||i===7){
    piece(bolt,box,alloy,-.052,.005,-.066,.022,.032,.097);tube(bolt,copper,-.066,.006,-.035,.009,.038)
   }
   if(i===0){
    link(bolt,alloy,[.025,.01,0],[.107,-.012,.021],.012);
    tube(bolt,blued,.112,-.015,.022,.024,.049);
    for(let k=0;k<4;k++)tube(bolt,alloy,.112,-.015,.009+.009*k,.025,.002)
   }
   if(i===2)for(let j=0;j<11;j++)tube(action,j%2?walnut:rubber,0,0,-.112+.022*j,.052,.017);
   if(i===5){
    tube(mag,blued,0,0,0,.076,.132);
    for(let j=0;j<6;j++)tube(mag,brass,.049*sin(j*pi/3),.049*cos(j*pi/3),.068,.015,.005)
   }else if(i!==2){
    piece(mag,box,blued,0,-.043,0,.073,.156,.108,-.095);
    for(let j=0;j<4;j++)piece(mag,box,alloy,-.038,-.041,-.032+.022*j,.005,.111,.006,-.095);
    piece(mag,box,rubber,0,-.121,.009,.08,.013,.116)
   }else tube(mag,copper,0,0,0,.016,.076);
   if([0,1,7].includes(i)){
    for(let [z,r,l] of [[-.211,.066,.133],[-.361,.049,.204],[-.546,.073,.139]])tube(parent,blued,0,.132,z,r,l);
    for(let z of [-.148,-.158,-.206,-.253,-.497,-.573]){
     let r=z<-.46?.074:.067;tube(parent,rubber,0,.132,z,r,.009);
     if(z===-.206||z===-.573)tube(parent,copper,0,.132,z+.006,r,.003)
    }
    for(let k=0;k<26;k++){let a=tau*k/26;piece(parent,box,rubber,.067*cos(a),.132+.067*sin(a),-.181,.005,.007,.034,0,0,a)}
    piece(parent,bead,lens,0,.132,-.144,.055,.055,.006);
    piece(parent,ring,alloy,0,.132,-.138,.055,.055,.055);
    for(let j=0;j<4;j++)piece(parent,round,j===2?paint:blued,0,.188+j*.009,-.36,.034,.006,.034);
    piece(parent,round,blued,-.06,.132,-.359,.036,.044,.036,0,0,pi/2)
   }
  }else if(melee)for(let j=0;j<12;j++)tube(parent,j%3?leather:brass,0,0,-.392-.019*j,.026,.016);
  // Bake rigid glove details into hand space so each material is submitted once.
  for(const hand of [left,right]){
   for(const child of [...hand.children])if(child.isGroup){
    child.updateMatrix();
    for(const m of [...child.children]){m.applyMatrix4(child.matrix);hand.add(m)}
    hand.remove(child)
   }
   bundle(hand)
  }
  for(const moving of [parent,mag,action,bolt])bundle(moving);
  current={rig:arch?archery.rig(parent,i===4):null,parent,left,right,mag,action,bolt,origin:left.position.clone()};parts.set(i,current)
 }
 function shot(i){clockShot=0;side*=-1;return [.028,.014,.033,.004,.009,.037,.002,.007][i]}
 let low=0;
 function update(p,dt,progress){
  const i=p.kit,{left,right,mag,action,bolt,origin}=current;
  let t=progress??(p.reload?clamp(1-p.reload/weapons[i][5]):0);
  if(p.reload)clockShot=9;
  clockShot+=dt;
  const lift=ramp(0,.3,t)*(1-ramp(.67,1,t)),pull=ramp(.19,.45,t)*(1-ramp(.51,.78,t)),cycle=sin(pi*ramp(.105,i===0?.88:.51,clockShot));
  const kickScale=[1,.62,1.34,.24,.51,1.42,.32,.32][i],pulse=kick*kickScale;
  let pump=i===2?cycle*.135:0;
  action.position.z=-.61+pump;
  bolt.rotation.z=cycle*.91;bolt.position.z=-.28+cycle*.119;
  const reach=i===0||i===1||i===7;
  mag.position.set(i===5?-.132*lift:0,-.109-(reach?.19:0)*pull,-.364+(i===2?.103:0)*pull);
  if(i===2)mag.visible=lift>.2;
  if(i===5){
   mag.rotation.y=lift*-.52;mag.rotation.z=-(p.shot-1+ramp(0,.18,clockShot))*pi/3+lift*pull*pi*2;
   mag.position.y=0;mag.position.z=-.299
  }
  if(i===1||i===7){bolt.position.z=-.28+.078*sin(pi*ramp(0,.165,clockShot));bolt.rotation.z=0}
  if(i===2){mag.position.z=-.3-.1*pull;mag.position.y=-.23+.17*pull;mag.rotation.x=.55*(1-pull)}
  if(i===7)mag.rotation.x=pull*.42;
  left.position.copy(origin);left.position.z+=pump;
  if(reach||i===2||i===5)left.position.lerp(V(i===5?-.154:-.057,mag.position.y-.029,mag.position.z+.012),ramp(.015,.21,t)*(1-ramp(.76,.98,t)));
  left.rotation.x=-pull*.31;left.rotation.z=lift*.33;
  right.position.z=(i===3?-.134:i===5?-.212:-.223)+(i===0?.094*cycle:0)-(i===3||i===4?.325*lift:0);
  right.position.y=(i===6||i===3?-.028:-.103)+(i===0?.124*cycle:0);
  let steady=aiming*(1-lift),sway=(1-steady*.88)*(p.walking?1:.23);
  low+=((p.sprint&&!ads?.056:0)-low)*(1-Math.exp(-12*dt));
  gun.position.set(.206-.205*steady+.01*sin(walkTime)*sway+.018*lift,-.218-.063*steady+.009*cos(2*walkTime)*sway+.003*sin(time*2)+.021*lift-low,-.19+pulse*.046-.048*lift-(i===6?kick*.43:0));
  gun.rotation.set(.038+pulse*.119+lift*.125-low*1.4,.032+lift*.14+side*pulse*.022,.015-lift*.49+side*pulse*.041);
  if(current.rig){
   const q=archery.pose(i,p,t,clockShot),a=current.rig.set(q.draw,q.visible,q.seat);
   if(i===3){
    left.position.set(-.046,-.065,-.665);
    const recoil=1-ramp(.035,.32,clockShot);
    right.position.set(.026+q.seat*.08,.008-q.seat*.21,mix(a.z,-.026,recoil));
    gun.position.set(.22-.121*steady-.05*q.draw+.005*sin(walkTime)*sway,-.119+.039*steady-low+.006*cos(walkTime)*sway,-.31-.115*q.draw);
    gun.rotation.set(.03+.055*recoil-low,.045,-.16+.14*q.draw-.23*q.seat)
   }else{
    gun.position.y+=.102;gun.rotation.x-=.025;
    left.position.lerp(V(a.x-.035,a.y+.016,a.z),ramp(.02,.19,t)*(1-ramp(.58,.75,t)));
    right.position.set(.019,-.089,-.221);
    left.position.lerp(current.rig.bolt.position,ramp(.55,.68,t)*(1-ramp(.86,1,t)))
   }
  }
  if(i===6){
   const jab=ramp(.0,.085,clockShot)*(1-ramp(.095,.43,clockShot));
   gun.position.z=-.115-.47*jab;gun.position.x-=.11*jab;gun.position.y+=.13*jab;
   gun.rotation.x=.12-.09*jab;gun.rotation.y=.14-.11*jab;right.position.z=-.255+.11*jab;
   left.position.z=-.54+.12*jab
  }
  if(i===0)right.position.x=.018+.085*cycle;
  flash.visible=clockShot<.074&&![3,4,6,7].includes(i);
  flash.scale.setScalar(.23+.25*kick);
 }
 return {attach,shot,update}
})();
