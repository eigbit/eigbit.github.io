import {assetUrl,geometry} from './art.js';
import {Movement} from './movement.js';

const textures = new Map();
const photos = new Map();
const W=600,H=900,columns=76,rows=116;
const clamp=(n,lo,hi)=>Math.max(lo,Math.min(hi,n));
const gauss=(x,y,c,rx,ry)=>Math.exp(-(((x-c[0])/rx)**2 + ((y-c[1])/ry)**2));
const ramp=(v,a,b)=>clamp((v-a)/(b-a),0,1);
const localCanvas=()=>Object.assign(document.createElement('canvas'),{width:W,height:H});

function loadPhoto(id){
  if(!photos.has(id))photos.set(id,new Promise((resolve,reject)=>{
    const pic=new Image();pic.crossOrigin='anonymous';let retry=0;
    pic.onload=()=>resolve(pic);
    pic.onerror=()=>{if(retry++<2)setTimeout(()=>{pic.src=assetUrl(id+'.webp')},retry*140);else {photos.delete(id);reject(Error('猫咪图像加载失败'));}};
    pic.src=assetUrl(id+'.webp');
  }));
  return photos.get(id);
}
async function coatTexture(id,coat){
  const key=id+coat;
  if(textures.has(key))return textures.get(key);
  const pic=await loadPhoto(id),canvas=localCanvas(),ctx=canvas.getContext('2d',{willReadFrequently:true});
  ctx.drawImage(pic,0,0,W,H);
  const pixels=ctx.getImageData(0,0,W,H),data=pixels.data,g=geometry[id];
  if(coat){
    for(let y=0;y<H;y++){for(let x=0;x<W;x++){
      const i=(y*W+x)*4;if(!data[i+3])continue;
      const r=data[i],v=data[i+1],b=data[i+2],l=.28*r+.57*v+.15*b;
      const inEye=g.eye.some(([ex,ey])=>((x-ex*W)/21)**2+((y-ey*H)/18)**2<1);
      if(inEye)continue;
      const keepNose=gauss(x/W,y/H,g.nose,.034,.014);
      let target,mix=1-.95*keepNose;
      if(id==='mist'){
        target=coat===1?[l*.91+27,l*.84+19,l*.85+25]:[l*.90+70,l*.84+57,l*.73+42];
      }else if(id==='mousse'){
        mix*=1-ramp(l,135,217);
        target=coat===1?[l*.88+22,l*.93+28,l*.99+33]:[l*.86+53,l*.80+48,l*.84+54];
      }else{
        target=coat===1?[l*1.03+2,l*1.02+3,l*1.01+4]:[l*.83+9,l*.72+12,l*.61+15];
      }
      data[i]=r+(target[0]-r)*mix;data[i+1]=v+(target[1]-v)*mix;data[i+2]=b+(target[2]-b)*mix;
    }}
    ctx.putImageData(pixels,0,0);
  }
  const texture={canvas,data};
  textures.set(key,texture);return texture;
}
function anchorWeights(x,y,g){
  const h=g.head,head=(1-ramp(y,h[1]+.1,h[1]+.28)) * (1-ramp(Math.abs(x-h[0]),.31,.53));
  const e0=gauss(x,y,g.ears[0],.10,.105),e1=gauss(x,y,g.ears[1],.10,.105);
  const tail=gauss(x,y,g.tail,.22,.073),back=gauss(x,y,[g.chest[0]+.26,.55],.27,.23),chest=gauss(x,y,g.chest,.29,.25);
  const eyes=g.eye.map(c=>{const dx=x-c[0],dy=y-c[1]-.06*dx;return dy*Math.exp(-((dx/.045)**4)-((dy/.035)**4));});
  const depth=head*(.35+.65*gauss(x,y,g.nose,.18,.13))+chest*.5+back*.3;
  return {head,e0,e1,tail,back,chest,depth,eye:eyes[0]+eyes[1],p0:gauss(x,y,g.paws[0],.086,.135),p1:gauss(x,y,g.paws[1],.086,.135)};
}
function pose(t,event,look,reduce){
  const idle=reduce?0:1,breath=(Math.sin(t*1.92)+.14*Math.sin(t*3.86))*.88*idle,age=t-event.time;
  const env=(dur)=>age>=0&&age<dur?Math.sin(Math.PI*age/dur)**1.25:0;
  const p=event.part,amp=p==='paw'?env(.92):env(1.65),gentle=reduce?.48:1;
  const blinkPhase=(t+.7)%5.4;
  const slowBlink=blinkPhase<.28?Math.sin(Math.PI*blinkPhase/.28)*.91*idle:0;
  const petBlink=(p==='head'||p==='chin')?amp*.95:0;
  const earPhase=t%8.3,earIdle=earPhase<.30?Math.sin(earPhase/.30*Math.PI)*idle:0;
  return {
    breath,dx:(look[0]*.029+Math.sin(t*.59)*.0035)*idle,dy:look[1]*.010*idle,
    tilt:(Math.sin(t*.67)*.008*idle+(p==='head'?-.118*amp:0))*gentle,
    lift:(p==='chin'?-.045*amp:p==='head'?.009*amp:p==='back'?-.008*amp:0)*gentle,
    chin:p==='chin'?amp*gentle:0,ear:earIdle*.22+(p==='tail'?amp*.7:0),
    arch:p==='back'?amp*gentle:0,paw:p==='paw'?amp*gentle:0,side:event.side,
    tail:(Math.sin(t*1.22)*.065*idle+(p==='tail'?Math.sin(Math.max(0,age)*8.3)*amp:0))*gentle,
    blink:Math.max(slowBlink,petBlink)
  };
}
// Vertices carry anatomical weights and a shallow depth field. Rotation is strongest at the nose.
function deform(x,y,w,g,p){
  const hx=x-g.head[0],hy=y-(g.head[1]+.14),head=w.head;
  let dx=w.depth*p.dx+head*(-1.50*hy*p.tilt)+w.chest*(x-g.chest[0])*.017*p.breath;
  let dy=w.depth*p.dy+head*(hx*p.tilt/1.50+p.lift)-w.chest*.0054*p.breath;
  dx+=(w.e0*-.034+w.e1*.018)*p.ear+w.tail*.022*p.tail+w.back*.026*p.arch;
  dy+=(w.e0*.011+w.e1*.013)*p.ear-w.tail*.037*p.tail-w.back*.036*p.arch;
  const paw=p.side?w.p1:w.p0;
  dy-=paw*.055*p.paw;dx+=paw*.022*p.paw;
  dy-=w.eye*p.blink*.96;
  dy+=head*(y-g.head[1])*.075*p.chin;
  return [x+dx,y+dy];
}
function shader(gl,type,code){
  const s=gl.createShader(type);gl.shaderSource(s,code);gl.compileShader(s);
  if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));return s;
}
function gpu(canvas){
  const gl=canvas.getContext('webgl',{alpha:true,premultipliedAlpha:true,antialias:false,powerPreference:'low-power'});
  if(!gl)return null;
  const program=gl.createProgram();
  gl.attachShader(program,shader(gl,gl.VERTEX_SHADER,'attribute vec2 pos;attribute vec2 uv;varying vec2 tex;void main(){tex=uv;gl_Position=vec4(pos.x*2.-1.,1.-pos.y*2.,0.,1.);}'));
  gl.attachShader(program,shader(gl,gl.FRAGMENT_SHADER,'precision mediump float;varying vec2 tex;uniform sampler2D skin;void main(){gl_FragColor=texture2D(skin,tex);}'));
  gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))return null;gl.useProgram(program);
  const point=(name,arr,usage)=>{const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,arr,usage);const a=gl.getAttribLocation(program,name);gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,2,gl.FLOAT,false,0,0);return b;};
  const uv=new Float32Array((columns+1)*(rows+1)*2);
  let i=0;for(let y=0;y<=rows;y++)for(let x=0;x<=columns;x++){uv[i++]=x/columns;uv[i++]=y/rows;}
  point('uv',uv,gl.STATIC_DRAW);const pos=point('pos',uv,gl.DYNAMIC_DRAW);
  const ix=[];for(let y=0;y<rows;y++)for(let x=0;x<columns;x++){let a=y*(columns+1)+x,b=a+1,c=a+columns+1,d=c+1;ix.push(a,b,c,b,d,c);}
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(ix),gl.STATIC_DRAW);
  gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);
  for(const m of [gl.TEXTURE_MAG_FILTER,gl.TEXTURE_MIN_FILTER])gl.texParameteri(gl.TEXTURE_2D,m,gl.LINEAR);
  for(const m of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,m,gl.CLAMP_TO_EDGE);
  gl.clearColor(0,0,0,0);
  return {set(t){gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,t.canvas);},draw(p){gl.viewport(0,0,canvas.width,canvas.height);gl.clear(gl.COLOR_BUFFER_BIT);gl.bindBuffer(gl.ARRAY_BUFFER,pos);gl.bufferSubData(gl.ARRAY_BUFFER,0,p);gl.drawElements(gl.TRIANGLES,ix.length,gl.UNSIGNED_SHORT,0);}};
}
// Software rasterizer uses the identical animated triangle mesh on devices without WebGL.
function software(canvas){
  const w=360,h=540;canvas.width=w;canvas.height=h;const ctx=canvas.getContext('2d');
  const frame=ctx.createImageData(w,h);let source;
  function triangle(positions,ia,ib,ic){
    const ax=positions[ia*2]*w,ay=positions[ia*2+1]*h,bx=positions[ib*2]*w,by=positions[ib*2+1]*h,cx=positions[ic*2]*w,cy=positions[ic*2+1]*h;
    const det=(by-cy)*(ax-cx)+(cx-bx)*(ay-cy);if(Math.abs(det)<.001)return;
    const uv=i=>[i%(columns+1)/columns,Math.floor(i/(columns+1))/rows];
    const [ua,va]=uv(ia),[ub,vb]=uv(ib),[uc,vc]=uv(ic);
    const minX=Math.max(0,Math.floor(Math.min(ax,bx,cx))),maxX=Math.min(w-1,Math.ceil(Math.max(ax,bx,cx)));
    const minY=Math.max(0,Math.floor(Math.min(ay,by,cy))),maxY=Math.min(h-1,Math.ceil(Math.max(ay,by,cy)));
    for(let y=minY;y<=maxY;y++){for(let x=minX;x<=maxX;x++){
      const a=((by-cy)*(x+.5-cx)+(cx-bx)*(y+.5-cy))/det,b=((cy-ay)*(x+.5-cx)+(ax-cx)*(y+.5-cy))/det,c=1-a-b;
      if(a<-.0001||b<-.0001||c<-.0001)continue;
      const u=clamp(((a*ua+b*ub+c*uc)*W)|0,0,W-1),v=clamp(((a*va+b*vb+c*vc)*H)|0,0,H-1);
      const f=(v*W+u)*4,d=(y*w+x)*4;
      for(let k=0;k<4;k++)frame.data[d+k]=source[f+k];
    }}
  }
  return {set(t){source=t.data;},draw(p){frame.data.fill(0);for(let y=0;y<rows;y++)for(let x=0;x<columns;x++){const a=y*(columns+1)+x,b=a+1,c=a+columns+1;triangle(p,a,b,c);triangle(p,b,c+1,c);}ctx.putImageData(frame,0,0);}};
}
export class CatRig{
  constructor(canvas){
    this.canvas=canvas;this.motion=new Movement();this.showingMotion=false;this.version=0;this.look=[0,0];this.target=[0,0];this.event={part:null,time:-100,side:0};this.time=0;
    this.reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.buffer=new Float32Array((columns+1)*(rows+1)*2);this.software=false;
    try{this.backend=gpu(canvas);}catch{}
    if(!this.backend)this.useSoftware();
    canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();this.useSoftware();if(this.texture)this.backend.set(this.texture);});
  }
  useSoftware(){
    const next=this.canvas.cloneNode(false);this.canvas.replaceWith(next);this.canvas=next;this.backend=software(next);this.software=true;
  }
  async setCat(id,coat){
    const version=++this.version,texture=await coatTexture(id,coat);if(version!==this.version)return false;
    if(this.id!==id){
      this.landmarks=geometry[id];this.weights=[];
      for(let y=0;y<=rows;y++)for(let x=0;x<=columns;x++)this.weights.push(anchorWeights(x/columns,y/rows,this.landmarks));
    }
    this.id=id;this.texture=texture;this.motion.reset(id,coat,this.time);this.showingMotion=false;this.event={part:null,time:-100,side:0};this.backend.set(texture);this.draw(this.time);return true;
  }
  react(part,side=0){
    const direction=(part==='head'&&this.target[0]!==0)?Math.sign(this.target[0]):(this.motion.serial%2?1:-1);
    this.event={part,side,time:this.time};
    this.motion.begin(part,side,this.time,false,direction);
  }
  clearReaction(){
    this.event={part:null,time:-100,side:0};
    this.motion.active=null;this.motion.pending=null;this.motion.sample=null;this.motion.nextIdle=this.time+2;
  }
  position(part,side=0){
    const g=this.landmarks;
    const rest={head:[g.head[0],g.head[1]-.05],chin:[g.nose[0],g.nose[1]+.055],back:[g.chest[0]+.22,g.chest[1]+.09],paw:g.paws[side],tail:g.tail};
    const [u,v]=this.motion.point(part,side)||rest[part];
    return deform(u,v,anchorWeights(u,v,g),g,this.pose);
  }
  draw(t){
    this.time=t;if(!this.texture)return;
    this.look[0]+=(this.target[0]-this.look[0])*.12;this.look[1]+=(this.target[1]-this.look[1])*.12;
    const shot=this.motion.update(t,this.reduce,this.look);
    const quiet={part:null,time:-100,side:0};
    this.pose=pose(t,(shot||this.showingMotion)?quiet:this.event,this.look,this.reduce);
    if(shot){
      if(shot.changed||!this.showingMotion){
        if(this.software){
          this.stage??=localCanvas();
          const ctx=this.stage.getContext('2d',{willReadFrequently:true});
          ctx.clearRect(0,0,W,H);ctx.drawImage(shot.canvas,0,0,W,H);
          this.backend.set({data:ctx.getImageData(0,0,W,H).data});
        }else this.backend.set({canvas:shot.canvas});
      }
      this.pose.blink=0;
      if(shot.part==='head'){
        this.pose.tilt+=shot.direction*shot.amount*.34;
        this.pose.dx+=shot.direction*shot.amount*.052;
        this.pose.lift+=shot.amount*.009;
      }
      if(shot.part==='paw'){
        // The shoulder over the planted foreleg takes the weight before the foot rises.
        const weight=Math.sin(Math.PI*Math.min(1,shot.amount))*.036;
        this.pose.dx+=(shot.side?-1:1)*weight;
        this.pose.tilt+=(shot.side?-1:1)*weight*.75;
      }
    }else if(this.showingMotion){this.backend.set(this.texture);}
    this.showingMotion=!!shot;
    let i=0;
    for(let y=0;y<=rows;y++)for(let x=0;x<=columns;x++,i++){const v=deform(x/columns,y/rows,this.weights[i],this.landmarks,this.pose);this.buffer[i*2]=v[0];this.buffer[i*2+1]=v[1];}
    this.backend.draw(this.buffer);
  }
  hit(x,y){
    if(!this.texture||x<0||x>=1||y<0||y>=1)return null;
    const g=this.landmarks;let u=x,v=y;
    for(let i=0;i<6;i++){
      const q=deform(u,v,anchorWeights(u,v,g),g,this.pose);u+=x-q[0];v+=y-q[1];
    }
    if(this.motion.sample)return this.motion.hit(u,v);
    if(u<0||v<0||u>=1||v>=1||this.texture.data[(Math.floor(v*H)*W+Math.floor(u*W))*4+3]<72)return null;
    if(v>g.tail[1]-.073&&u>(g.paws[1][0]+.10))return {part:'tail',side:0};
    if(v>.77&&u<g.paws[1][0]+.10)return {part:'paw',side:u>(g.paws[0][0]+g.paws[1][0])/2?1:0};
    if(v>g.nose[1]-.002&&v<g.nose[1]+.116&&Math.abs(u-g.nose[0])<.180)return {part:'chin',side:0};
    if(v<g.nose[1]+.075&&Math.abs(u-g.head[0])<.322)return {part:'head',side:0};
    return {part:'back',side:0};
  }
}
