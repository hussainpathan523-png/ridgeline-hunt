const hunterLife=(()=>{
 let distance=0,side=1,noise=null,watching=false;
 function step(p,travel,swim){
  if(!p.walking||!p.onGround||p.fallen||mounted(p)||swim||panel||travel<.001){
   distance=0;return
  }
  distance+=travel;
  const stride=p.prone?.79:p.crouch?1.2:p.sprint?2.65:1.92;
  if(distance<stride)return;
  distance%=stride;
  const a=audioCtx;
  if(!a||a.state!=='running')return;
  if(!noise){
   noise=a.createBuffer(1,Math.ceil(a.sampleRate*.44),a.sampleRate);
   const data=noise.getChannelData(0);
   for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1
  }
  side=-side;
  const t=a.currentTime,h=ground(p.x,p.z),wet=h<.18,rocky=h>63&&h<145;
  const vol=p.prone?.17:p.crouch?.36:p.sprint?1.23:1;
  const pan=a.createStereoPanner?.();
  if(pan){pan.pan.value=.14*side;pan.connect(a.destination)}
  function strike(delay,frequency,duration,amount){
   const src=a.createBufferSource(),filter=a.createBiquadFilter(),gain=a.createGain(),at=t+delay;
   src.buffer=noise;src.playbackRate.value=.91+Math.random()*.17;
   filter.type='bandpass';filter.frequency.value=frequency*(1+side*.043);filter.Q.value=.8;
   gain.gain.setValueAtTime(.0001,at);gain.gain.linearRampToValueAtTime(amount*vol,at+.009);
   gain.gain.exponentialRampToValueAtTime(.0001,at+duration);
   src.connect(filter).connect(gain).connect(pan||a.destination);
   src.start(at,Math.random()*.07);src.stop(at+duration+.01)
  }
  strike(0,rocky?275:148,.16,.62);
  strike(.021,wet?2550:rocky?1690:h>=145?940:1150,p.prone?.3:.17,wet?.17:.105);
  if(wet)strike(.07,1360,.22,.12)
 }
 const overlay=document.createElement('div');
 overlay.style.cssText='position:fixed;inset:0;z-index:42;display:none;pointer-events:none;text-align:center;color:#fff4dd;background:radial-gradient(ellipse,transparent 30%,#290809a6 95%);text-shadow:0 2px 9px #000';
 overlay.innerHTML='<div style="position:absolute;bottom:12%;width:100%"><strong style="font:800 clamp(24px,4vw,48px) Arial;letter-spacing:.1em">HUNTER DOWN</strong><div style="font:600 13px monospace;color:#ffcd82;margin-top:8px"></div></div>';
 document.body.append(overlay);
 function reset(){watching=false;distance=0;overlay.style.display='none';overlay.style.backgroundColor='transparent'}
 function update(p){
  if(!p.fallen){
   if(watching){
    reset();clearInput();$('hud').hidden=false;$('pad').hidden=!touch;nextUI=0;
    cam.position.set(p.x,p.y+eyeHeight(p),p.z);cam.rotation.set(p.pitch,p.yaw,0,'YXZ');
    previousEye.copy(cam.position);previousRot.copy(cam.quaternion)
   }
   return
  }
  if(!watching){
   watching=true;clearInput();distance=0;
   for(const id of ['outpost','legends','reservePanel'])if($(id).open)$(id).close();
   panel='';$('panel').hidden=$('hud').hidden=$('pad').hidden=true;
   overlay.style.display='block'
  }
  const t=RESPAWN-p.fallen,f=ramp(0,1.25,t),angle=p.yaw+1.18+.42*f;
  const r=3.1+.7*f,x=p.x+sin(angle)*r,z=p.z+cos(angle)*r;
  cam.position.set(x,max(p.y+1.5+f*1.45,ground(x,z)+.75),z);
  cam.lookAt(p.x,p.y+1-.65*f,p.z);cam.fov=57;cam.updateProjectionMatrix();
  overlay.firstChild.style.opacity=ramp(.38,.92,t);
  overlay.firstChild.lastChild.textContent='Returning to camp in '+Math.ceil(p.fallen)+' s';
  overlay.style.backgroundColor='rgba(5,10,10,'+ramp(2.32,2.94,t)+')'
 }
 function pose(g,p,span,bend){
  const {torso,head,weapon,limbs,label}=g.data;
  const t=RESPAWN-p.fallen,k=ramp(.08,.62,t),f=ramp(.38,1.16,t),low=p.prone?1:f;
  const dip=sin(pi*clamp(t/.65)),slump=ramp(.06,.85,t);
  const floorY=max(-.37,ground(p.x,p.z));
  g.position.set(p.x,mix(p.y,floorY,k),p.z);
  g.quaternion.setFromAxisAngle(up,p.yaw);
  if(floorY>0)g.quaternion.premultiply(new T.Quaternion().setFromUnitVectors(up,getTerrainNormal(p.x,p.z)).slerp(new T.Quaternion(),1-low));
  label.hidden=true;weapon.visible=false;
  const hips=V(.06*low,mix((p.crouch?.61:.917)-k*(p.crouch?.19:.48),.19,low),.08*k+.18*low);
  torso.position.copy(hips);
  torso.rotation.set(mix(-.12-.37*dip,-1.54,low),.1*dip,.13*slump);
  head.rotation.set(-.35*dip,.14+.75*low,.19*slump);
  for(const l of limbs){
   const s=l.side,hip=hips.clone().add(V(.105*s,0,0));
   const ankle=V(s*(.14+.12*low),.085,.05+.27*k+low*(.63+.05*s));
   const knee=bend(hip,ankle,V(.35*s,.12,-1),.422);
   knee.lerp(V(.235*s,.113,.56+.04*s),low);knee.y=max(.105,knee.y);
   span(l.thigh,knee,hip);span(l.shin,ankle,knee);
   l.foot.position.copy(ankle);l.foot.rotation.set(-low*1.35,-.28*s,.13*s*low);
   const shoulder=V(.213*s,.489,0).applyQuaternion(torso.quaternion).add(hips);
   const hand=V(s*(.34+.19*slump),max(.08,shoulder.y-.5),-.29+.25*s*slump);
   const elbow=bend(shoulder,hand,V(.7*s,-1,.4),.348);elbow.y=max(.09,elbow.y);
   span(l.upper,shoulder,elbow);span(l.fore,elbow,hand);l.hand.position.copy(hand)
  }
 }
 return {step,update,reset,pose}
})();
