// Viewmodel and audiovisual effects
const view=new T.Scene,eye=new T.PerspectiveCamera(58,1,.01,6),gun=new T.Group(),flash=new T.Sprite(new T.SpriteMaterial({map:glowTex,color:0xffb03e,blending:T.AdditiveBlending,depthWrite:false})),walnut=std(0x6b3921,bake('bark',2)),rubber=std(0x13191a),brass=std(0xb88d46,{metalness:.48}),sleeve=std(0x414c36),glass=std(0x235861);
view.add(gun,new T.HemisphereLight(0xffe6cf,0x697577,1.9));let key=new T.DirectionalLight(0xffedd2,2.2);key.position.set(-3,4,2);view.add(key);
let equipped=-1,kick=0,ads=false,zoom=4,aiming=0,walkTime=0,audioCtx,fx=[],tracerMat=new T.MeshBasicMaterial({color:0xffd577});
const receivers=new Map(),localLoad={};
let finishShown=-1;
function activeFinish(i){const n=journal.bag().active;return catalog[n]?.kit===i?n:-1}
function buildGun(i){
 finishShown=activeFinish(i);
 const item=catalog[finishShown],slot=i+8*(finishShown+1);
 equipped=i;gun.clear();
 if(receivers.has(slot)){
  gun.add(receivers.get(slot));armory.attach(i);flash.position.set(0,.024,i===5?-.5376:-1.1536);gun.add(flash);return
 }
 let bow=i===3,cross=i===4,pistol=i===5,spear=i===6,L=pistol?.48:1.03;
 function tube(m,x,y,z,r,l){return piece(gun,cyl,m,x,y,z,r,l,r,pi/2)}
 function block(m,x,y,z,w,h,d){return piece(gun,box,m,x,y,z,w,h,d)}
 if(spear){
  tube(walnut,0,0,-.68,.023,1.94);
  for(let j=0;j<6;j++)tube(j%2?brass:rubber,0,0,-1.48-.022*j,.029,.021);
  piece(gun,new T.OctahedronGeometry(1),metal,0,0,-1.73,.071,.02,.195);
  tube(brass,0,0,-1.697,.009,.245)
 }
 else if(bow||cross){/* Articulated rig is installed by armory.attach. */}
 else{
 block(i===1||i===7?rubber:walnut,0,-.052,-.33,.094,.108,.61);block(metal,0,.007,-.32,.086,.087,.34);
 tube(metal,0,.022,-L*.69,.029,L*.77);tube(rubber,0,.022,-L*1.06,.033,.052);
 if(i===2)tube(metal,0,-.048,-.7,.029,.49);
 
 if(i===7)tube(glass,.054,.048,-.49,.022,.29);
 for(let j=0;j<13;j++)block(rubber,0,.058,-.24-j*.017,.084,.018,.009);
 if([0,1,7].includes(i)){for(let z of [-.27,-.46]){block(metal,0,.094,z,.047,.08,.035);tube(rubber,0,.132,z,.056,.034)}
 tube(metal,0,.132,-.365,.048,.41);tube(rubber,0,.132,-.212,.065,.13);tube(glass,0,.132,-.145,.054,.006);tube(rubber,0,.132,-.55,.072,.132);
 piece(gun,cyl,rubber,0,.191,-.36,.031,.05,.031);for(let j=0;j<6;j++)tube(metal,0,.132,-.166-.009*j,.067,.004)}
 else block(brass,0,.065,-L,.009,.032,.02);
 }
 if(item)styleGun(item,gun,block,tube);
 const receiver=new T.Group();receiver.add(...gun.children.slice());bundle(receiver);
 receivers.set(slot,receiver);gun.add(receiver);
 armory.attach(i);
 flash.position.set(0,.024,-L*1.12);flash.scale.setScalar(.41);gun.add(flash)}
const reports=new Map();
function sound(i,dist){
 if(!audioCtx)return;let a=audioCtx,n=a.sampleRate*.32|0,quiet=[3,4,6,7].includes(i),key=(quiet?4:0)+floor(random()*4),b=reports.get(key);
 if(!b){b=a.createBuffer(1,n,a.sampleRate);reports.set(key,b);const data=b.getChannelData(0);
 for(let j=0;j<n;j++)data[j]=(random()-.5)*Math.exp(-j/n*(quiet?28:9))}
 let src=a.createBufferSource(),g=a.createGain(),filter=a.createBiquadFilter();filter.frequency.value=quiet?1800:860;g.gain.value=(quiet?.29:1.3)/(1+dist*.055);src.buffer=b;src.connect(filter).connect(g).connect(a.destination);src.start()}
function stopArrow(id,sequence){for(const e of fx)if(e.arrow&&e.owner===id&&e.sequence===sequence)e.life=0}
function effects(id,i,o,v,sequence){
 let p=selfP();if(!p)return;let from=V(...o),velocity=V(...v);sound(i,dist(p,from));
 if(id===me){kick=1;p.pitch=clamp(p.pitch+armory.shot(i),-1.5,1.5);
 if([0,1,2].includes(i)){const shell=runtime.take('case',()=>piece(scene,cyl,brass,0,0,0,.009,.039,.009));shell.position.set(p.x+.12*cos(p.yaw),from.y-.12,p.z-.12*sin(p.yaw));fx.push({obj:shell,v:V(2*cos(p.yaw),1.7,-2*sin(p.yaw)),life:.75,shell:true})}}
 if(i!==6){
  const arrow=[3,4,7].includes(i),obj=runtime.take(arrow?'arrow'+i:'tracer',()=>arrow?archery.missile(i):piece(scene,cyl,tracerMat,0,0,0,.007,1.8,.007));obj.position.copy(from);
  if(arrow){obj.position.copy(from).addScaledVector(velocity.clone().normalize(),.16)}
  obj.quaternion.setFromUnitVectors(arrow?V(0,0,-1):up,velocity.clone().normalize());
  fx.push({obj,v:velocity,life:arrow?3:.46,arrow,owner:id,sequence})
 }}
