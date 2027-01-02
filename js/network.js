const iceServers = [
  {
    urls: "stun:stun.relay.metered.ca:80",
  },
  {
    urls: "turn:global.relay.metered.ca:80",
    username: "6c46a79401220807e73f256b",
    credential: "Y3ksfA7vJDxkGyDR",
  },
  {
    urls: "turn:global.relay.metered.ca:80?transport=tcp",
    username: "6c46a79401220807e73f256b",
    credential: "Y3ksfA7vJDxkGyDR",
  },
  {
    urls: "turn:global.relay.metered.ca:443",
    username: "6c46a79401220807e73f256b",
    credential: "Y3ksfA7vJDxkGyDR",
  },
  {
    urls: "turns:global.relay.metered.ca:443?transport=tcp",
    username: "6c46a79401220807e73f256b",
    credential: "Y3ksfA7vJDxkGyDR",
  },
];
const username=()=>$('name').value.trim().slice(0,16)||'Hunter',primary=()=>+$('kit').value;
function pose(p){let {x,y,z,yaw,pitch,sprint,walking,prone,crouch,epoch,steering,throttle,vy,onGround,highestAirY,rise,carryX,carryZ,slideX,slideZ}=p;return {draw:p.draw||0,x,y,z,yaw,pitch,sprint,walking,prone,crouch,epoch,steering,throttle,vy,onGround,highestAirY,rise,carryX,carryZ,slideX,slideZ}}
// The room and its transports outlive the lobby. Only Leave or closing the page tears them down.
const appId='ridgeline-hunting-reserve-v1';
let isHost=false,session=null,netTime=0,inputSeq=0,stateSeq=0,latestState=-1;
window.room=null;
function roomStatus(s){$('status').textContent=s;if(playing)note(s,5)}
function sessionId(){return 'u'+Array.from(crypto.getRandomValues(new Uint8Array(12)),b=>b.toString(16).padStart(2,'0')).join('')}
function code4(){const chars='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';return Array.from(crypto.getRandomValues(new Uint8Array(4)),n=>chars[n%32]).join('')}
function hostWorld(){
 skyLife.reset();reserve.reset();fleet=rigs.slice(0,depots).map(newRig);players={};let p=players.host=player('host',username(),primary());p.primary=p.kit;
 day=tick=dtAI=serial=0;animals=[];loot=[];shots=[];
 spawn(species[8],-11,-52);spawn(species[30],17,-77);
 spawn(species[0],0,-32);spawn(species[1],4,-36);spawn(species[2],-5,-39);populateWild()
}
function enter(){
 if(playing||!selfP())return;
 journal.begin();resetCursor();playing=true;support.checkHire(selfP());command("finish",journal.bag().active);$('menu').hidden=true;$('hud').hidden=$('shade').hidden=false;$('pad').hidden=!touch;
 note(roomCode?(isHost?'Room Live: '+roomCode:'Connected to Room '+roomCode+'!'):'North gate • approach a vehicle to board',5);lock()
}
function lobbyControls(inRoom){
 $('replayIntro').hidden=inRoom;
 $('host').hidden=$('join').hidden=$('code').hidden=inRoom;
 $('leave').hidden=!inRoom;$('sessionCode').hidden=!inRoom;
 $('sessionCode').textContent=inRoom?'ROOM  '+roomCode:'';
 $('solo').disabled=false;$('solo').textContent='Enter reserve →'
}
function start(mode){
 if(playing)return;
 if(mode==='solo'){
  if(!session){role='solo';me='host';hostWorld();enter();return}
  if(isHost){let p=players.host;p.name=username();p.kit=p.primary=primary();enter();return}
  session.wants=true;$('solo').disabled=true;$('solo').textContent='Joining reserve…';
  if(session.host)requestSeat();else roomStatus('Waiting for the host in '+roomCode+'…');
  return
 }
 if(session)return;
 const code=mode==='host'?code4():$('code').value.trim().toUpperCase().replace(/^HUNT-([A-Z0-9]{4})$/,'$1');
 if(!/^[A-Z0-9]{4}$/.test(code))return roomStatus('Enter a four-character room code.');
 roomCode=code;isHost=mode==='host';role=isHost?'host':'guest';latestState=-1;netTime=stateSeq=inputSeq=0;
 let s=session={id:sessionId(),host:null,paths:new Map(),links:new Map(),wants:false,local:null,room:null};
 me=isHost?'host':s.id;if(isHost)hostWorld();
 lobbyControls(true);
 roomStatus(isHost?'Room Live: '+code+' — Waiting for hunters...':'Looking for Room '+code+'…');
 // A local channel uses the same protocol as MQTT/WebRTC and avoids relay delays between tabs.
 try{
  s.local=new BroadcastChannel(appId+':'+code);
  s.local.onmessage=e=>routePacket(s,e.data,null);
  localHello(s)
 }catch{}
 window.openMqttRoom(s,code).catch(error=>{
  if(s===session)roomStatus('Online room unavailable: '+(error.message||error)+(s.local?' · Same-browser tabs can still connect.':''))
 })
}
function localHello(s){s.local?.postMessage({from:s.id,kind:'hello',host:isHost})}
function sendWire(s,packet,peerId){
 if(s!==session||!s.room)return;
 try{
  const fn=packet.kind==='state'?s.sendState:s.sendEvent;
  Promise.resolve(fn(packet,peerId)).catch(e=>{if(session===s&&s.routes?.has(peerId))roomStatus(e.message||'Network send failed')})
 }catch(e){if(session===s)roomStatus(e.message||'Network send failed')}
}
function emitTo(id,kind,body){
 let s=session,path=s?.paths.get(id);if(!path)return;
 const packet={kind,body,from:s.id,to:id};
 if(path.local&&s.local)s.local.postMessage(packet);
 else if(path.peer)sendWire(s,packet,path.peer)
}
function sendTo(id,msg){emitTo(id,'event',msg)}
function broadcast(msg){if(isHost&&session)for(let id of session.links.keys())sendTo(id,msg)}
function requestSeat(){
 let s=session;if(!s?.host||!s.wants||playing)return;
 emitTo(s.host,'seat',{name:username(),kit:primary()})
}
function connected(s,id,host){
 if(isHost){
  if(host){roomStatus('Another host uses this code. Leave and create a new room.');return}
  roomStatus('Room Live: '+roomCode+' — Hunter connected')
 }else if(host&&(!s.host||s.host===id)){
  s.host=id;roomStatus('Connected to Room '+roomCode+'!');
  if(playing){s.wants=true;emitTo(id,'seat',{name:selfP().name,kit:selfP().primary})}
  else requestSeat()
 }
}
function forget(s,id,force=false){
 if(s!==session)return;let path=s.paths.get(id);
 if(!path||!force&&(path.local||path.peer))return;
 s.paths.delete(id);
 if(isHost){
  s.links.delete(id);let p=players[id];
  if(p?.online){dismount(p);p.online=false;if(p.tags.length)loot.push({x:p.x,z:p.z,tags:p.tags,records:p.records,time:day});p.tags=[];p.records=[];p.lessonTag=false;announce(p.name+' disconnected')}
 }else if(s.host===id){
  s.host=null;
  if(force){leaveRoom('Host closed the room.');return}
  roomStatus('Host disconnected • waiting for reconnection…')
 }
}
function routePacket(s,m,peerId){
 if(session!==s||!m||!/^u[a-f0-9]{24}$/.test(m.from)||m.from===s.id||m.to&&m.to!==s.id)return;
 const id=m.from,remote=peerId!==null;
 let path=s.paths.get(id);
 if(m.kind==='hello'||m.kind==='ack'){
  if(remote&&s.routes.has(peerId)&&s.routes.get(peerId)!==id)return;
  let fresh=!path;
  if(!path){path={local:false,peer:null};s.paths.set(id,path)}
  if(remote){s.routes.set(peerId,id);path.peer=peerId}else path.local=true;
  if(m.kind==='hello'){
   let reply={from:s.id,to:id,kind:'ack',host:isHost};
   if(remote)sendWire(s,reply,peerId);else s.local?.postMessage(reply)
  }
  if(fresh||(!isHost&&!s.host&&m.host))connected(s,id,m.host===true);
  return
 }
 if(!path||(remote?path.peer!==peerId:!path.local))return;
 if(m.kind==='bye'){forget(s,id,true);return}
 let b=m.body;if(!b)return;
 if(isHost){
  if(m.kind==='seat'){acceptHunter(s,id,b);return}
  const link=s.links.get(id);if(!link)return;
  if(m.kind==='state'||m.kind==='event')applyInput(link,b)
 }else if(s.host===id){
  if(m.kind==='reject'){leaveRoom(String(b));return}
  if(m.kind==='state'||m.kind==='event')receive(b)
 }
}
function acceptHunter(s,id,data){
 if(s.links.has(id)){snapshot(id);return}
 if(s.links.size>=9){emitTo(id,'reject','Room is full.');return}
 let kit=Number.isInteger(data.kit)&&weapons[data.kit]?data.kit:0;
 let p=players[id];if(!p){p=players[id]=player(id,String(data.name||'Hunter').slice(0,16),kit);p.primary=kit}
 p.online=true;s.links.set(id,{p,lastPose:-1,busy:false});snapshot(id);announce(p.name+' joined')
}
function leaveRoom(message='Left room.'){
 if($('legends').open)huntBoard.close(false);
 let s=session;if(!s&&!playing)return;if($("outpost").open)outpost.exit();if(playing){journal.track();journal.refresh()}
 if(s)for(let id of s.paths.keys())emitTo(id,'bye',true);
 session=null;window.room=null;isHost=false;
 s?.local?.close();
 if(s?.room)setTimeout(()=>{try{Promise.resolve(s.room.leave()).catch(()=>{})}catch{}},180);
 if(playing){hunterLife.reset();playing=false;engineAudio();for(let m of models)if(m)m.g.visible=false;reserve.hide();clearInput();panel='';rideView='';document.exitPointerLock?.()}
 clearInput();resetCursor();gyro=false;prevGyro=null;stamina=100;lastEpoch=nextUI=kick=aiming=walkTime=shake=0;zoom=4;
 cam.fov=64;cam.updateProjectionMatrix();$('code').value='';$('boss').hidden=true;
 for(let e of fx)runtime.recycle(e.obj);fx=[];
 for(let e of waves){scene.remove(e.o);e.o.material.dispose()}waves.length=0;
 for(let avatar of people.values())scene.remove(avatar);people.clear();
 $('panel').innerHTML='';$('panel').hidden=$('hud').hidden=$('pad').hidden=$('shade').hidden=true;$('menu').hidden=false;
 players={};animals=[];loot=[];shots=[];me='host';roomCode='';role='solo';lobbyControls(false);roomStatus(message)
}
$('leave').onclick=()=>leaveRoom();
window.addEventListener('pagehide',()=>{if(session)leaveRoom()});
function command(cmd,arg){
 if(!playing||selfP()?.fallen)return;
 let p=selfP();
 if(role==='guest'){if(session?.host)emitTo(session.host,'event',{seq:++inputSeq,pose:pose(p),cmd,arg})}
 else act(p,cmd,arg)
}
function snapshot(id){
 const s=session,link=s?.links.get(id),path=s?.paths.get(id);
 if(!link||!path||link.busy)return;
 const p=link.p;
 const payload={seq:++stateSeq,players,fleet:fleet.map(runtime.vehicle),birds:skyLife.packet(),region:reserve.packet(p),animals:animals.filter(a=>dist(a,p)<290).map(runtime.wildlifeState),loot:loot.filter(l=>dist(l,p)<280),day};
 if(path.local){emitTo(id,'state',payload);return}
 if(!path.peer||!s.sendState)return;
 link.busy=true;
 Promise.resolve(s.sendState({from:s.id,to:id,kind:'state',body:payload},path.peer)).catch(e=>{
  if(s===session)roomStatus(e.message||'State update failed')
 }).finally(()=>{link.busy=false})
}
function sync(dt){
 if(!session||(netTime-=dt)>0)return;
 netTime=isHost?.09:.05;
 if(isHost){for(let id of session.links.keys())snapshot(id)}
 else if(playing&&session.host)emitTo(session.host,'state',{seq:++inputSeq,pose:pose(selfP())})
}
function applyInput(link,m){
 const p=link.p;
 if(p.fallen||!m.pose||m.pose.epoch!==p.epoch)return;
 // Unordered updates must never move a hunter back to an older position.
 if(Number.isSafeInteger(m.seq)){
  if(m.seq<=link.lastPose){if(m.cmd)act(p,m.cmd,m.arg);return}
  link.lastPose=m.seq
 }
 let {x,y,z,yaw,pitch,sprint,walking,prone,crouch}=m.pose;
 if(![x,y,z,yaw,pitch].every(Number.isFinite)||max(abs(x),abs(z))>1999)return;
 if(mounted(p)){
 p.steering=clamp(+m.pose.steering||0,-1,1);p.throttle=clamp(+m.pose.throttle||0,-1,1);p.yaw=clamp(yaw,-2.45,2.45);p.pitch=clamp(pitch,-1.05,.98)
 }else{
 p.netPeak=max(p.netPeak??p.y,p.y,y);
 if(m.pose.onGround&&m.cmd!=='land')p.netPeak=y;
 Object.assign(p,{draw:clamp(+m.pose.draw||0),x,y:clamp(y,ground(x,z),800),vy:clamp(+m.pose.vy||0,-220,60),onGround:!!m.pose.onGround,z,yaw,pitch:clamp(pitch,-1.52,1.52),sprint:!!sprint,walking:!!walking,prone:!!prone,crouch:!!crouch})}
 if(m.cmd)act(p,m.cmd,m.arg)}
