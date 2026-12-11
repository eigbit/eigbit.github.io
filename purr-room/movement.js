import { assetUrl } from './art.js';
import { landmarks } from './landmarks.js';

const frameWidth=408,frameHeight=612,frameCount=18;
const clamp=(n,a=0,b=1)=>Math.max(a,Math.min(b,n));
const ease=n=>(n=clamp(n),n*n*(3-2*n));
const lerp=(a,b,n)=>a+(b-a)*n;
const makeFrame=()=>Object.assign(document.createElement('canvas'),{width:frameWidth,height:frameHeight});
const styles={
  head:    {sheet:'chin',peak:.77,rise:.54,hold:.83,fall:.87},
  chin:    {sheet:'chin',peak:1,rise:.73,hold:1.14,fall:.91},
  back:    {sheet:'stretch',peak:1,rise:.96,hold:.96,fall:1.03},
  tail:    {sheet:'turn',peak:1,rise:.49,hold:.78,fall:.81},
  paw:     {sheet:'pawL',peak:1,rise:.51,hold:.70,fall:.84},
  glance:  {sheet:'turn',peak:.95,rise:.68,hold:.81,fall:.88},
  settle:  {sheet:'stretch',peak:.42,rise:.89,hold:.32,fall:.85},
  bask:    {sheet:'chin',peak:.87,rise:.81,hold:.82,fall:.94}
};
const tempo={mist:1.08,mousse:1.19,amber:.88};
const idleClips=['glance','bask','glance','settle'];

function figure(id,name,t){
  const info=landmarks[id],end=info[name];
  return info.base.map((a,i)=>[lerp(a[0],end[i][0],t),lerp(a[1],end[i][1],t)]);
}
function nearLine(x,y,a,b){
  const dx=b[0]-a[0],dy=(b[1]-a[1])*1.5;
  const k=clamp(((x-a[0])*dx+(y-a[1])*1.5*dy)/(dx*dx+dy*dy||1));
  return Math.hypot(x-a[0]-dx*k,(y-a[1])*1.5-dy*k);
}
function paintCoat(ctx,id,coat,marks){
  const frame=ctx.getImageData(0,0,frameWidth,frameHeight),d=frame.data;
  const eyes=marks.slice(2,4).map(([x,y])=>[x*frameWidth,y*frameHeight]);
  const nx=marks[4][0]*frameWidth,ny=marks[4][1]*frameHeight;
  const isCream=id==='mist'&&coat===2, isPoint=id==='mousse';
  const coeff=id==='mist'?(isCream?[.90,70,.84,57,.73,42]:[.91,27,.84,19,.85,25]):
    isPoint?(coat===1?[.88,22,.93,28,.99,33]:[.86,53,.80,48,.84,54]):
    (coat===1?[1.03,2,1.02,3,1.01,4]:[.83,9,.72,12,.61,15]);
  for(let y=0;y<frameHeight;y++){
    const nearEyes=eyes.some(p=>Math.abs(y-p[1])<13);
    for(let x=0,i=y*frameWidth*4;x<frameWidth;x++,i+=4){
      if(!d[i+3])continue;
      if(nearEyes && eyes.some(p=>((x-p[0])/14)**2+((y-p[1])/12)**2<1))continue;
      const r=d[i],g=d[i+1],b=d[i+2],l=.28*r+.57*g+.15*b;
      let amount=isPoint?1-clamp((l-135)/82):1;
      if(Math.abs(x-nx)<32&&Math.abs(y-ny)<20)amount*=1-.95*Math.exp(-(((x-nx)/14)**2+((y-ny)/8.5)**2));
      d[i]=lerp(r,l*coeff[0]+coeff[1],amount);d[i+1]=lerp(g,l*coeff[2]+coeff[3],amount);d[i+2]=lerp(b,l*coeff[4]+coeff[5],amount);
    }
  }
  ctx.putImageData(frame,0,0);
}