function drawGun(p,dt){
 if(equipped!==p.kit||finishShown!==activeFinish(p.kit)){buildGun(p.kit);kick=0;aiming=0;localLoad.active=false}
 const reload=loadProgress(localLoad,p,visualDelta);
 aiming=mix(aiming,ads&&!p.reload?1:0,1-Math.exp(-dt*17));kick=max(0,kick-visualDelta*5);
 armory.update(p,visualDelta,reload);
 if(ads&&p.kit===0&&!p.reload)return;eye.aspect=cam.aspect;eye.updateProjectionMatrix();render.clearDepth();render.render(view,eye)}
const people=new Map();
let winded=false;
let keys={},joyX=0,joyZ=0,rx=0,ry=0,stamina=100,holding=false,sensitivity=1,gyro=false,panel='',lastEpoch=0,fingers={},prevGyro=null;
const unlock=()=>{try{audioCtx??=new AudioContext();audioCtx.resume()}catch{}};
function lock(){if(!mouseReleased&&(!touch||matchMedia('(pointer:fine)').matches)&&playing&&!panel)try{render.domElement.requestPointerLock()?.catch(()=>{})}catch{}}
function look(x,y){if(selfP()?.fallen||!playing||panel)return;let p=selfP(),k=sensitivity*.0024*(touch?1.62:1)*cam.fov/64;
 p.yaw-=x*k;p.pitch=clamp(p.pitch-y*k,-1.51,1.51)}
function jump(){let p=selfP();p.prone=false;if(p.onGround&&stamina>6&&getTerrainNormal(p.x,p.z).y>=gradeLimit){p.vy=7.7;p.onGround=false;p.highestAirY=p.y;stamina-=6}}
function toggleAim(){ads=!ads;$('aim').classList.toggle('active',ads)}
function chooseSlot(n){
 let p=selfP(),i=slots(p)[n];if(i===p.kit)return;ads=false;holding=false;archery.cancel();command('swap',i)}
function swap(){let p=selfP();chooseSlot((slots(p).indexOf(p.kit)+1)%4)}
function stance(key){let p=selfP(),v=!p[key];p.crouch=p.prone=false;p[key]=v}
function use(){command('take')}
function clearInput(){archery.cancel();gasTouch=brakeTouch=0;keys={};ads=false;holding=false;joyX=joyZ=rx=ry=0;fingers={};for(let id of ['move','look'])$(id).removeAttribute('style'),$(id).firstChild.style.transform=''}
function closePanel(){panel='';$('panel').hidden=true;$('pad').hidden=!touch;lock()}
function scores(){let p=selfP();$('list').innerHTML=Object.values(players).sort((a,b)=>b.bank-a.bank).map(a=>'<p><b style="float:right">'+a.bank+' pts</b>'+a.name.replace(/[<>&]/g,'')+(a.id===me?' • YOU':'')+(a.online?'':' • offline')+'</p>').join('')+'<p>Carried value &nbsp; '+p.tags.reduce((a,b)=>a+b,0)+' pts</p>'}
function show(which){
 if(!playing)return;if(panel===which)return closePanel();
 panel=which;document.exitPointerLock?.();clearInput();$('pad').hidden=true;
 let p=selfP(),el=$('panel');el.hidden=false;
 el.innerHTML='<h3>'+ (which==='scores'?'Live standings':'Field guide')+' &nbsp; / &nbsp; '+(roomCode?'Room '+roomCode:'Solo')+'</h3>'+
 (which==='scores'?'<div id="list"></div>':'<p>WASD move · Shift sprint · C crouch · Z prone · Space jump<br>Left fire · Right aim<br>Bow: hold fire to draw, release to shoot · Wheel 4× / 8× · R reload<br>Esc frees the cursor · Click the game to resume<br>E enter / exit vehicle · WASD drive<br>1–4 weapons · F harvest · T return · Tab scores<br>J field journal · B market · H bandage · N medicine<br>P pets, traps and patrol map<br>L legendary board · Approach the posters beside the campfire to choose a territory</p><p>Stay still for 3 seconds to return. Damage interrupts travel. Tags bank on arrival. Live capture earns 50% extra. Pine forest · deer and wolves. Western grasslands · lions, bison and elephants. Marsh · hippos and crocodiles. Northern alpine · ibex and sheep. Snow belt above 145 m · polar bears. Beyond 1,140 m look for ancient and legendary tracks.</p><p id="frameMeter">Measuring frame rate…</p><label for="density">Graphics · vegetation and reflections</label><select id="density">'+qualityOptions+'</select><label for="limit">Frame limit</label><select id="limit"><option value="0">Default</option><option>30</option><option>45</option><option>60</option><option>90</option><option>120</option></select><label for="ambient">Wind and wildlife</label><input id="ambient" type="range" min="0" max="100"><button id="perfToggle">F3 · Performance monitor</button><label>Look sensitivity</label><input id="sens" type="range" min=".25" max="3" step=".05" value="'+sensitivity+'">'+(touch?'<button id="gyro">Gyroscope '+(gyro?'on':'off')+'</button>':''))+
 (safe(p)&&!mounted(p)?'<label>Camp armory</label><select id="armory">'+$('kit').innerHTML+'</select>':'')+ '<div class="row"><button onclick="window.lodge.open(&quot;journal&quot;)">J · Journal</button><button onclick="window.lodge.open(&quot;market&quot;)">B · Market</button></div><button class="gold" id="back">Resume hunt</button><button id="disconnect" style="color:#ffbc9d">Exit to main menu</button>';
 $('disconnect').onclick=()=>{
  const exit=$('disconnect');
  exit.textContent=isHost?'Close room for everyone and exit?':session?'Disconnect and leave carried tags?':'End solo hunt and exit?';
  exit.onclick=()=>leaveRoom('Back at the lodge • host or join a room');
 };
 $('back').onclick=closePanel;if($('armory')){$('armory').value=p.kit;$('armory').onchange=e=>{command('equip',+e.target.value);ads=false;closePanel()}}
 if(which==='scores')scores();else{tuning.menu();$('sens').oninput=e=>sensitivity=+e.target.value;if($('gyro'))$('gyro').onclick=async()=>{try{if(window.DeviceOrientationEvent?.requestPermission)await DeviceOrientationEvent.requestPermission();gyro=!gyro;prevGyro=null;$('gyro').textContent='Gyroscope '+(gyro?'on':'off')}catch{note('Orientation permission unavailable')}}}}
