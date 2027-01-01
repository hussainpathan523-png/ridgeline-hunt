let lastRigPacket=0,rideView='',transition=0,fromEye=V(),fromRot=new T.Quaternion(),motorSound,gasTouch=0,brakeTouch=0;
function engineAudio(){
 if(!audioCtx)return;let t=audioCtx.currentTime,p=selfP(),v=playing&&mounted(p)?fleet[p.ride]:null;
 if(!v&&playing)v=fleet.find(a=>a.seats[0]&&dist(a,p)<55);
 if(!motorSound&&v){
  let gain=audioCtx.createGain(),filter=audioCtx.createBiquadFilter();gain.gain.value=0;filter.type='lowpass';filter.connect(gain).connect(audioCtx.destination);
  let notes=['sawtooth','triangle'].map(type=>{let a=audioCtx.createOscillator();a.type=type;a.connect(filter);a.start();return a});motorSound={gain,filter,notes}}
 if(!motorSound)return;
 let {gain,filter,notes}=motorSound;
 gain.gain.setTargetAtTime(v?.095/(1+dist(v,p)*.14):0,t,.08);
 if(v){let rev=abs(v.v)/rigs[v.id].max,base=[38,72,48,55][rigs[v.id].type]*(1+rev*2.3+.014*sin(time*26));
 notes.forEach((o,i)=>o.frequency.setTargetAtTime(base*(i?2.013:1),t,.055));filter.frequency.setTargetAtTime(240+rev*560,t,.055)}
}
function roar(x,z){
 if(!audioCtx||!selfP()||dist(selfP(),{x,z})>85)return;
 let a=audioCtx,t=a.currentTime,g=a.createGain(),f=a.createBiquadFilter();f.frequency.value=295;f.connect(g).connect(a.destination);
 g.gain.setValueAtTime(.001,t);g.gain.exponentialRampToValueAtTime(.24/(1+.05*dist(selfP(),{x,z})),t+.058);g.gain.exponentialRampToValueAtTime(.001,t+.91);
 for(let n of [61,85,104]){
 let o=a.createOscillator();o.type='sawtooth';o.frequency.setValueAtTime(n,t);o.frequency.linearRampToValueAtTime(n*1.35,t+.16);o.frequency.exponentialRampToValueAtTime(n*.5,t+.88);o.connect(f);o.start();o.stop(t+.94)}
}
const dustCount=280,dustGeo=new T.BufferGeometry(),dustPos=new Float32Array(dustCount*3),dustAge=new Float32Array(dustCount),dustPool=Array.from({length:dustCount},()=>({life:0}));let dustIndex=0;
dustGeo.setAttribute('position',new T.BufferAttribute(dustPos,3));dustGeo.setAttribute('weight',new T.BufferAttribute(dustAge,1));
let dustPoints=new T.Points(dustGeo,new T.ShaderMaterial({transparent:true,depthWrite:false,vertexShader:`attribute float weight;varying float alpha;void main(){vec4 eyeP=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*eyeP;alpha=weight;gl_PointSize=weight>0.?clamp(540.*(1.18-weight)/max(.1,-eyeP.z),1.,130.):0.;}`,fragmentShader:`varying float alpha;void main(){float q=length(gl_PointCoord-.5);gl_FragColor=vec4(.78,.65,.45,(1.-smoothstep(.06,.5,q))*alpha*.42);}`}));
dustPoints.frustumCulled=false;scene.add(dustPoints);
function motes(dt){
 function puff(x,z){
 let a=dustPool[dustIndex++%dustCount];Object.assign(a,{x:x+random()-.5,z:z+random()-.5,y:ground(x,z)+.19,life:1,v:.47+random()*.65})}
 for(let v of fleet)if(!v.off&&v.y>0&&v.onGround&&abs(v.v)>3&&dist(v,selfP())<120){
  let c=rigs[v.id];for(let s of c.track?[-1,1]:[0]){let a=rigPoint(v,s*c.track,c.base);puff(a.x,a.z)}}
 for(let a of animals)if(a.onGround&&(a.state==='charge'||a.state==='warn')&&dist(a,selfP())<120)puff(a.x,a.z);
 dustPool.forEach((a,i)=>{dustAge[i]=max(0,a.life-=dt*1.25);if(a.life<=0)return;
 a.y+=dt*a.v;a.x+=dt*.49;dustPos.set([a.x,a.y,a.z],i*3)});
 dustGeo.attributes.position.needsUpdate=dustGeo.attributes.weight.needsUpdate=true
}
function driveInput(p){
 p.steering=clamp(joyX+(keys.KeyD?1:0)-(keys.KeyA?1:0),-1,1);
 p.throttle=clamp((keys.KeyW||gasTouch?1:0)-(keys.KeyS||brakeTouch?1:0)-joyZ,-1,1);
 p.pitch=clamp(p.pitch,-1.05,.98);p.yaw=clamp(p.yaw,-2.45,2.45);ads=holding=false
}
function rideCamera(dt){
 let p=selfP(),key=mounted(p)?p.ride+'-'+p.seat:'';
 if(key!==rideView){rideView=key;transition=.38;fromEye.copy(previousEye);fromRot.copy(previousRot);clearInput();ads=false;nextUI=0}
 if(mounted(p)){
  let c=rigs[p.ride],g=models[p.ride].g,[x,z]=c.seats[p.seat];
  cam.position.set(x,c.eye,z).applyQuaternion(g.quaternion).add(g.position);
  cam.quaternion.copy(g.quaternion).multiply(new T.Quaternion().setFromEuler(new T.Euler(p.pitch,p.yaw,0,'YXZ')));
  cockpit.ride(cam,p,g);cam.fov=mix(cam.fov,72,1-Math.exp(-dt*14));cam.updateProjectionMatrix()}
 if(transition>0){transition=max(0,transition-dt);let k=smooth(transition/.38);cam.position.lerp(fromEye,k);cam.quaternion.slerp(fromRot,k)}
 previousEye.copy(cam.position);previousRot.copy(cam.quaternion)
}
const previousEye=V(0,11.66,5),previousRot=new T.Quaternion();
function driveHud(p){
 let v=mounted(p)?fleet[p.ride]:nearestRig(p);
 $('pad').classList.toggle('riding',mounted(p));$('pad').classList.toggle('passenger',mounted(p)&&!driver(p));
 $('ride').hidden=!v;$('ride').textContent=mounted(p)?'Exit vehicle':'Enter vehicle';$('ret').hidden=mounted(p);
 if(!v)return;
 let c=rigs[v.id],seats=v.seats.filter(Boolean).length+'/'+c.seats.length;
 if(mounted(p)){
 $('ammo').innerHTML=c.name+' · '+Math.ceil(v.hp)+' HP<br><strong>'+Math.round(abs(v.v)*3.6)+'</strong> km/h '+(v.v<-.2?'R':'');
 $('prompt').textContent=(driver(p)?'Driver':'Passenger')+' · '+seats+(touch?'':' · E exit');$('scan').textContent=''
 }else if(!p.channel)$('prompt').textContent=(touch?'':'E · ')+c.name+' · '+(v.hp?seats:Math.ceil(v.repair)+'s repair')
}
