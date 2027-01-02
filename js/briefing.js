// Menu-only wildlife uses negative IDs and never joins the simulation.
const briefing=(()=>{
 const box=$('briefing'),flag='ridgeline.intro.complete.v1';
 const pages=[
  {label:'North Range   /   16 km²',title:['Welcome to','Ridgeline'],name:'Gray wolf',yaw:-.72,
   copy:'The reserve is home to '+species.length+' species. Start near camp and look for deer at the edge of the trees.',
   keys:[['WASD','Move'],['Mouse','Look'],['Shift','Sprint']],mobile:[['Left stick','Move'],['Swipe right side','Look']]},
  {label:'Your first hunt',title:['Hunt. Harvest.','Survive.'],name:'Red deer',yaw:-1.05,
   copy:'Take your shot, then move close to harvest for coins. Return to camp to bank your trophy and XP. If you die, you drop unbanked trophies.',
   keys:[['RMB','Aim'],['LMB','Fire'],['F','Harvest'],['T','Camp']],mobile:[['Aim',''],['Fire',''],['Harvest',''],['Camp','Return']]},
  {label:'Legendary wildlife',title:['Find the','Golden Stag'],name:'Golden Stag',yaw:-.92,
   copy:'Search the forest beyond 1,140 m from camp. Epic harvests earn 100 coins and legendary harvests earn 500. Spend your coins on weapons in the market.',
   keys:[['J','Journal'],['B','Market'],['M','Menu']],mobile:[['◉','Market & journal'],['☰','Menu']]}
 ];
 for(const page of pages)page.animal=species.find(s=>s.name===page.name);
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 let i=0,since=0,down=null;
 function page(n){
  i=n;since=time;
  const d=pages[i];
  $('bLabel').textContent=d.label;
  $('introTitle').innerHTML=d.title[0]+'<br><em>'+d.title[1]+'</em>';
  $('bCopy').textContent=d.copy;
  $('bTips').innerHTML=(touch?d.mobile:d.keys).map(([k,t])=>'<span><kbd>'+k+'</kbd> '+t+'</span>').join('');
  $('bRank').textContent=ranks[d.animal.t]+'  /  '+d.animal.coins+' coins';
  $('bName').textContent=d.name;
  $('bCounter').textContent='0'+(i+1)+' / 03';
  box.querySelectorAll('footer i').forEach((el,j)=>el.classList.toggle('done',j<=i));
  $('bBack').hidden=!i;$('bNext').textContent=i===2?'Go to menu　→':'Next　→';
  if(!reduced.matches)$('bText').animate([{opacity:.2,transform:'translateY(9px)'},{opacity:1,transform:'none'}],{duration:330,easing:'ease-out'});
 }
 function open(){
  if(playing||box.open||session)return;
  page(0);$('menu').hidden=true;$('full').hidden=true;box.showModal();$('bNext').focus({preventScroll:true});
 }
 function close(){
  try{localStorage.setItem(flag,'yes')}catch{}
  down=null;box.close();$('menu').hidden=false;$('full').hidden=false;$('solo').focus({preventScroll:true})
 }
 function next(){if(i===2)close();else page(i+1)}
 function back(){if(i)page(i-1)}
 $('bNext').onclick=next;$('bBack').onclick=back;$('bSkip').onclick=close;
 $('replayIntro').onclick=open;box.oncancel=e=>{e.preventDefault();close()};
 window.addEventListener('keydown',e=>{
  if(!box.open)return;
  e.stopImmediatePropagation();
  if(['ArrowLeft','ArrowRight','Escape'].includes(e.key)){
   e.preventDefault();if(!e.repeat)({ArrowLeft:back,ArrowRight:next,Escape:close})[e.key]()
  }
 },true);
 box.onpointerdown=e=>{if(!e.target.closest('button'))down=[e.clientX,e.clientY]};
 box.onpointercancel=()=>down=null;
 box.onpointerup=e=>{
  if(!down)return;
  const dx=e.clientX-down[0],dy=e.clientY-down[1];down=null;
  if(Math.abs(dx)>Math.max(55,2*Math.abs(dy)))dx<0?next():back()
 };
 const active=()=>box.open;
 let subject;
 function camera(){
  const d=pages[i],s=d.animal,portrait=innerWidth<=innerHeight*.93;
  const t=reduced.matches?1:1-Math.exp(-(time-since)*.18);
  const z=-21.4,x=1.83,h=s.h,dist=h*([3.45,3.95,4.12][i]+.33*(1-t))*(portrait?1.57:1);
  const offset=portrait?0:Math.min(.52,.265*cam.aspect);
  const az=Math.atan(offset)-.07*(1-t);
  cam.position.set(x-dist*Math.sin(.07*(1-t)),ground(x,z)+h*(i===0?.69:1.04),z+dist*Math.cos(.07*(1-t)));
  cam.rotation.set(portrait?-.245:0,az,0,'YXZ');
  subject={s:s.id,x,z,yaw:d.yaw,id:-10-i,state:'idle',age:1,previewTime:reduced.matches?0:time};
 }
 function showAnimal(){animal(subject,5)}
 try{if(!localStorage.getItem(flag))open()}catch{open()}
 return {active,camera,showAnimal}
})();