window.addEventListener('deviceorientation',e=>{if(!gyro||e.alpha==null)return;let y=innerWidth>innerHeight?e.gamma:e.beta;if(prevGyro)look(wrapped((prevGyro[0]-e.alpha)*pi/180)*240,(prevGyro[1]-y)*4);prevGyro=[e.alpha,y]});
$('full').onclick=async()=>{try{if(document.fullscreenElement)return await document.exitFullscreen();await document.documentElement.requestFullscreen();await screen.orientation?.lock?.('landscape')}catch{if(playing)note('Use landscape orientation for best results')}};
for(let id of ['solo','host','join'])$(id).onclick=()=>{unlock();start(id)};
let actions={ride:()=>{unlock();command('ride')},home:()=>command('home'),board:()=>show('scores'),settings:()=>show('guide'),jump,duck:()=>stance('crouch'),lie:()=>stance('prone'),reload:()=>command('reload'),swap,use,aim:toggleAim,zoom:()=>zoom=zoom===4?8:4};
for(let n=0;n<4;n++)actions['slot'+n]=()=>chooseSlot(n);
for(let id in actions)if($(id))$(id).onclick=actions[id];
onkeydown=e=>{
 if(e.repeat||selfP()?.fallen)return;
 if($('reservePanel').open){if(['KeyP','Escape'].includes(e.code)){e.preventDefault();reserve.close()}return}
 if($('legends').open){
  if(['Escape','KeyL','KeyM'].includes(e.code)){e.preventDefault();huntBoard.close()}
  else if(['ArrowRight','ArrowLeft'].includes(e.code)){e.preventDefault();huntBoard.step(e.code==='ArrowRight'?1:-1)}
  return
 }
 if(playing&&!panel&&e.code==='KeyP'){reserve.open();return}
 if(playing&&!panel&&e.code==='KeyL'){huntBoard.open();return}
 if($('outpost').open){
  if(e.key==='Escape'||(!e.target.matches('input,select')&&['KeyJ','KeyB','KeyM'].includes(e.code))){e.preventDefault();outpost.exit()}
  return
 }
 if((playing&&!panel||!e.target.matches('input,select'))&&['KeyJ','KeyB'].includes(e.code)){e.preventDefault();outpost.open(e.code==='KeyJ'?'journal':'market');return}
 if(!playing)return;if(e.code==='Tab')e.preventDefault();
 if(e.code==='Escape'||e.key==='Escape'){
  releaseCursor();
  if(panel)closePanel();
  if(document.pointerLockElement===surface)document.exitPointerLock?.();
  return
 }
 if(panel){if(['Tab','KeyM'].includes(e.code))closePanel();return}
 if(e.code==='KeyH'||e.code==='KeyN'){support.use(e.code==='KeyH'?'wrap':'med');return}
 if(e.code==='KeyE'){actions.ride();return}
 if(mounted(selfP())&&!['KeyM','Tab'].includes(e.code)){keys[e.code]=true;return}
 if(/^Digit[1-4]$/.test(e.code))return chooseSlot(+e.code.at(-1)-1);
 keys[e.code]=true;let fn={Tab:'board',KeyM:'settings',KeyC:'duck',KeyF:'use',Space:'jump',KeyQ:'swap',KeyZ:'lie',KeyT:'home',KeyR:'reload'}[e.code];if(fn)actions[fn]()};
