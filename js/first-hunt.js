const lessons=(()=>{
 const card=$('firstHunt'),pin=$('guidePin'),gauge=$('drawGauge'),payout=[0,20,40,100];
 const deer=a=>a.s<8;
 let until=0,lastGain=0,tracked=null;
 function begin(){until=0;tracked=null;pin.hidden=card.hidden=gauge.hidden=true}
 function reward(from,to){lastGain=payout[to]-payout[from];until=time+(to===3?8:3)}
 function marker(p,a,home){
  const point=V(a.x,(a.y??ground(a.x,a.z))+(home?2.4:species[a.s].h*(a.state==='down'?.84:1.8)),a.z);
  cam.updateMatrixWorld();
  const forward=point.clone().sub(cam.position).dot(cam.getWorldDirection(V()))>0;
  const ndc=point.project(cam),d=Math.round(dist(a,p));
  let x=ndc.x,y=ndc.y;
  const off=!forward||abs(x)>.82||abs(y)>.62;
  if(!forward){x=sin(wrapped(bearing(p,a)-p.yaw-pi))>0?-1:1;y=.26}
  x=clamp(x,-.78,.78);y=clamp(y,-.60,.6);
  if(abs(x)<.13&&abs(y)<.23)y=.23;
  pin.hidden=ads||panel||d<4;
  pin.style.left=(50+50*x)+'%';pin.style.top=(50-50*y)+'%';
  pin.textContent=(off?(abs(x)>.7?(x>0?'▶':'◀'):(y>0?'▲':'▼')):'◇')+' '+(home?'Camp':species[a.s].name)+' · '+d+' m'
 }
 function hud(p){
  const stage=journal.stage(),paid=payout[stage],complete=stage===3;
  pin.hidden=true;
  gauge.hidden=!!panel||mounted(p)||p.kit!==3||!!p.reload;
  if(!gauge.hidden){
   gauge.firstChild.style.width=100*(p.draw||0)+'%';
   gauge.lastChild.textContent=!p.ammo[3]?(touch?'Tap Load':'R · Reload'):p.draw>=.96?'Release to shoot':p.draw?'Drawing…':touch?'Hold Fire to draw':'Hold left mouse to draw'
  }
  card.hidden=!!panel||(complete&&time>=until)||(ads&&p.kit===0);
  if(card.hidden)return;
  const home=!!p.lessonTag;
  let title,hint;
  if(complete){
   title='First hunt complete';hint='100 bonus coins earned · '+(touch?'Tap ◉':'B')+' for market'
  }else if(home){
   title='Bank your trophy';
   hint=mounted(p)?'Drive back to camp':p.channel?'Returning…':(touch?'Tap Camp':'Press T')+' and stand still · +60';
   marker(p,{x:0,z:5},true)
  }else{
   let target,nearest=Infinity;
   for(const a of animals)if(deer(a)&&a.state==='down'&&a.claim===p.id){
    const d=dist(p,a);if(d<nearest){nearest=d;target=a}
   }
   const harvest=!!target;
   if(!harvest){
    for(const a of animals)if(deer(a)&&a.state!=='down'&&radius(a)>18){
     const d=dist(p,a)*(a.id===tracked?.74:1);
     if(d<nearest){nearest=d;target=a}
    }
   }
   tracked=target?.id;
   if(target)marker(p,target,false);
   title=harvest?'Harvest your deer':stage?'Hunt another deer':'Hunt a deer';
   hint=mounted(p)?'Exit the vehicle to hunt':harvest?(safe(p)?'Step outside camp':(touch?'Tap Harvest':'F · Harvest')+' within 4.8 m'):(target?(touch?'Aim, then fire':p.kit===3?'Hold, draw and release':'Right aim · Left fire'):'Look near the forest edge');
   if(!mounted(p)&&stage<(harvest?2:1))hint+=' · +20'
  }
  $('questLabel').textContent=time<until?'+'+lastGain+' COINS  /  '+paid+' OF 100':'FIRST HUNT  /  '+paid+' OF 100';
  $('questName').textContent=title;$('questTip').textContent=hint;
  $('questBar').firstChild.style.width=paid+'%'
 }
 return {deer,begin,reward,hud,payout}
})();
