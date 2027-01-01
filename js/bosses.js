// Prehistoric wildlife is Epic. Defensive species still need to be provoked.
for(let s of species){
 if(s.t===2){s.hp*=4;s.v*=1.4}
 if(s.t===3){s.hp*=10;s.v*=1.23}
}
function strike(a,p,damage){
 let target=mounted(p)?fleet[p.ride]:p;
 if(safe(p)||abs(target.y-a.y)>4+species[a.s].h)return;
 if(mounted(p))ramRig(target,damage);else hurt(p,damage)
}
function epicCombo(a,p,d){
 a.focus=p.id;
 if(a.cool>0)return;
 let reach=2+species[a.s].h*.9+(mounted(p)?1.45:0);
 if(d>reach){a.combo=0;return}
 strike(a,p,35+floor(random()*11));a.combo=(a.combo||0)+1;
 a.cool=a.combo>=3?1.9:.41;if(a.combo>=3)a.combo=0
}
function bossMind(a,s,ps,dt){
 let p=null,d=Infinity;
 for(let h of ps){let r=dist(h,a);if(!safe(h)&&r<d&&r<(a.focus===h.id?240:!mounted(h)&&h.prone?15:!mounted(h)&&h.crouch?20:158)){p=h;d=r}}
 a.focus=p?.id||null;ecology.follow(a,p);
 if(!p){a.windup=0;a.state='walk';a.speed=s.v*.1;a.yaw+=dt*.22;return}
 if(!a.seen){a.seen=true;announce('Legend spotted • '+s.name)}
 a.yaw+=wrapped(bearing(a,p)-a.yaw)*min(1,dt*6);
 a.slamCD=(a.slamCD||0)-dt;
 if(a.windup>0){
  a.speed=0;a.state='windup';a.windup=max(0,a.windup-dt);
  if(!a.windup){
   a.slamCD=6;a.cool=1.6;animalCall(a);
   for(let h of ps)if(dist(h,a)<=14&&!(h.vy>0&&h.y>ground(h.x,h.z)+.62))strike(a,h,60+floor(random()*11));
   wave(a.x,a.y,a.z);broadcast({wave:[a.x,a.y,a.z]})}
  return
 }
 if(a.slamCD<=0&&d<12){a.windup=1.45;a.state='windup';a.speed=0;animalCall(a);return}
 let reach=2+s.h*.83+(mounted(p)?1.5:0);
 a.state=d>reach?'charge':'attack';a.speed=d>reach?s.v*(d>10&&d<32?2.25:1):0;
 if(d<=reach&&a.cool<=0){strike(a,p,50+floor(random()*21));a.cool=1.8}
}
const waveGeometry=new T.RingGeometry(.90,1,72).rotateX(-pi/2),waves=[];
function wave(x,y,z){let m=new T.MeshBasicMaterial({color:0xffaf55,side:T.DoubleSide,transparent:true,depthWrite:false}),o=mesh(waveGeometry,m,scene,x,y+.34,z);o.castShadow=false;waves.push({o,life:.6});
 if(selfP()&&dist(selfP(),{x,z})<20)shake=max(shake,.38)}
function bossDraw(dt){
 for(let i=waves.length-1;i>=0;i--){let a=waves[i];a.life-=dt;a.o.scale.setScalar(14*(1-a.life/.6));a.o.material.opacity=clamp(a.life*2);
 if(a.life<=0){scene.remove(a.o);a.o.material.dispose();waves.splice(i,1)}}
}
function bossUI(p){
 let boss=null,d=Infinity;
 for(let a of animals){
 let s=species[a.s],r=dist(a,p);
 if(s.t<2||a.state==='down'||!a.focus&&!a.foe||r>245)continue;
 let rank=r+(a.focus===me||a.foe===me?0:250);
 if(rank<d){boss=a;d=rank}}
 $('boss').hidden=!boss;if(!boss)return;
 let s=species[boss.s],tier=s.t===3?'LEGENDARY':'EPIC';
 $('bossName').textContent=tier+'  /  '+s.name;
 $('bossHp').textContent=Math.ceil(boss.hp)+' / '+s.hp;
 $('bossFill').style.width=clamp(boss.hp/s.hp)*100+'%';
 $('danger').textContent=boss.windup>0?'GROUND SLAM  •  '+boss.windup.toFixed(1)+' s  •  CLEAR 14 M':boss.combo?'COMBO  •  EVADE':''
}