onkeyup=e=>{keys[e.code]=false};onblur=clearInput;oncontextmenu=e=>e.preventDefault();
// Unlocked look also works in sandboxed frames without allow-pointer-lock.
const surface=render.domElement;surface.tabIndex=0;surface.style.outline="none";
// A blocked lock may use fallback look. A deliberately released lock never does.
let previousMouse=null,mouseReleased=false;
function releaseCursor(){
 mouseReleased=true;previousMouse=null;clearInput();
 $('cursorHint').hidden=touch&&!matchMedia('(pointer:fine)').matches
}
function resetCursor(){
 mouseReleased=false;previousMouse=null;$('cursorHint').hidden=true
}
document.addEventListener('pointerlockchange',()=>{
 previousMouse=null;
 if(document.pointerLockElement===surface){
  if(mouseReleased||panel||!playing)document.exitPointerLock?.()
 }else if(playing&&!panel)releaseCursor()
});
surface.addEventListener('mouseleave',()=>previousMouse=null);
onmousemove=e=>{
 if(mouseReleased||!playing||panel||e.sourceCapabilities?.firesTouchEvents)return;
 if(document.pointerLockElement===surface)return look(e.movementX,e.movementY);
 if(e.target!==surface&&!(e.buttons&3)){previousMouse=null;return}
 let dx=e.movementX,dy=e.movementY;
 if(previousMouse){dx=e.clientX-previousMouse.x||dx;dy=e.clientY-previousMouse.y||dy}
 previousMouse={x:e.clientX,y:e.clientY};
 if(Math.abs(dx)<350&&Math.abs(dy)<350)look(dx||0,dy||0)
};
surface.onmousedown=e=>{
 if(!playing||selfP()?.fallen||panel||e.sourceCapabilities?.firesTouchEvents)return;
 surface.focus({preventScroll:true});e.preventDefault();unlock();
 if(mouseReleased){resetCursor();lock();return}
 previousMouse={x:e.clientX,y:e.clientY};
 if(mounted(selfP())){lock();return}
 if(e.button===0){archery.press()}
 if(e.button===2)ads=true;
 if(!document.pointerLockElement)lock()
};
onmouseup=e=>{if(e.button===0)holding=false;if(e.button===2)ads=false};
onwheel=e=>{if(playing&&ads&&selfP().kit===0)zoom=e.deltaY<0?8:4};
function finger(e){
 if(!playing||selfP()?.fallen||panel)return;
 for(let t of e.changedTouches){
 let x=t.clientX,y=t.clientY,id=t.identifier,f=fingers[id];
 if(e.type==='touchstart'){
 let mode=t.target===$('gas')?'gas':t.target===$('brake')?'brake':t.target===$('fire')?'fire':t.target===render.domElement?(x<innerWidth*.48?'move':'swipe'):null;
 if(!mode)continue;f=fingers[id]={x,y,mode};
 if(mode==='move'||mode==='look'){let st=$(mode);st.style.left=x+'px';st.style.top=y+'px'}
 if(mode==='gas')gasTouch=1;if(mode==='brake')brakeTouch=1;
 if(mode==='fire'){archery.press()}}
 if(!f)continue;e.preventDefault();
 let dx=x-f.x,dy=y-f.y,m=f.mode;
 if(e.type==='touchmove'){
 if(m==='move'||m==='look'){let k=max(34,hypot(dx,dy)),a=dx/k,b=dy/k;$(m).firstChild.style.transform='translate('+a*30+'px,'+b*30+'px)';
 if(m==='move'){joyX=a;joyZ=b}else{rx=a;ry=b}}
 else if(m==='swipe'||m==='fire'){look(dx,dy);f.x=x;f.y=y}}
 if(['touchcancel','touchend'].includes(e.type)){if(m==='move')joyX=joyZ=0;if(m==='look')rx=ry=0;if(m==='fire'){holding=false;if(e.type==='touchcancel')archery.cancel()};if(m==='gas')gasTouch=0;if(m==='brake')brakeTouch=0;
 if(m==='move'||m==='look'){$(m).removeAttribute('style');$(m).firstChild.style.transform=''}delete fingers[id]}
 }}
for(let evt of ['touchstart','touchmove','touchend','touchcancel'])document.addEventListener(evt,finger,{passive:false});
function movePlayer(dt){
 let p=selfP();if(lastEpoch!==p.epoch){lastEpoch=p.epoch;ads=false}
 if(mounted(p)){driveInput(p);return}
 look(rx*520*dt,ry*420*dt);
 let a=joyX+(keys.KeyD?1:0)-(keys.KeyA?1:0),b=joyZ+(keys.KeyS?1:0)-(keys.KeyW?1:0),length=hypot(a,b),swim=ground(p.x,p.z)<-1;
 if(stamina<=1)winded=true;
 if(stamina>=26)winded=false;
 p.walking=length>.08;p.sprint=!!(p.walking&&!p.prone&&!p.crouch&&!ads&&(keys.ShiftLeft||keys.ShiftRight||hypot(joyX,joyZ)>(p.sprint?.83:.93))&&!winded);
 stamina=clamp(stamina+(p.sprint?-7:5)*dt,0,100);
 let speed=swim?3.4:p.prone?1.05:p.crouch?2:ads?2.6:p.sprint?10.2:5.2,k=speed/max(1,length);
 const oldX=p.x,oldZ=p.z;
 moveFeet(p,(cos(p.yaw)*a+sin(p.yaw)*b)*k,(cos(p.yaw)*b-sin(p.yaw)*a)*k,dt);
 hunterLife.step(p,hypot(p.x-oldX,p.z-oldZ),swim);
 if(p.walking&&p.onGround)walkTime+=dt*speed*1.85;
 else walkTime+=wrapped(-walkTime)*min(1,dt*10);
 cam.position.set(p.x,p.y+eyeHeight(p)+.022*sin(walkTime*2),p.z);cam.rotation.set(p.pitch,p.yaw,0,'YXZ');
 cam.fov=mix(cam.fov,360/pi*Math.atan(Math.tan(64*pi/360)/(ads&&!p.reload?(p.kit?weapons[p.kit][6]:zoom):1)),min(1,dt*14));cam.updateProjectionMatrix();
 if(holding&&p.kit!==3&&!p.reload&&!p.cd)command('fire')}
