// Shared deterministic texture generator. Green is the channel sampled for roughness.
function surfacePixels(kind,size){
 const {sin,cos,min,max}=Math,smooth=t=>t*t*(3-2*t),mix=(a,b,t)=>a+(b-a)*t,ramp=(a,b,t)=>smooth(min(1,max(0,(t-a)/(b-a))));
 const count=size*size,mask=size-1,fields=new Float32Array(count),color=new Uint8ClampedArray(count*4),normal=new Uint8ClampedArray(count*4),rough=new Uint8ClampedArray(count*2);
 let state=152332+kind.charCodeAt(0),rng=()=>((state=Math.imul(1664525,state)+1013904223>>>0)/4294967296);
 for(let k=0;k<6;k++){
  let nx=(kind==='bark'||kind==='grass'||kind==='fur'?32:kind==='water'?4:8)<<k,ny=(kind==='bark'?2:kind==='water'?16:8)<<k;
  let grid=new Float32Array(nx*ny);for(let j=0;j<grid.length;j++)grid[j]=rng()-.5;
  let gain=.68**k;
  for(let y=0;y<size;y++){let v=y*ny/size,row=(v|0)*nx,row2=(row+nx)%grid.length;v=smooth(v%1);
   for(let x=0;x<size;x++){let u=x*nx/size,a=u|0,b=(a+1)%nx;u=smooth(u%1);fields[y*size+x]+=gain*mix(mix(grid[row+a],grid[row+b],u),mix(grid[row2+a],grid[row2+b],u),v)}}}
 for(let i=0;i<count;i++){
  let x=i&mask,y=i>>Math.log2(size),f=fields[i],grain=rng()-.5;
  if(kind==='bark')f=.62*f-.62*Math.exp(-Math.abs(f)*23)+grain*.16;
  if(kind==='fur')f+=.14*sin(.89*x+sin(.025*y)*2+f*3);
  if(kind==='grass')f+=.24*sin(.6*x+.16*y+f*3);
  if(kind==='skin')f+=.12*sin(.5*x+f)*cos(.7*y);
  fields[i]=f+grain*(kind==='water'?.018:.19)}
 for(let i=0;i<count;i++){
  let j=i*4,f=fields[i],v=(kind==='fur'||kind==='skin'?225:209)+f*(kind==='bark'?93:72);
  let moss=kind==='rock'?ramp(.035,.5,f):0;
  color[j]=v-96*moss;color[j+1]=v-51*moss;color[j+2]=v-140*moss;color[j+3]=255;
  rough[i*2+1]=(kind==='water'?115:205)-f*64;
  let strength=kind==='water'?440:kind==='fur'?88:168;
  normal[j]=128+strength*(fields[(i-1+count)%count]-fields[(i+1)%count]);
  normal[j+1]=128+strength*(fields[(i+size)%count]-fields[(i-size+count)%count]);normal[j+2]=248;normal[j+3]=255}

 return [color.buffer,rough.buffer,normal.buffer]
}
if(typeof document==='undefined')self.onmessage=({data:[key,kind,size]})=>{
 const maps=surfacePixels(kind,size);self.postMessage([key,maps],maps)
};