function receive(m){

 if(m.stopArrow)stopArrow(...m.stopArrow);if(m.wave)wave(...m.wave);if(m.call)roar(...m.call);if(m.note)note(m.note);if(m.fx)effects(...m.fx);
 if(!m.players)return;
 if(Number.isSafeInteger(m.seq)){if(m.seq<=latestState)return;latestState=m.seq}
 let old=selfP(),p=m.players[me];if(!p)return;
 if(old&&old.epoch===p.epoch){if(mounted(p))Object.assign(p,{yaw:old.yaw,pitch:old.pitch,steering:old.steering,throttle:old.throttle});else Object.assign(p,pose(old))}
 fleet=m.fleet.map(v=>typeof v==="number"?newRig(rigs[v],v):v);skyLife.receive(m.birds);syncRigs();reserve.receive(m.region);lastRigPacket=time;
 players=m.players;day=m.day;animals=m.animals;loot=m.loot;
 if(!playing&&session.wants)enter()}
// Background tabs may stop getting animation frames. Keep authority and room discovery alive.
let lastBackground=performance.now(),nextHello=0;
document.addEventListener('visibilitychange',()=>{
 lastBackground=performance.now();
 if(document.hidden&&playing){clearInput();let p=selfP();if(p){p.steering=p.throttle=0;p.walking=p.sprint=false;netTime=0;sync(.1)}}
});
setInterval(()=>{
 let now=performance.now(),dt=min(1,(now-lastBackground)/1000);lastBackground=now;
 if(!session)return;
 if(now>nextHello){
  nextHello=now+2400;
  if(!isHost&&!session.host)localHello(session);
  if(!isHost&&session.host&&session.wants&&!playing)requestSeat();
  if(session.room)for(let id of Object.keys(session.room.getPeers()))if(!session.routes.has(id))sendWire(session,{kind:'hello',from:session.id,host:isHost},id)
 }
 if(document.hidden||!playing){
  if(isHost&&session.links.size){
   let steps=Math.ceil(dt/.05);for(let i=0;i<steps;i++)simulate(dt/steps)
  }
  sync(dt)
 }
},100);