let nextUI=0;
function hud(p){
 if(time<nextUI)return;nextUI=time+.092;
 let nearby=nearest(p),h=ground(p.x,p.z),heading=((-(p.yaw+(mounted(p)?fleet[p.ride].yaw:0))*180/pi%360)+360)%360,dir=['N','NE','E','SE','S','SW','W','NW','N'][Math.round(heading/45)],target=null,best=150,track=null,range=130;
 for(let a of animals.concat(reserve.wild())){let d=dist(a,p);if(d<range){track=a;range=d}
 if(d<best&&abs(wrapped(bearing(p,a)-p.yaw-pi))<max(.022,species[a.s].h*(a.size||1)/d)&&sight(p,a)){target=a;best=d}}
 let arrow=a=>['↑','↗','→','↘','↓','↙','←','↖'][((Math.round(-wrapped(a-p.yaw-(mounted(p)?fleet[p.ride].yaw:0)-pi)*4/pi)%8)+8)%8];
 $('top').innerHTML=(roomCode?'ROOM '+roomCode+' · ':'')+(safe(p)?'SAFE CAMP':h>=145?'Snow belt':biome(p.x,p.z,h))+'<br><b>'+(safe(p)?'PvP off':p.grace?'Grace '+Math.ceil(p.grace)+'s':role==='solo'?'Solo':'PvP active')+'</b><br>'+p.tags.length+' tags · '+p.bank+' pts';
 $('compass').innerHTML='· ┊ '+dir+' '+Math.round(heading)+'° ┊ ·<br>Wind '+arrow(wind)+' &nbsp; '+(track?'Tracks '+arrow(bearing(p,track))+' '+Math.ceil(range)+'m':'');
 $('scan').textContent=target?(target.youngWild?'Young ':'')+species[target.s].name+' · '+Math.ceil(best)+' m'+(target.state==='down'?' · DOWN':target.state==='charge'?' · CHARGING':''):'';
 $('health').textContent=Math.ceil(p.hp)+' HP · '+(p.prone?'PRONE':p.crouch?'STEALTH':p.sprint?'SPRINT':h<-1?'SWIM':Math.round(radius(p))+' m '+arrow(bearing(p,{x:0,z:0})));
 $('life').style.width=(100*p.hp/HUNTER_HP)+'%';$('energy').style.width=stamina+'%';
 $('ammo').innerHTML=(catalog[activeFinish(p.kit)]?.name||weapons[p.kit][0])+'<br>'+(p.reload?'Reloading…':p.kit===6?'Melee':'<strong>'+p.ammo[p.kit]+'</strong> / '+weapons[p.kit][1])+(ads&&p.kit===0?' · '+zoom+'×':'');
 $('ret').style.setProperty('--dot',p.cd||p.reload||!p.ammo[p.kit]?'#ff5346':'#a1ff95');
 if(touch){$('zoom').textContent=zoom+'×';$('aim').classList.toggle('active',ads);$('duck').classList.toggle('active',p.crouch);$('lie').classList.toggle('active',p.prone);
 slots(p).forEach((i,n)=>{let b=$('slot'+n);b.textContent=(n+1)+' '+['Bolt','Semi','Pump','Bow','XBow','Rev','Spear','Dart'][i];b.classList.toggle('active',i===p.kit)})}
 $('ret').className=ads&&p.kit===0&&!p.reload?'scope':''; $('opticPower').textContent=zoom+'×';
 $('prompt').textContent=p.channel?'Returning • '+p.channel.toFixed(1)+' s':safe(p)&&!nearby?(touch?'Scores • change weapon':'M • menu   /   J • journal   /   B • market'):nearby?(touch?'Take':'F')+(nearby.arrow?' • recover arrow':' • harvest'):'';
 if(time>toastUntil)$('notice').textContent='';$('notice').style.background=$('notice').textContent?'#122021bc':'transparent';
 reserve.hud(p);support.hud(p);lessons.hud(p);huntBoard.hud(p);fieldHUD.report(p);bossUI(p);driveHud(p);if(panel==='scores')scores()}
function draw(dt){
 let p=selfP();if(!playing){localLoad.active=false;cam.position.set(0,11.08,-17);cam.rotation.set(.055,0,0,'YXZ')}
 if(!playing&&briefing.active())briefing.camera();
 populate(cam.position.x,cam.position.z);cullMeadow(cam.position.x,cam.position.z);atmosphere();riverLight();lightShafts();breeze.value=time;water.material.normalMap.offset.set(time*.026,time*.012);burn();
 if(!playing)archery.drops([]);wildlife.begin();for(let o of animalParts)o.count=0;halos.forEach(o=>o.visible=false);
 if(playing){for(let a of animals){let d=dist(a,p);if(d<185&&!runtime.hidden(a,d))animal(a,d)}archery.drops(loot);for(let a of loot)if(!a.arrow)put(tips,a.x,ground(a.x,a.z)+.75,a.z,.15,.82,.15,ivory,pi)}
 else if(briefing.active())briefing.showAnimal();
 else animal({x:1.83,z:-21.4,s:0,yaw:-1.05,id:0,state:'idle',age:1},5);
 if(playing)reserve.draw(p,dt);wildlife.finish();for(let o of animalParts)flush(o);
 skyLife.draw();others(dt);render.autoClear=false;render.clear();render.render(scene,cam);combatHUD.drawHits(playing?p:null);if(playing&&!p.fallen&&!mounted(p))drawGun(p,dt)}