export class Movement {
  constructor(){
    this.canvas=makeFrame();
    this.ctx=this.canvas.getContext('2d',{willReadFrequently:true});
    this.sheets=new Map();this.tinted=new Map();this.clock=0;this.cycle=0;
  }
  reset(id,coat,t){
    if(id!==this.id)this.sheets.clear();
    this.tinted.clear();this.id=id;this.coat=coat;this.active=null;this.pending=null;this.sample=null;
    this.clock=t;this.nextIdle=t+1.7;this.serial=0;this.cycle=0;this.lastPaint='';
    this.load('chin');this.load('turn');
  }
  load(name){
    const existing=this.sheets.get(name);if(existing)return existing;
    // A retained sheet is the encoded source for only this cat. Drop least-used decoded sheets.
    if(this.sheets.size>=3){
      for(const [key,old] of this.sheets)if(key!==this.active?.sheet&&key!==this.pending?.sheet&&old.ready){this.sheets.delete(key);break;}
    }
    const img=new Image();img.crossOrigin='anonymous';const item={img,ready:false};this.sheets.set(name,item);
    img.onload=()=>{item.ready=true;};img.onerror=()=>{if(this.sheets.get(name)===item)this.sheets.delete(name);};
    img.src=assetUrl(this.id+'-'+name+'.webp');return item;
  }
  begin(part,side,t,idle=false,direction=1){
    const c=styles[part],sheet=part==='paw'&&side?'pawR':c.sheet;
    this.load(sheet);
    const next={...c,sheet,part,side,idle,direction,start:t,peak:c.peak};
    if(this.active&&this.sample&&this.sample.amount>.045){
      if(this.active.part===part&&this.active.sheet===sheet&&this.sample.amount>.3&&!idle){
        this.active.start=t;this.active.rise=.27;
        this.active.release=null;this.active.holdStart=this.sample.amount;this.pending=null;
      }else{
        this.pending=next;
        if(!this.active.release)this.active.release={start:t,from:this.sample.amount,length:.20+.15*this.sample.amount};
      }
    }else{this.active=next;this.pending=null;}
    if(!idle){this.serial++;this.nextIdle=t+5.4+(this.serial%3)*.8;}
  }
  frameAt(name,i,sheet){
    if(!this.coat)return {img:sheet,x:i%6*frameWidth,y:Math.floor(i/6)*frameHeight};
    const key=name+':'+i;
    if(!this.tinted.has(key)){
      const canvas=makeFrame(),ctx=canvas.getContext('2d',{willReadFrequently:true});
      ctx.drawImage(sheet,i%6*frameWidth,Math.floor(i/6)*frameHeight,frameWidth,frameHeight,0,0,frameWidth,frameHeight);
      paintCoat(ctx,this.id,this.coat,figure(this.id,name,i/(frameCount-1)));
      if(this.tinted.size>=23)this.tinted.delete(this.tinted.keys().next().value);
      this.tinted.set(key,canvas);
    }
    return {img:this.tinted.get(key),x:0,y:0};
  }
  paint(sheet,img,amount){
    const n=amount*(frameCount-1),a=Math.floor(n),b=Math.min(frameCount-1,a+1),f=n-a;
    const key=sheet+':'+Math.round(n*100);if(key===this.lastPaint)return false;
    this.lastPaint=key;const ctx=this.ctx;
    ctx.clearRect(0,0,frameWidth,frameHeight);
    // Interpolate premultiplied pixels so neither white halos nor a second silhouette appear.
    ctx.globalCompositeOperation='lighter';
    for(const [frame,opacity] of [[a,1-f],[b,f]]){
      if(opacity<.001)continue;const s=this.frameAt(sheet,frame,img);
      ctx.globalAlpha=opacity;ctx.drawImage(s.img,s.x,s.y,frameWidth,frameHeight,0,0,frameWidth,frameHeight);
    }
    ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';return true;
  }
  update(t,reduce,look){
    this.clock=t;
    if(!this.active&&!reduce&&t>=this.nextIdle){
      const part=idleClips[this.cycle%idleClips.length];this.cycle++;
      this.begin(part,0,t,true,look[0]<0?-1:1);
      this.nextIdle=t+6.8+[.6,2.7,1.1,3.5][this.cycle%4];
    }
    if(!this.active){this.sample=null;return null;}
    const a=this.active,item=this.sheets.get(a.sheet);
    if(!item){this.active=null;this.sample=null;return null;}
    if(!item.ready){this.sample=null;return null;}
    if(!a.started){a.started=true;a.start=t;}
    const dt=(t-a.start)/tempo[this.id];let amount;
    if(a.release)amount=a.release.from*(1-ease((t-a.release.start)/a.release.length));
    else if(dt<a.rise)amount=lerp(a.holdStart||0,a.peak,ease(dt/a.rise));
    else if(dt<a.rise+a.hold)amount=a.peak-(a.part==='head'?.09:.018)*(1-Math.cos((dt-a.rise)/a.hold*Math.PI*2))*.5;
    else amount=a.peak*(1-ease((dt-a.rise-a.hold)/a.fall));
    if((a.release&&t>=a.release.start+a.release.length)||(!a.release&&dt>=a.rise+a.hold+a.fall)){
      this.active=this.pending;this.pending=null;if(this.active)this.active.start=t;this.sample=null;this.lastPaint='';return null;
    }
    if(reduce)amount*=.60;
    const changed=this.paint(a.sheet,item.img,amount);
    this.sample={sheet:a.sheet,part:a.part,side:a.side,direction:a.direction,amount,marks:figure(this.id,a.sheet,amount),canvas:this.canvas,changed};
    return this.sample;
  }
  point(part,side=0){
    const s=this.sample;if(!s)return null;const m=s.marks;
    if(part==='paw')return m[10+side];
    if(part==='tail')return m[12];
    if(part==='back')return [m[9][0]-.018,m[9][1]+.09];
    if(part==='chin')return [lerp(m[4][0],m[5][0],.45),lerp(m[4][1],m[5][1],.45)];
    return [((m[2][0]+m[3][0])*.5),((m[2][1]+m[3][1])*.38+(m[0][1]+m[1][1])*.12)];
  }
  hit(x,y){
    if(x<0||x>=1||y<0||y>=1||this.ctx.getImageData(Math.floor(x*frameWidth),Math.floor(y*frameHeight),1,1).data[3]<72)return null;
    const m=this.sample.marks;
    for(let side=0;side<2;side++){const p=m[10+side];if(((x-p[0])/.104)**2+((y-p[1])/.072)**2<1)return {part:'paw',side};}
    const tailBase=[landmarks[this.id].base[11][0]+.11,landmarks[this.id].base[11][1]];
    const tailMid=[lerp(tailBase[0],m[12][0],.77)+.026,lerp(tailBase[1],m[12][1],.29)];
    if(nearLine(x,y,tailBase,tailMid)<.071||nearLine(x,y,tailMid,m[12])<.077)return {part:'tail',side:0};
    // The muzzle turns with the skull. Project the click onto the nose-to-chin axis.
    const nose=m[4],chin=m[5],vx=chin[0]-nose[0],vy=(chin[1]-nose[1])*1.5;
    const along=((x-nose[0])*vx+(y-nose[1])*1.5*vy)/(vx*vx+vy*vy);
    if(along>-.05&&along<1.46&&nearLine(x,y,nose,chin)<.145)return {part:'chin',side:0};
    const left=Math.min(m[0][0],m[6][0])-.04,right=Math.max(m[1][0],m[7][0])+.04;
    if(x>left&&x<right&&y>Math.min(m[0][1],m[1][1])-.04&&y<chin[1]+.044)return {part:'head',side:x>(m[2][0]+m[3][0])*.5?1:0};
    return {part:'back',side:0};
  }
}
