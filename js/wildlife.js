// North Range wildlife. All meshes are built in shoulder-height units, facing +Z.
// A blueprint stores a shared bind-pose mesh. Only the bones belong to a particular animal.
const wildlife=(()=>{
 const blueprints=new Map(),live=new Map();
 const ink=C(0x171312),bone=C(0xe3cf9e),milk=C(0xf4e5c9),horn=C(0x775338);
 function anatomy(s){
  const f=s.f,n=s.name,is=(...v)=>v.includes(f),boss=s.t===3;
  const deer=is('stag','moose'),hoof=deer||is('horn','goat','stripe','tower'),cat=is('mane','tiger','saber','spots','cat'),
   dog=is('wolf','hyena'),bear=is('bear'),ele=is('trunk'),big=ele||is('ox','rhino','hippo','frill','plate'),
   hare=is('hare'),rex=is('rex','wing'),croc=is('lizard'),boar=is('boar'),runner=cat||dog||bear,
   skin=rex||croc||is('rhino','hippo','frill','plate')||ele&&s.t===0,
   B=croc?.39:hare?.68:big?.745:runner?.77:rex?.86:boar?.72:.832,
   W=croc?.32:big?.348:bear?.321:hare?.315:rex?.243:boar?.262:dog?.207:cat?.231:is('horn')?.16:.197,
   L=croc?1.31:hare?.73:bear?.81:runner?.892:rex?.858:big?.814:boar?.88:.69,
   D=big?.32:croc?.206:hare?.354:bear?.323:boar?.293:runner?.246:rex?.29:.231,
   H=is('hippo')?.33:big?.264:rex?.218:bear?.246:hare?.228:croc?.22:boar?.196:dog?.178:cat?.203:is('moose')?.193:.145,
   Y=B+(is('tower')?1.27:croc?.024:rex?.51:hare?.415:big?(ele?.26:.122):bear||boar?.096:runner?.233:is('moose')?.357:.535),
   Z=L+(is('tower')?.29:croc?.011:ele?.11:big?.171:hare?-.175:runner?.158:rex?.21:.112);
  return {f,n,is,boss,deer,hoof,cat,dog,bear,ele,big,hare,rex,croc,boar,runner,skin,B,W,L,D,H,Y,Z}
 }
 const shapes=species.map(anatomy);
 function build(s,grade){
  const {f,n,is,boss,deer,hoof,cat,dog,bear,ele,big,hare,rex,croc,boar,runner,skin,B,W,L,D,H,Y,Z}=shapes[s.id];
  let base=s.c.clone();
  if(n==='Snowshoe hare')base=C(0xe4e1cf);
  if(n==='Black bear')base=C(0x302920);
  if(n==='Red wolf')base=C(0x975639);
  if(n==='Mountain zebra'||f==='stripe')base=C(0xe6dfd5);
  if(grade===2)base=C(0x282331);if(grade===3)base=C(0xfff7e5);
  const shade=base.clone().multiplyScalar(.34),pale=base.clone().lerp(milk,skin?.075:deer||runner?.48:.25),
   P=[],I=[],U=[],A=[],J=[],K=[],spec=[];
  function joint(name,parent,x,y,z){spec.push({name,parent,x,y,z});return spec.length-1}
  const root=joint('hips',-1,0,B,-L*.55),spine=joint('spine',root,0,B,0),
   neck=joint('neck',spine,0,B,L*.53),head=joint('head',neck,0,Y,Z),
   jaw=joint('jaw',head,0,Y-H*.19,Z),tail=joint('tail',root,0,B+D*.45,-L*.86);
  // Tapered cross sections along a transported frame. Each section carries two skin weights.
  function sweep(rows,color,bind,N=10,sub=2){
   const curve=new T.CatmullRomCurve3(rows.map(r=>V(...r.slice(0,3))),false,'catmullrom',.42);
   let prev,axis,arc=0,start=P.length/3,steps=(rows.length-1)*sub;
   for(let i=0;i<=steps;i++){
    const t=i/steps,u=i/sub,k=min(rows.length-2,floor(u)),a=rows[k],b=rows[k+1],h=u-k;
    const center=curve.getPoint(t),dir=curve.getTangent(t);
    if(!axis)axis=abs(dir.x)>.91?V(0,1,0):V(1,0,0);
    axis.addScaledVector(dir,-axis.dot(dir)).normalize();
    let side=dir.clone().cross(axis),w=mix(a[3],b[3],h),d=mix(a[4]??a[3],b[4]??b[3],h);
    if(prev)arc+=prev.distanceTo(center);prev=center;
    for(let r=0;r<=N;r++){
     const angle=r/N*tau,p=center.clone().addScaledVector(axis,w*cos(angle)).addScaledVector(side,d*sin(angle));
     let c=typeof color==='function'?color(t,sin(angle),p,cos(angle)):color;
     let [j,l=j,g=0]=typeof bind==='function'?bind(t,p):[bind];
     P.push(p.x,p.y,p.z);A.push(c.r,c.g,c.b);U.push(r/N*.86,arc*.84);J.push(j,l,0,0);K.push(1-g,g,0,0);
     if(i&&r){let v=P.length/3-1;I.push(v-N-2,v-N-1,v,v-N-2,v,v-1)}
    }
   }
   for(let r=1;r<N-1;r++){let end=start+steps*(N+1);I.push(start,start+r+1,start+r,end,end+r,end+r+1)}
  }
  function oval(c,j,x,y,z,w,d,l,N=10){
   sweep(Array.from({length:9},(_,i)=>{let a=pi*i/8;return [x,y,z-l*cos(a),max(.0001,w*sin(a)),max(.0001,d*sin(a))]}),c,j,N,1)
  }
  function blend(a,b,t){return [a,b,smooth(clamp(t))]}
  function coat(t,v,p){
   let c=base.clone().lerp(pale,ramp(.3,.92,-v)).lerp(shade,.49*ramp(.42,1,v));
   if(dog||f==='hyena')c.lerp(shade,.67*ramp(.05,.58,v));
   if(deer&&p.z<-.79*L&&v<.52)c.lerp(pale,.61);
   return c.multiplyScalar(.96+.047*sin(83*p.y+14*p.z)+.03*sin(105*p.z))
  }
  // Pelvis, tucked abdomen, rib cage, shoulder and brisket.
  sweep([[-1,.05,.05,.11],[-.935,.05,.66,.69],[-.78,.04,.96,.98],[-.59,.024,1,1],
    [-.36,.023,.87,runner?.73:.88],[-.14,0,.94,runner?.82:1],[.12,-.035,1.03,1.08],
    [.36,0,1.065,1.15],[.57,f==='ox'?.38:.066,1,f==='ox'?1.57:1.14],[.78,.052,.83,.96],[.92,.022,.51,.64],[.98,.032,.05,.1]]
    .map(([z,y,w,d])=>[0,B+y*D,z*L,w*W,d*D]),coat,(t,p)=>blend(root,spine,.5+p.z/L),22,3);
  const R=big?W*.89:runner||rex?W*.855:W*.756;
  sweep([[0,B,L*.27,R*.71,R*.86],[0,B+.022,L*.48,R*1.15,R*1.25],[0,mix(B,Y,.32),mix(L*.48,Z,.32),R,R*1.16],
   [0,mix(B,Y,.68),mix(L*.48,Z,.68),H*.821,H*1.02],[0,Y,Z,H*.727,H*.82]],
   (t,v)=>base.clone().lerp(pale,.54*ramp(0,.85,-v)).lerp(shade,.4*ramp(.4,1,v)),
   t=>t<.66?blend(spine,neck,(t-.14)*2.2):blend(neck,head,(t-.66)*2.94),16,4);
  const snout=croc?3.47:cat?1.31:hare||ele?.99:dog?1.98:bear?1.46:deer||boar?2.24:big||rex?1.86:1.77,
   drop=croc||rex?.2:cat?.49:ele?.54:dog?.47:.91,mouth=cat?.57:deer?.435:croc?.71:big?.82:.56;
  function face(rows,c,j,N=16){sweep(rows.map(([z,y,w,d])=>[0,Y+y*H,Z+z*H,H*w,H*d]),c,j,N,3)}
  face([[-1,0,.09,.1],[-.83,.02,.57,.65],[-.38,.02,.84,.98],[0,0,.92,1],[.39,-.04,.814,.854],
    [snout*.72,-drop*.64,mouth,croc?.26:.47],[snout,-drop,mouth*.93,.35],[snout+.12,-drop,mouth*.46,.24]],
    (t,v)=>base.clone().lerp(shade,.38*ramp(.55,.96,t)).lerp(pale,.46*ramp(.3,.9,-v)),head);
  face([[-.55,-.28,.19,.18],[0,-.54,.709,.396],[snout*.65,-drop*.7-.41,mouth*.88,.226],[snout,-drop-.36,mouth*.73,.165],[snout+.05,-drop-.31,.1,.075]],pale,jaw,12);
  if(!ele&&!croc&&!rex)oval(ink,head,0,Y-H*(drop-.036),Z+H*(snout+.082),mouth*H*.91,H*.237,H*.186);
  const ears=[],legs=[],wings=[];
  for(const side of [-1,1]){
   function feature(c,j,rows,N=9){sweep(rows.map(([x,y,z,w,d])=>[side*x*H,Y+y*H,Z+z*H,w*H,(d??w)*H]),c,j,N,3)}
   let ex=cat||dog||bear?.654:.754,ez=cat||dog||bear?.646:.41;
   oval(pale,head,side*ex*H,Y+.18*H,Z+ez*H,.194*H,.186*H,.22*H);
   oval(ink,head,side*(ex+.055)*H,Y+.146*H,Z+(ez+.065)*H,.153*H,.157*H,.185*H);
   oval(boss?milk:C(0xa6631b),head,side*(ex+.142)*H,Y+.15*H,Z+(ez+.166)*H,.083*H,.099*H,.091*H);
   oval(ink,head,side*(ex+.183)*H,Y+.15*H,Z+(ez+.21)*H,.054*H,.076*H,.058*H);
   oval(milk,head,side*(ex+.21)*H,Y+.196*H,Z+(ez+.225)*H,.024*H,.025*H,.026*H,6);
   if(cat||dog||bear){
    feature(base,head,[[.28,.33,.74,.079],[.56,.36,.721,.12],[.82,.35,.37,.076]]);
    oval(pale,head,side*.255*H,Y-(drop+.22)*H,Z+H*(snout-.073),.34*H,.25*H,.274*H)
   }
   if(!rex&&!croc&&!is('frill','plate')){
    const e=joint('ear'+side,head,side*H*.52,Y+H*.52,Z-H*.4);ears.push(e);
    const h=hare?2.7:bear||cat?1.37:dog?1.76:1.53,x=hare?.99:cat||dog?1.05:1.72;
    if(ele)feature(base,e,[[.62,.56,-.31,.21],[1.15,.26,-.49,.34,1.15],[1.75,0,-.66,.23,.99],[2.05,.16,-.72,.03]],14);
    else feature((t,v,p)=>p.z>Z-H*(.34+t*.59)&&t>.24&&t<.87?C(0x956657):shade,e,
     [[.41,.49,-.33,.184],[x*.72,h*.675,-.44,.351,.193],[x*.938,h*.929,-.65,.21,.1],[x,h,-.73,.008]]);
   }
   if(deer){
    const size=(/Roe|Sika/.test(n)?.6:/Elk|elk|Moose|Caribou|Reindeer/.test(n)?1.29:1);
    const beam=pts=>feature((t)=>horn.clone().lerp(bone,t*.96),head,pts.map(([x,y,z,w])=>[.42+x*size,.56+y*size,z*size,w]),8);
    beam([[0,0,-.09,.192],[.18,.78,-.23,.16],[.8,1.71,-.75,.142],[1.38,2.78,-1.82,.102],[1.69,3.57,-2.41,.073],[1.45,4.37,-2.69,.007]]);
    beam([[.126,.64,-.19,.124],[.35,1.19,.65,.083],[.443,1.96,1.16,.006]]);
    for(let i=0;i<(size<1?1:4);i++)beam([[.79+i*.24,1.7+i*.556,-.74-i*.54,.127],[1.16+i*.31,2.24+i*.558,-.34-i*.52,.073],[1.21+i*.26,3.22+i*.525,-.27-i*.47,.004]]);
    if(f==='moose')feature(horn,head,[[1,2.03,-.94,.16],[1.81,3.23,-1.5,.57,1.09],[2.5,4.91,-2.59,.04]]);
   }
   if(is('horn','goat','ox','frill','wing','tower')){
    let h=f==='tower'?1.66:f==='ox'?1.27:f==='frill'?2.18:f==='goat'?2.47:3.91;
    let x=f==='ox'?2.04:1.08;
    feature(t=>shade.clone().lerp(bone,.76*t),head,[[.46,.46,-.14,.245],[x*.89,h*.48,-.3,.213],[x,h*.88,f==='frill'?.96:-.94,.126],[x*.87,h,f==='frill'?1.88:-1.49,f==='tower'?.143:.006]])
   }
   if(ele||boar||f==='saber')feature(bone,head,ele?[[.44,-.61,.7,.189],[.69,-1.43,1.39,.15],[.97,-1.55,2.28,.103],[1.11,-.88,3.09,.008]]:boar?[[.45,-1.34,1.39,.139],[.82,-1.12,1.67,.092],[.95,-.64,1.73,.005]]:[[.4,-.58,.81,.136],[.403,-1.11,.85,.105],[.44,-1.82,.61,.004]]);
   if(croc||rex||cat||dog)for(let i=0;i<(croc?11:rex?7:2);i++){
    let t=.58+.38*i/(croc?10:rex?6:1),z=t*snout,y=-drop*t-.245;
    feature(bone,head,[[mouth*.79,y,z,.081],[mouth*.8,y-(i===0?.344:.202),z,.004]],6)
   }
   for(const fore of [-1,1]){
    const arm=rex&&fore>0,paw=runner||hare||croc||rex,bulk=ele||big||bear,rad=arm?.058:bulk?.141:hare?.1:fore<0?.104:.078;
    const z=L*(rex&&fore<0?-.25:fore*.593),x=side*W*(croc?1.14:.666),y=B-.021,
      bottom=arm?.426:0,kz=z-fore*(croc?.32:hare?.23:bulk?.038:fore>0?.046:.101),az=z+fore*(hare?.152:bulk?.016:.033),ky=mix(bottom,y,.55),ay=mix(bottom,y,.192),kx=x*(croc?1.89:1),ax=x*(croc?1.68:1);
    const hip=joint('upper'+side+':'+fore,fore>0?spine:root,x,y,z),knee=joint('lower'+side+':'+fore,hip,kx,ky,kz),
     foot=joint('foot'+side+':'+fore,knee,ax,ay,az);
    legs.push({hip,knee,foot,fore,side,arm});
    const r=rad*(fore<0?1.13:1);
    sweep([[x*.88,y+D*.73,z,r*.32],[x*.89,y+D*.34,z,r*1.14,r*1.58],[x,y-.052,z,r*1.19,r*1.69],
     [mix(x,kx,.59),mix(y,ky,.56),mix(z,kz,.48),r*.944,r*1.21],[kx,ky,kz,r*.676,r*.784],
     [mix(kx,ax,.49),mix(ky,ay,.49),mix(kz,az,.54),r*(bulk?.906:.466)],[ax,ay,az,r*(bulk?.835:.54)],
     [ax,bottom+.068,az+.016,r*(bulk?.847:.462)],[ax,bottom+.039,az+.035,r*.361]],
     (t,v)=>base.clone().lerp(shade,ramp(.51,1,t)*.65).lerp(pale,.19*ramp(.25,.89,v)),
     t=>t<.34?blend(fore>0?spine:root,hip,t*4.8):t<.639?blend(hip,knee,(t-.359)*3.77):blend(knee,foot,(t-.675)*5),12,3);
    const toes=paw?3:hoof?2:1;
    for(let i=0;i<toes;i++){
     let dx=(i-(toes-1)/2)*r*.48;
     oval(paw?shade:ink,foot,ax+dx,bottom+.049,az+.053,r*(toes===1?.82:.349),.053,r*(hare?1.77:1.08),8)
    }
   }
   if(f==='wing'){
    const w=joint('wing'+side,spine,side*.14,B+.14,.28);wings.push(w);
    for(let j=0;j<11;j++)sweep([[side*.13,B+.14,.28,.054],[side*.85,B+.57,.34-j*.072,.065,.146],[side*(2.2-j*.09),B+.27-j*.057,.13-j*.128,.006]],t=>base.clone().lerp(shade,t),w,7,3)
   }
  }
  if(is('rhino','frill'))sweep([[0,Y-H*.62,Z+H*1.49,.1],[0,Y+.053,Z+H*1.73,.082],[0,Y+.33,Z+H*2.08,.004]],bone,head);
  if(f==='frill')oval(shade,head,0,Y+.18,Z-.143,.56,.49,.117,22);
  if(f==='stripe'||f==='tower'){
   sweep([[0,B+D*.7,.11,.047],[0,B+D,.265,.054],[0,B+D+.127,.329,.058],[0,Y+.046,Z-.191,.043],[0,Y+.096,Z-.062,.023]],shade,t=>blend(spine,neck,t*2.4),8,4)
  }
  if(f==='mane'||f==='ox'||f==='hyena'){
   let lion=f==='mane';
   if(lion)oval(shade,head,0,Y-.051,Z-.152,.295,.347,.191,22);
   for(let i=0;i<38;i++){
    const a=i*2.4,u=lion?cos(a)*.28:sin(i)*.036,y=lion?Y+sin(a)*.31:mix(B+D,Y+H,i/38),z=lion?Z-.128:mix(.02,Z-.18,i/38);
    sweep([[u*.51,y,z,.052],[u,y+.023,z-.04,.075],[u*1.24,y+(lion?sin(a)*.104-.12:.102),z-.14-.044*cos(i),.003]],shade, lion?head:i<12?spine:neck,6,1)
   }
  }
  if(f==='plate'||croc||rex)for(let j=0;j<13;j++){
   let z=L*(j-6)/7,d=f==='plate'?.32:.071;
   sweep([[0,B+D*.63,z,d*.47],[0,B+D,z,d*.31],[0,B+D+d,z-.058,.002]],shade,z<0?root:spine,7)
  }
  const tip=joint('tailTip',tail,0,B-.21,-L*1.26);
  const long=rex||croc,brush=dog||/fox/.test(n),short=deer||hare||f==='goat';
  sweep([[0,B+D*.45,-L*.812,long?.232:.062],[0,B+.015,-L*1.01,long?.174:brush?.092:.054],
   [0,B-.21,-L*1.26,long?.152:brush?.131:short?.012:.041],
   [0,short?B-.23:long?B-.18:.299,-L*(short?1.272:long?1.97:cat?1.66:brush?1.55:1.23),long?.073:brush?.082:short?.007:.035],
   [0,short?B-.24:long?B-.13:cat?.379:.211,-L*(short?1.29:long?2.79:cat?1.978:brush?1.78:1.24),.004]],
   t=>base.clone().lerp(short||/fox/.test(n)?milk:shade,ramp(.52,1,t)),t=>blend(tail,tip,(t-.34)*3),10,3);
  let trunk;
  if(ele){
   trunk=joint('trunk',head,0,Y-.38,Z+.335);
   sweep([[0,Y,Z+.134,.164],[0,Y-.18,Z+.292,.12],[0,Y-.47,Z+.371,.085],[0,.16,Z+.48,.056],[0,.14,Z+.64,.047],[0,.226,Z+.698,.039]],base,t=>blend(head,trunk,(t-.26)*4),14,4)
  }
  const geo=new T.BufferGeometry();
  for(let [name,arr,size] of [['position',P,3],['color',A,3],['uv',U,2],['skinWeight',K,4]])geo.setAttribute(name,new T.Float32BufferAttribute(arr,size));
  geo.setAttribute('skinIndex',new T.Uint16BufferAttribute(J,4));geo.setIndex(I);geo.computeVertexNormals();
  const mat=std(0xffffff,{...bake(skin?'skin':'fur',2),vertexColors:true,roughness:.982});
  if(boss){mat.emissive.copy(base);mat.emissiveIntensity=.36}
  const pattern=f==='stripe'?1:f==='tiger'?2:f==='tower'?3:is('spots','hyena')?4:/Chital|Sika|Fallow/.test(n)?5:0;
  if(pattern){
   mat.customProgramCacheKey=()=> 'pelt'+pattern;
   mat.onBeforeCompile=shader=>{
    shader.vertexShader='varying vec3 restCoord;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nrestCoord=position;');
    shader.fragmentShader='varying vec3 restCoord;\n'+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
     vec3 bP=restCoord; float bY=bP.y,bZ=bP.z;
     float warp=sin(9.*bY+6.*bZ)*.71+sin(16.*bZ-13.*bY)*.55+.21*sin(35.*bY);
     float v=sin(46.*bZ+warp+3.7*bY+1.8*sin(bZ*7.)+6.*max(0.,.48-bY));
     vec2 cell=vec2(bZ+.37*abs(bP.x),bY)*${pattern===3?'6.':'10.'}+.095*vec2(warp,cos(26.*bZ));
     vec2 c=floor(cell);float nearestD=5.,nextD=5.;
     for(int i=-1;i<=1;i++)for(int k=-1;k<=1;k++){
       vec2 g=c+vec2(float(i),float(k));
       vec2 q=g+.16+.68*fract(sin(vec2(dot(g,vec2(17.7,65.3)),dot(g,vec2(95.6,16.8))))*4192.77)-cell;
       float ds=dot(q,q);nextD=min(nextD,max(ds,nearestD));nearestD=min(ds,nearestD);
     }
     float band=smoothstep(.03,.095,nextD-nearestD);
     ${pattern===1?'diffuseColor.rgb*=1.-.968*smoothstep(-.16,.08,v);':pattern===2?'diffuseColor.rgb*=1.-.94*smoothstep(.42,.64,v)*smoothstep(.46,.74,bY);':pattern===3?'diffuseColor.rgb*=mix(vec3(1.43,1.63,2.),vec3(.35,.24,.18),band);':pattern===4?'diffuseColor.rgb*=1.-.9*(1.-smoothstep(.046,.081,nearestD));':'diffuseColor.rgb+=vec3(.54,.47,.38)*(1.-smoothstep(.013,.038,nearestD))*smoothstep(.64,.87,bY);'}
    `);
   }
  }
  return {geo,mat,spec,legs,ears,wings,neck,head,jaw,tail,tip,trunk,spine,B,W,Y,Z,L,H,hare,runner,croc,rex}
 }
 const spare=[];
 function retire(r){
  scene.remove(r.m);r.display=null;
  if(spare.length<12)spare.push(r);else r.m.skeleton.dispose()
 }
 function create(s,grade){
  const idx=spare.findIndex(r=>r.s===s&&r.grade===grade);
  if(idx>=0){const r=spare.splice(idx,1)[0];r.feed=r.pace=0;r.last=time;scene.add(r.m);return r}

  const cacheKey=s.id+":"+grade;
  let b=blueprints.get(cacheKey);if(!b){b=build(s,grade);blueprints.set(cacheKey,b)}
  const m=new T.SkinnedMesh(b.geo,b.mat),bones=[];
  for(let {name,parent,x,y,z} of b.spec){
   const o=new T.Bone();bones.push(o);o.name=name;o.position.set(x,y,z);
   if(parent<0)m.add(o);else{let p=b.spec[parent];o.position.sub(V(p.x,p.y,p.z));bones[parent].add(o)}
  }
  m.bind(new T.Skeleton(bones));m.boundingSphere=new T.Sphere(V(0,1,0),4);m.receiveShadow=true;m.scale.setScalar(s.h);scene.add(m);
  return {b,bones,m,s,phase:0,last:time,feed:0,pace:0}
 }
 let stamp=0;
 function begin(){stamp++}
 function finish(){
  for(let [id,r] of live)if(r.stamp!==stamp){
   r.m.visible=false;if(time-r.last>2){retire(r);live.delete(id)}
  }
  if(blueprints.size>44){
   const used=new Set([...live.values(),...spare].map(v=>v.b));
   for(let [key,b] of blueprints)if(!used.has(b)){
    b.geo.dispose();b.mat.dispose();blueprints.delete(key);
    if(blueprints.size<=36)break
   }
  }
 }
 function show(a,d){
  const s=species[a.s],id=a.id;
  let r=live.get(id);
  if(r&&(r.s!==s||r.grade!==a.grade)){retire(r);live.delete(id);r=null}
  if(!r){r=create(s,a.grade);r.grade=a.grade;r.phase=a.id*2.46;live.set(id,r)}
  const {b,bones:o,m}=r,dt=clamp(time-r.last,0,.12),dead=a.state==='down',
    speed=dead?0:a.speed||0,run=clamp((speed-2)/3),charge=a.state==='charge',attack=a.state==='attack',warn=a.state==='warn'||a.state==='windup';
  m.scale.setScalar(s.h*(a.size||1));r.stamp=stamp;r.last=time;m.visible=true;m.castShadow=d<[25,46,62][quality];
  r.phase+=dt*(speed>.02?min(23,4.8+speed*1.59/s.h):0);
  r.pace=mix(r.pace,min(1,speed*.64),clamp(dt*12));r.feed=mix(r.feed,!speed&&['graze','eat'].includes(a.state)?1:0,clamp(dt*3.2));
  // Blend network steps without changing the host's hit tests.
  if(playing&&role==='guest'){
   const k=r.display&&dt>0&&dist(r.display,a)<6?1-Math.exp(-dt*17):1;
   const v=r.display??={x:a.x,y:a.y,z:a.z,yaw:a.yaw,day,roll:a.roll||0};
   for(const key of ['x','y','z'])v[key]=mix(v[key],a[key],k);
   v.yaw+=wrapped(a.yaw-v.yaw)*k;v.day=mix(v.day,day,k);
   v.roll=mix(v.roll,a.roll||0,k);
   a={...a,...v}
  }
  const fall=dead?clamp((a.roll||0)/1.54):0;
  const t=(a.previewTime??(role==='guest'?a.day??day:day))+a.id*1.77,beat=r.phase,pace=r.pace*(1-fall),breath=sin(t*2.33)*(1-fall),
    nibble=r.feed*(.91+.068*sin(t*3)),strike=attack?max(0,sin(t*10)):0;
  m.position.set(a.x,(a.y??ground(a.x,a.z))+s.h*(fall*(b.W-b.B)+pace*(.016+.034*run)*sin(beat*2)),a.z);
  m.rotation.set(0,a.yaw,fall*1.54,'YXZ');
  // Roll around the rib cage instead of the soles.
  m.position.y+=s.h*b.B*(1-cos(fall*1.54));
  m.position.x+=cos(a.yaw)*sin(fall*1.54)*s.h*b.B;
  m.position.z-=sin(a.yaw)*sin(fall*1.54)*s.h*b.B;
  o[b.spine].rotation.set(.012*breath+.047*pace*sin(beat)-strike*.089,.038*pace*cos(beat),0);
  o[b.neck].rotation.set((1-fall)*(.037*breath+.05*pace*cos(beat)+nibble*(b.croc?.13:b.runner?.68:s.f==='trunk'?.08:s.f==='tower'?1.89:1.53)
    +(charge?.53:0)+(warn?-.21+.132*sin(t*17):0)+strike*.39),.14*sin(t*.98)*(1-pace)*(1-fall),0);
  o[b.head].rotation.set(-o[b.neck].rotation.x*.29+.08*nibble*sin(6*t)+.043*sin(1.1*t)*(1-fall),.093*sin(t*1.58)*(1-fall),.039*breath);
  o[b.jaw].rotation.x=strike*.53+(warn?.31:0)+nibble*(.08+.062*sin(t*7))+.084*fall;
  o[b.tail].rotation.y=(1-fall)*(.21*sin(t*2.34)+pace*.19*sin(beat));o[b.tip].rotation.y=(1-fall)*.33*sin(t*2.34-.84);
  if(b.trunk)o[b.trunk].rotation.set(.19*sin(t*2.1)-.7*strike,.21*sin(t),0);
  b.ears.forEach((e,i)=>o[e].rotation.z=(1-fall)*(.32*Math.pow(max(0,sin(3*t+i)),19)-.12*pace));
  b.wings.forEach((w,i)=>o[w].rotation.z=(2*i-1)*(.4*sin(t*4)*(1-fall)-fall*.41));
  for(let {hip,knee,foot,fore,side,arm} of b.legs){
   const phase=beat+(fore>0?pi:0)+(side>0?mix(pi,.66,run):0),stride=pace*sin(phase)*(arm?.28:.39+run*.195),
    fold=pace*max(0,cos(phase))*(.54+run*.44),flick=warn&&fore>0&&side>0?max(0,sin(t*13))*.55:0;
   o[hip].rotation.x=stride+fore*fold*.45-flick+fall*(.27*fore+.19*side);
   o[knee].rotation.x=-fore*fold+flick*1.36+fall*fore*.4;
   o[foot].rotation.x=-stride+fore*fold*.65;
  }
  if(s.t===3)bossHalo(a,s);
 }
 // Return joint centers in world coordinates. On the host, distant guests' animals
 // may never have been rendered, so reconstruct the pose without allocating a mesh.
 function vitals(a){
  const b=shapes[a.s],h=species[a.s].h*(a.size||1),r=live.get(a.id),origin=V(a.x,a.y,a.z);
  let head,heart;
  if(r&&r.s.id===a.s&&r.m.visible&&time-r.last<.16){
   const skull=r.bones[r.b.head],chest=r.bones[r.b.spine];
   head=skull.localToWorld(V(0,-b.H*.08,b.H*.16));
   heart=chest.localToWorld(V(0,-b.D*.29,b.L*.43));
   // Keep the rendered joint offsets, but advance with the current physics step.
   const delta=V(a.x-r.m.position.x,0,a.z-r.m.position.z);
   head.add(delta);heart.add(delta)
  }else{
   const t=day+a.id*1.77,pace=min(1,(a.speed||0)*.64),feed=!pace&&['graze','eat'].includes(a.state)?(.91+.068*sin(t*3)):0;
   const angle=.037*sin(t*2.33)+feed*(b.croc?.13:b.runner?.68:b.ele?.08:b.f==='tower'?1.89:1.53)
    +(a.state==='charge'?.53:a.state==='warn'||a.state==='windup'?-.21+.132*sin(t*17):a.state==='attack'?.39*max(0,sin(t*10)):0);
   const pivot=V(0,b.B,b.L*.53);
   head=V(0,b.Y-b.H*.08,b.Z+b.H*.16).sub(pivot).applyEuler(new T.Euler(angle,.14*sin(t*.98)*(1-pace),0)).add(pivot);
   heart=V(0,b.B-b.D*.29,b.L*.43);
   for(let v of [head,heart])v.multiplyScalar(h).applyAxisAngle(up,a.yaw).add(origin)
  }
  return {head,heart,skull:b.H*h*1.13,core:min(b.W*.74,b.D*.61)*h,b}
 }
 return {begin,finish,show,live,blueprints,vitals}
})();