$('status').textContent='Host or join before entering for multiplayer';
let previousHP=HUNTER_HP;
let visualDelta=1/60,frames=0,stampFPS=0,lastFPS=0;
function frame(){
 requestAnimationFrame(frame);if(!tuning.begin(performance.now()))return;visualDelta=min(.5,clock.getDelta());let dt=min(.1,visualDelta);time+=dt;
 if(playing&&!document.hidden){
  let ms=performance.now();
  if(ms-stampFPS>1800||!stampFPS){stampFPS=ms;frames=0}
  if(++frames&&ms-stampFPS>=1000){lastFPS=Math.round((frames-1)*1000/(ms-stampFPS));frames=1;stampFPS=ms;
   const meter=$('frameMeter');if(meter)meter.textContent=lastFPS+' FPS · '+render.domElement.width+' × '+render.domElement.height
  }
 if(!selfP().fallen){movePlayer(dt);archery.tick(selfP(),dt)}if(role!=='guest')simulate(dt,visualDelta);sync(dt);journal.track();renderFleet(dt);rideCamera(dt);bossDraw(dt);
 if(shake>0){shake=max(0,shake-dt);cam.rotation.x+=sin(time*55)*shake*.076;cam.rotation.z+=cos(time*47)*shake*.045}
 engineAudio();motes(dt);hunterLife.update(selfP());if(!selfP().fallen)hud(selfP());let hp=selfP().hp;
 if(hp<previousHP){$('shade').style.boxShadow='inset 0 0 16vw #b52818';setTimeout(()=>$('shade').style.boxShadow='',420)}previousHP=hp;
 fx=fx.filter(e=>{e.obj.position.addScaledVector(e.v,dt);e.v.y-=9.81*dt;
 if(e.arrow){e.v.x+=sin(wind)*1.6*dt;e.v.z+=cos(wind)*1.6*dt;e.obj.quaternion.setFromUnitVectors(V(0,0,-1),e.v.clone().normalize());if(e.obj.position.y<ground(e.obj.position.x,e.obj.position.z))e.life=0}
 if(e.shell)e.obj.rotateX(dt*15);if(e.shell)e.obj.rotation.z+=dt*18;if((e.life-=dt)>0)return true;runtime.recycle(e.obj);return false})}
 air.tick();draw(dt);tuning.end()}


// North-up hunter radar. The range expands with the party, using logarithmic
// distance to keep nearby hunters distinct even when somebody is far away.
const fieldHUD=(()=>{
 const style=document.createElement('style');
 style.textContent=`
 #squad,#radar,#strikeFX,#streakFX{position:absolute;pointer-events:none}
 #squad{top:65px;right:16px;width:178px;color:#f4f6ed;border:1px solid #dadbbe30;background:#0a191be0;border-radius:7px;padding:9px 10px;letter-spacing:.4px;font:600 12px/1.65 monospace}
 #squad header{display:flex;justify-content:space-between;font:700 10px monospace;letter-spacing:1px;border-bottom:1px solid #ffffff21;color:#ffca74;padding-bottom:5px;margin-bottom:4px}
 #squad section{display:grid;gap:2px 10px}
 #squad section>div{display:flex;align-items:center;gap:6px;min-width:0}
 #squad em{font-style:normal;color:#102021;text-shadow:none;text-align:center;width:15px;line-height:15px;border-radius:50%;flex:none}
 #squad span{overflow:hidden;white-space:nowrap;text-overflow:ellipsis;text-transform:none;flex:1}
 #squad strong{font:inherit;font-variant-numeric:tabular-nums}
 #radar{inset:auto;width:clamp(116px,19vh,178px);aspect-ratio:1;height:auto;bottom:78px;left:16px;border-radius:50%;box-shadow:0 2px 14px #07121566}
 @media(pointer:coarse),(max-height:560px){
 #squad{top:47px;right:9px;width:139px;padding:5px 7px;font-size:10px;line-height:1.3}
 #squad header{font-size:9px;padding-bottom:3px;margin-bottom:3px}
 #squad em{width:12px;line-height:12px}
 #squad.many{width:min(34vw,268px)}#squad.many section{grid-template-columns:1fr 1fr}
 #radar{left:6px;bottom:5px;width:clamp(72px,20vh,115px)}
 #hud #bars{left:clamp(82px,22vh,128px);bottom:4px}#bars i{width:min(18vw,125px)}
 }
 @media(max-width:680px){#squad{top:111px;right:6px;width:124px;font-size:10px}#squad.many{width:124px}#squad.many section{grid-template-columns:1fr}}
 @media(max-width:680px) and (max-height:560px){#hud #actions{top:7px;right:48px}#squad{top:44px}#squad.many{width:198px}#squad.many section{grid-template-columns:1fr 1fr}#hud #compass{top:49px}}
 `;
 document.head.append(style);
 function add(tag,id){const o=document.createElement(tag);o.id=id;$('hud').append(o);return o}
 const radar=add('canvas','radar'),roster=add('aside','squad');
 radar.width=radar.height=384;radar.setAttribute('aria-label','North-up radar with camp and active hunters');
 const ctx=radar.getContext('2d'),colors=['#89f3d7','#ff947d','#99ccff','#ffce66','#e5a6ff','#beec73','#ff96cf','#99f6ff','#eecdb8','#dedfff'];
 let last='',base=document.createElement('canvas'),baseKey='';
 base.width=base.height=96;
 function background(p,range){
  let key=[Math.round(p.x/5),Math.round(p.z/5),range].join();
  if(key===baseKey)return;baseKey=key;
  const g=base.getContext('2d'),im=g.createImageData(96,96);
  for(let i=0;i<9216;i++){
   const dx=i%96-47.5,dz=(i/96|0)-47.5,r=hypot(dx,dz);if(r>48)continue;
   const scale=20*Math.expm1(r/40*Math.log1p(range/20))/r,x=p.x+dx*scale,z=p.z+dz*scale,h=ground(x,z);
   const tint=max(abs(x),abs(z))>2000?0x10191d:h<0?0x254e61:h>145?0x798787:h>63?0x4d5150:h<2?0x2f4f49:x<-260||z>315?0x505239:0x233c33;
   const k=4*i,v=8*sin(h*.79);
   im.data[k]=(tint>>16)+v;im.data[k+1]=(tint>>8&255)+v;im.data[k+2]=(tint&255)+v;im.data[k+3]=255
  }g.putImageData(im,0,0)
 }
 function report(p){
  let list=active(),rows=list.map((a,i)=>[a.id,a.name,a.tags.reduce((v,t)=>v+t,0),i]),key=JSON.stringify(rows);
  if(key!==last){
   last=key;roster.className=list.length>5?'many':'';
   roster.innerHTML='<header>ACTIVE · '+list.length+'<span style="text-align:right">CARRIED</span></header><section></section>';
   for(let [id,name,points,i] of rows){
    let row=document.createElement('div');row.innerHTML='<em></em><span></span><strong></strong>';
    row.children[0].style.background=colors[i%10];row.children[0].textContent=i+1;
    row.children[1].textContent=name+(id===me?' · You':'');row.children[2].textContent=points;
    roster.lastChild.append(row)
   }
  }
  let range=100;for(let a of list)while(range<dist(a,p))range*=2;
  while(range<radius(p))range*=2;
  background(p,range);const c=ctx;
  c.setTransform(2,0,0,2,192,192);c.clearRect(-96,-96,192,192);
  const circle=(x,y,r,fill,line)=>{c.beginPath();c.arc(x,y,r,0,tau);if(fill){c.fillStyle=fill;c.fill()}if(line){c.strokeStyle=line;c.stroke()}};
  c.save();circle(0,0,94);c.clip();c.drawImage(base,-96,-96,192,192);
  c.lineWidth=1;circle(0,0,80,null,'#c5dcc455');circle(0,0,40,null,'#d0ecd13d');
  c.beginPath();c.moveTo(0,-80);c.lineTo(0,80);c.moveTo(-80,0);c.lineTo(80,0);c.stroke();
  c.save();c.rotate(-p.yaw-(mounted(p)?fleet[p.ride].yaw:0));c.beginPath();c.moveTo(0,0);c.arc(0,0,71,-2.09,-1.05);c.fillStyle='#ffffff20';c.fill();c.restore();
  c.textAlign='center';c.textBaseline='middle';c.font='bold 14px monospace';c.fillStyle='#fff6dd';c.fillText('N',0,-86);
  function point(a){let d=dist(a,p),k=80*Math.log1p(d/20)/Math.log1p(range/20)/(d||1);return [(a.x-p.x)*k,(a.z-p.z)*k]}
  const [x,z]=point({x:0,z:0});c.save();c.translate(x,z);c.rotate(pi/4);c.fillStyle='#ffbe55';c.fillRect(-8,-8,16,16);c.restore();
  c.font='bold 13px monospace';c.lineWidth=3;c.strokeStyle='#172022';c.fillStyle='#ffd688';
  const cy=z+(z>-55?-19:19);c.strokeText('CAMP',x*.84,cy);c.fillText('CAMP',x*.84,cy);
  reserve.radar(c,p,point);huntBoard.radar(c,p,point);
  const placed=[[0,0]];
  for(let a of [...list.filter(a=>a!==p),p]){
   let i=list.indexOf(a),[u,v]=point(a),ox=u,oz=v;
   if(a!==p)for(let j=1;j<=90&&placed.some(([l,m])=>hypot(l-u,m-v)<19);j++){
    u=ox+10*sqrt(j)*cos(j*2.4);v=oz+10*sqrt(j)*sin(j*2.4);let factor=min(1,81/hypot(u,v));u*=factor;v*=factor
   }
   if(u!==ox||v!==oz){c.lineWidth=1;c.strokeStyle=colors[i%10];c.beginPath();c.moveTo(ox,oz);c.lineTo(u,v);c.stroke()}
   placed.push([u,v]);c.lineWidth=2;circle(u,v,a===p?11:9,colors[i%10],a===p?'#fff':'#111a1a');
   c.fillStyle='#09191b';c.font='bold 14px monospace';c.fillText(i+1,u,v+.5)
  }
  c.restore();c.lineWidth=2;circle(0,0,94,null,'#ddd6aaae')
 }
 return {report}
})();

// Project confirmed impacts after the world camera has been updated for this frame.
const combatHUD=(()=>{
 const css=document.createElement('style');css.textContent=`
 #strikeFX{inset:0;overflow:hidden}
 #hud.contact #scan{visibility:hidden}
 #strikeFX .impact{position:absolute;top:0;left:0;text-align:center;white-space:nowrap;font:italic 900 clamp(19px,3.4vh,30px) Arial,sans-serif;letter-spacing:-.5px;color:white;text-shadow:0 2px 3px black,0 0 5px #18130e;will-change:transform,opacity}
 #strikeFX .critical{color:#ffd663;text-shadow:0 1px 1px #360702,0 0 5px #9a1000,0 0 9px #fc3c17}
 #strikeFX small{display:block;letter-spacing:1px;color:#ffcf76;font:800 11px monospace;text-shadow:1px 1px 2px black,0 0 6px #cc260a}
 #strikeFX svg{position:absolute;left:50%;top:50%;width:44px;height:44px;transform:translate(-50%,-50%);filter:drop-shadow(0 1px 2px black);opacity:0}
 #streakFX{top:11%;left:50%;transform:translateX(-50%);text-align:center;background:linear-gradient(90deg,transparent,#1b140dee 21%,#301b10ee 79%,transparent);padding:7px 24px;color:#ffce75;font:italic 900 clamp(17px,3vh,28px) Arial,sans-serif;letter-spacing:1px;width:min(54vw,420px);text-shadow:0 2px 4px #190d07;opacity:0}
 #streakFX small{display:block;letter-spacing:2px;color:white;font-size:10px;margin-top:2px}
 #boss:not([hidden])~#streakFX{top:29%}
 @media(max-height:560px){#streakFX{top:14%;padding:5px 10px;width:38vw}#boss:not([hidden])~#streakFX{top:33%}}
 `;document.head.append(css);
 const layer=document.createElement('div'),banner=document.createElement('div');
 layer.id='strikeFX';banner.id='streakFX';
 layer.innerHTML='<svg viewBox="-22 -22 44 44"><path d="M-17 -17L-7 -7 M17 -17L7 -7 M-17 17L-7 7 M17 17L7 7" stroke="currentColor" stroke-width="3" fill="none"/></svg>';
 $('hud').append(layer,banner);
 const mark=layer.firstChild,items=[],projected=V();
 let flashAt=-10,criticalAt=-10,bannerAt=-10,sounded=-10,dingAt=-10,death=0;
 function tone(freq,end,volume,span){
  const ctx=audioCtx;if(!ctx||ctx.state!=='running')return;
  const t=ctx.currentTime,osc=ctx.createOscillator(),gain=ctx.createGain();
  osc.type=freq<400?'triangle':'sine';osc.frequency.setValueAtTime(freq,t);osc.frequency.exponentialRampToValueAtTime(end,t+span);
  gain.gain.setValueAtTime(.0001,t);gain.gain.linearRampToValueAtTime(volume,t+.004);gain.gain.exponentialRampToValueAtTime(.0001,t+span);
  osc.connect(gain).connect(ctx.destination);osc.start(t);osc.stop(t+span+.01)
 }
 function hit({impact,damage,zone,run,victim}){
  if(!playing||!Array.isArray(impact)||!impact.every(Number.isFinite)||!Number.isFinite(damage))return;
  const crit=zone!=='BODY';flashAt=time;if(crit)criticalAt=time;
  if(time-sounded>.05){tone(196,48,.36,.155);sounded=time}
  if(crit&&time-dingAt>.06){tone(1470,1420,.115,.27);tone(2230,2180,.044,.18);dingAt=time}
  // Combine pellets from a single blast, preserving separate body and vital totals.
  let item=items.find(v=>v.victim===victim&&v.zone===zone&&time-v.at<.065);
  if(!item){
   const el=document.createElement('div');el.className='impact'+(crit?' critical':'');
   layer.append(el);
   const lane=items.filter(v=>time-v.at<.33).length%3;
   item={victim,zone,el,at:time,point:V(...impact),total:0,dx:[32,-47,68][lane],lift:lane*17};
   items.push(item)
  }
  item.total+=damage;
  item.el.textContent=item.total;
  if(crit){const label=document.createElement('small');label.textContent='CRITICAL HIT! · '+zone;item.el.append(label)}
  if(run>=2){
   bannerAt=time;banner.textContent=run===2?'DOUBLE KILL':run===3?'TRIPLE KILL':run<6?'APEX HUNTER':run<10?'UNSTOPPABLE':'LEGENDARY';
   const sub=document.createElement('small');sub.textContent='◆  '+run+' KILL STREAK  ◆';banner.append(sub)
  }
 }
 function drawHits(p){
  if(!p||death!==(p.deaths||0)){
   for(let v of items)v.el.remove();items.length=0;flashAt=criticalAt=bannerAt=-10;death=p?.deaths||0
  }
  $('hud').classList.toggle('contact',time-flashAt<.82);
  mark.style.opacity=clamp(1-(time-flashAt)/.235);
  mark.style.color=time-criticalAt<.19?'#ff6235':'white';
  const age=time-bannerAt;
  banner.style.opacity=clamp((2.18-age)*3);
  if(age<2.18)banner.style.transform='translateX(-50%) scale('+(1+.14*Math.exp(-age*9))+')';
  for(let i=items.length-1;i>=0;i--){
   let v=items[i],t=(time-v.at)/.96;
   if(t>=1){v.el.remove();items.splice(i,1);continue}
   projected.copy(v.point).project(cam);
   v.el.hidden=abs(projected.z)>1||abs(projected.x)>1.1||abs(projected.y)>1.1;
   if(v.el.hidden)continue;
   const x=clamp((projected.x+1)*innerWidth*.5+v.dx,72,innerWidth-72),y=max(26,(1-projected.y)*innerHeight*.5-23-v.lift-60*t);
   v.el.style.transform='translate('+x+'px,'+y+'px) translate(-50%,-50%) scale('+(1+.23*Math.exp(-11*t))+')';
   v.el.style.opacity=clamp((1-t)*3.4)
  }
 }
 return {hit,drawHits}
})();
