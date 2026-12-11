// ===== 状态与猫咪模拟 =====
let S = null;
const SAVE_KEY = 'pixelcat_save_v1';

function newState(){
  return { v:1, time:7*60, coins:800, energy:100, rep:0, speed:1, unlocked:['living'],
    furn:{ living:[{u:uid(),id:'bowl',x:300},{u:uid(),id:'litter',x:340},{u:uid(),id:'bedc',x:200}] },
    inv:{ furn:{}, food:30, can:3, litter:5, med:0, toyb:0 },
    cats:[], shelter:[], shelterDay:-1, souvenirs:[], log:[], cam:{}, tasks:{day:-1,list:[]}, ach:{},
    stats:{born:0,champ:0,tnr:0,trips:0,jobs:0,shows:0}, broken:{}, dirty:{}, scratched:{}, mess:[],
    sound:true, view:'living', lastReal:Date.now(), tnr:null, tnrDay:-1, lastTnrCheck:0, showDone:{}, tutorial:0 };
}

function capacity(){ return S.unlocked.filter(id=>ROOM[id].indoor).length + (S.unlocked.includes('garage')?2:0); }
function dayOf(t){ return Math.floor(t/MIN_PER_DAY)+1; }
function clock(t){ const m=Math.floor(t%MIN_PER_DAY); return String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0'); }
function stage(c){ const a=c.age; return a<60?'幼猫':a<120?'少年':a<2500?'成年':'老年'; }
function catScale(c){ const a=c.age; return a<30?1.2:a<60?1.4:a<120?1.7:2; }
function isAdult(c){ return c.age>=120; }
function indoorRooms(){ return S.unlocked.filter(id=>ROOM[id].indoor); }
function outdoorRooms(){ return S.unlocked.filter(id=>!ROOM[id].indoor); }
function furnIn(room){ return S.furn[room]||(S.furn[room]=[]); }
function findFurn(kind){ const out=[]; for(const r of indoorRooms()) for(const f of furnIn(r)) if(FURN[f.id].kind===kind) out.push({room:r,f}); return out; }
function perchesIn(room){ const out=[]; for(const f of furnIn(room)){ for(const p of FURN[f.id].perch){ if(f.id==='vase'&&S.broken[f.u]){} out.push({f,x0:f.x+p.x,x1:f.x+p.x+p.w,h:p.h}); } } return out; }

function makeCat(o={}){
  const colors=Object.keys(COLORS), pats=Object.keys(PATTERNS), eyes=Object.keys(EYES), traits=Object.keys(TRAITS);
  const used=S?[...S.cats,...(S.shelter||[])].map(x=>x.name):[]; const free=NAMES.filter(n=>!used.includes(n));
  const c = { id:uid(), name:o.name||pick(free.length?free:NAMES), sex:o.sex||pick(['m','f']), age:o.age??rint(120,900),
    color:o.color||pick(colors), pattern:o.pattern||pick(['solid','solid','tabby','tabby','tuxedo','mitt','calico','point']),
    eyes:o.eyes||pick(['amber','amber','green','green','blue','copper','odd'].slice(0, Math.random()<0.1?7:6)), trait:o.trait||pick(traits), seed:rint(1,999),
    charm:o.charm??rint(15,55), agility:o.agility??rint(15,55), smart:o.smart??rint(15,55),
    hunger:80, energy:80, mood:70, stress:15, clean:90, health:95, bladder:20, bond:0,
    sick:null, preg:null, parents:o.parents||null, gen:o.gen||1, born:S?S.time:0,
    room:'living', x:200, h:0, face:1, path:[], act:null, frame:'sit', emote:null, busy:null, pets:[], neglect:0, lastBred:-99999, blink:false };
  if(c.pattern==='calico') c.sex = Math.random()<0.95?'f':'m';
  if(c.pattern==='point' && Math.random()<0.6) c.eyes='blue';
  return c;
}
function rarity(c){ let r=0; if(c.pattern==='calico'&&c.sex==='m') r+=40; if(c.pattern==='calico'||c.pattern==='point') r+=10; if(c.eyes==='odd') r+=15; if(c.color==='silver') r+=8; if(c.pattern==='mitt') r+=4; return r; }
function catDesc(c){ return (c.pattern==='calico'?'':COLORS[c.color].name)+PATTERNS[c.pattern].name+' · '+EYE_NAME[c.eyes]+'眼'; }

function emote(c,e,dur=6){ c.emote={e,until:S.time+dur}; }

// ===== 路径 =====
function pathTo(c,room,x,h=0,thenAct=null){
  c.path=[]; c.act=null;
  if(c.h>0) c.path.push({t:'jump',x:clamp(c.x+(Math.random()<.5?-14:14),30,W-20),h:0});
  if(room!==c.room){ c.path.push({t:'walk',x:22}); c.path.push({t:'door',room}); }
  if(h>0){ c.path.push({t:'walk',x:clamp(x+(x>200?-18:18),30,W-20)}); c.path.push({t:'jump',x,h}); }
  else c.path.push({t:'walk',x:clamp(x,26,W-16)});
  if(thenAct) c.path.push({t:'act',...thenAct});
}
function setAct(c,name,dur,extra={}){ c.path=[]; c.act={name,until:S.time+dur,...extra}; }

function stepMove(c,dt){
  const st=c.path[0]; if(!st) return;
  if(st.t==='walk'){
    const sp=(c.run?55:22)*dt; const d=st.x-c.x; c.face=d>=0?1:-1;
    if(Math.abs(d)<=sp){ c.x=st.x; c.path.shift(); c.run=false; } else c.x+=Math.sign(d)*sp;
    c.frame=(Math.floor(S.time*(c.run?6:3))%2)?'walk1':'walk2';
  } else if(st.t==='jump'){
    if(st.p===undefined){ st.p=0; st.sx=c.x; st.sh=c.h; c.face=st.x>=c.x?1:-1; if(Math.random()<.3) sfx('jump'); }
    st.p+=dt/0.55; const p=Math.min(1,st.p);
    c.x=st.sx+(st.x-st.sx)*p; const arc=Math.max(18,Math.abs(st.h-st.sh)*0.5);
    c.h=st.sh+(st.h-st.sh)*p+Math.sin(p*Math.PI)*arc; c.frame='jump';
    if(p>=1){ c.h=st.h; c.path.shift(); }
  } else if(st.t==='door'){
    c.path.shift(); c.room=st.room; c.x=22; c.h=0;
    if(st.room==='OUT'){ c.room=c.busy&&c.busy.room?c.busy.room:'OUT'; c.x=22; }
  } else if(st.t==='act'){
    c.path.shift(); setAct(c,st.name,st.dur,st);
  }
}

// ===== 需求 =====
function needs(c,dt){
  const sleeping=c.act&&c.act.name==='sleep';
  const kitten=c.age<60;
  c.age+=dt/CAT_DAY_MIN;
  c.hunger=clamp(c.hunger-dt*(c.trait==='glutton'?0.085:0.065)*(kitten?1.2:1));
  c.energy=clamp(c.energy+(sleeping?0.32:-0.05)*dt*(c.trait==='lazy'&&!sleeping?1.2:1));
  c.bladder=clamp(c.bladder+0.055*dt);
  c.clean=clamp(c.clean-0.008*dt);
  let ds=0.008; if(c.trait==='timid') ds*=1.6; if(c.mood>70) ds-=0.02; if(totalDirty()>160) ds+=0.02; if(S.mess.length) ds+=0.01*S.mess.length;
  if(c.room==='garage'||c.room==='sun') ds-=0.01;
  c.stress=clamp(c.stress+ds*dt);
  c.neglect+=dt;
  let target=(c.hunger*0.3+c.energy*0.15+c.clean*0.15+c.health*0.2+ (100-c.stress)*0.2) + Math.min(10,c.bond/10);
  if(c.neglect>480 && c.trait==='social') target-=20; if(c.sick) target-=15;
  c.mood=clamp(c.mood+(target-c.mood)*0.015*dt);
  let dh=0; if(c.hunger<10) dh-=0.05; if(c.sick) dh-=0.012; if(c.hunger>40&&!c.sick) dh+=0.01; if(findFurn('water').length) dh+=0.004; if(findFurn('heater').length&&!c.sick) dh+=0.003;
  if(c.age>3000) dh-=0.003;
  c.health=clamp(c.health+dh*dt);
  if(!c.sick && c.stress>65 && Math.random()<0.00025*dt) getSick(c);
  if(c.sick && c.health>80 && c.mood>75 && Math.random()<0.0004*dt){ c.sick=null; notify(c.name+' 的感冒自己好了 🎉','good'); }
  if(c.health<=5){ c.health=55; c.sick=null; const fee=Math.min(S.coins,200); S.coins-=fee; notify('🚑 '+c.name+' 身体撑不住被紧急送医，花费 '+fee+' 金币。要多照顾它呀','bad'); sfx('bad'); }
}
function getSick(c){ c.sick={name:'猫感冒',since:S.time}; notify('🤧 '+c.name+' 感冒了！记得喂药，小心传染','bad'); }
function totalDirty(){ let t=0; for(const k in S.dirty) t+=S.dirty[k]; return t; }

// ===== AI =====
function weighted(list){ const tot=list.reduce((a,b)=>a+Math.max(0,b[1]),0); let r=Math.random()*tot; for(const [v,w] of list){ r-=Math.max(0,w); if(r<=0) return v; } return list[0][0]; }

function decide(c){
  const outdoor=!ROOM[c.room]||!ROOM[c.room].indoor;
  if(outdoor){ // 出游中
    const a=weighted([['wander',4],['sit',3],['sun',2],['chase',2],['groom',1]]);
    if(a==='wander') pathTo(c,c.room,rnd(40,W-30));
    else if(a==='chase'){ c.run=true; pathTo(c,c.room,rnd(40,W-30),0,{name:'hop',dur:3}); }
    else if(a==='sun') setAct(c,'sleep',rnd(20,60));
    else setAct(c,a==='groom'?'groom':'sit',rnd(5,15));
    return;
  }
  // 生理需求优先
  if(c.hunger<40){
    const bowls=findFurn('bowl');
    if(bowls.length && S.inv.food>0){ const b=pick(bowls); pathTo(c,b.room,b.f.x+11,0,{name:'eat',dur:6}); return; }
    if(Math.random()<.5){ emote(c,'🍽️',10); sfx('meow'); }
  }
  if(c.bladder>75){
    const boxes=findFurn('litter').filter(b=>(S.dirty[b.f.u]||0)<100);
    if(boxes.length){ const b=pick(boxes); pathTo(c,b.room,b.f.x+15,0,{name:'litter',dur:3,fu:b.f.u}); return; }
    pathTo(c,c.room,rnd(40,W-30),0,{name:'pee',dur:2}); return;
  }
  const hr=hourOf(S.time); const night=hr<6||hr>=23;
  if(c.energy<30 || (night && Math.random()<(c.trait==='lazy'?0.8:0.55))){ goSleep(c); return; }
  const allP=[]; for(const r of indoorRooms()) for(const p of perchesIn(r)) allP.push({room:r,...p});
  const high=allP.filter(p=>p.h>=60);
  const toys=[...findFurn('toy'),...findFurn('scratch')];
  const vases=findFurn('vase').filter(v=>!S.broken[v.f.u]);
  const watch=[...findFurn('tank'),...findFurn('window')];
  const kittenish=c.age>=60&&c.age<180;
  const play=c.trait==='playful'?2:1, cur=c.trait==='curious'?2.5:1;
  const bored=c.neglect>360?2:1;
  const canOut=outdoorRooms().length && c.mood>35 && c.health>50 && !night && c.age>=60 && c.energy>40;
  const a=weighted([
    ['wander',3],['perch',allP.length?3:0],['parkour',high.length?1.5*play*bored:0],['toy',toys.length?2*play:0],
    ['scratch',findFurn('sofa').length&&!findFurn('scratch').length?0.6*bored:0],
    ['watch',watch.length?2:0],['groom',c.clean<70?3:1],['vase',vases.length?0.35*cur*bored*(kittenish?2.5:1):0],
    ['seek',c.trait==='social'?1.5:0.4],['out',canOut?0.5*cur:0],['room',indoorRooms().length>1?2:0],['sit',2],['nap',c.trait==='lazy'?2.5:0.7]
  ]);
  switch(a){
    case 'wander': pathTo(c,c.room,rnd(30,W-24),0,{name:'sit',dur:rnd(3,8)}); break;
    case 'perch': { const p=pick(allP); pathTo(c,p.room,rnd(p.x0+5,p.x1-5),p.h,{name:Math.random()<.5?'sleep':'sit',dur:rnd(10,40)}); break; }
    case 'parkour': { const p=pick(high); pathTo(c,p.room,rnd(p.x0+5,p.x1-5),p.h,{name:'leap',dur:rnd(3,8)}); break; }
    case 'toy': { const t=pick(toys); pathTo(c,t.room,t.f.x+FURN[t.f.id].w/2,0,{name:FURN[t.f.id].kind==='scratch'?'claw':'toy',dur:rnd(4,9)}); break; }
    case 'scratch': { const s=pick(findFurn('sofa')); pathTo(c,s.room,s.f.x+6,0,{name:'clawsofa',dur:4,fu:s.f.u}); break; }
    case 'watch': { const w=pick(watch); const p=FURN[w.f.id].perch[0]; pathTo(c,w.room,w.f.x+p.x+p.w/2,p.h,{name:'watch',dur:rnd(10,30)}); break; }
    case 'groom': setAct(c,'groom',rnd(4,8)); break;
    case 'vase': { const v=pick(vases); pathTo(c,v.room,v.f.x+8,28,{name:'knock',dur:3,fu:v.f.u}); break; }
    case 'seek': pathTo(c,c.room,rnd(150,250),0,{name:'seek',dur:6}); break;
    case 'out': goOutAuto(c); break;
    case 'room': { const rs=indoorRooms().filter(r=>r!==c.room); pathTo(c,pick(rs),rnd(60,W-40),0,{name:'sit',dur:rnd(3,8)}); break; }
    case 'nap': goSleep(c,rnd(20,60)); break;
    default: setAct(c,'sit',rnd(4,10));
  }
}
function goSleep(c,dur){
  const beds=[...findFurn('bed'),...findFurn('sofa'),...findFurn('heater')];
  const d=dur||rnd(60,160);
  if(beds.length&&Math.random()<.8){ const b=pick(beds); const p=FURN[b.f.id].perch[0]; pathTo(c,b.room,b.f.x+p.x+p.w/2+rnd(-6,6),p.h,{name:'sleep',dur:d}); }
  else pathTo(c,c.room,rnd(40,W-30),0,{name:'sleep',dur:d});
}
function goOutAuto(c){
  const room=pick(outdoorRooms()); const trip=TRIPS.find(t=>t.room===room);
  c.busy={type:'trip',trip:trip.id,room,until:S.time+rnd(60,150)*(trip.hours/3),next:S.time+rnd(20,40),events:[],auto:true};
  pathTo(c,c.room,22); c.path.push({t:'door',room}); notify('🚪 '+c.name+' 自己溜出门去'+ROOM[room].name+'玩了','info');
}

function finishAct(c){
  const a=c.act; c.act=null; if(!a) return;
  switch(a.name){
    case 'eat': if(S.inv.food>0){ S.inv.food--; c.hunger=clamp(c.hunger+50); c.mood=clamp(c.mood+(c.trait==='glutton'?10:4)); emote(c,'😋'); } break;
    case 'litter': c.bladder=0; S.dirty[a.fu]=(S.dirty[a.fu]||0)+20; break;
    case 'pee': c.bladder=0; S.mess.push({room:c.room,x:c.x}); emote(c,'💦'); notify('😾 '+c.name+' 在'+ROOM[c.room].name+'地上尿了…需要可用的猫砂盆（点击污渍清理）','bad'); break;
    case 'leap': { const tx=clamp(c.x+(c.x>W/2?-rnd(60,110):rnd(60,110)),30,W-24); c.path=[{t:'jump',x:tx,h:0}]; c.act=null; emote(c,'✨',4); c.agility=clamp(c.agility+0.5); c.stress=clamp(c.stress-8); c.mood=clamp(c.mood+4); if(S.view===c.room&&!window._quiet&&Math.random()<.5) toast('🤸 '+c.name+' 从高处一跃而下！','info'); return; }
    case 'toy': c.agility=clamp(c.agility+0.4); c.mood=clamp(c.mood+6); c.stress=clamp(c.stress-6); c.energy=clamp(c.energy-4); break;
    case 'claw': c.stress=clamp(c.stress-12); break;
    case 'clawsofa': c.stress=clamp(c.stress-10); S.scratched[a.fu]=1; if(S.view===c.room) notify('😼 '+c.name+' 在挠沙发！买个猫抓板吧','bad',true); break;
    case 'watch': c.mood=clamp(c.mood+6); c.smart=clamp(c.smart+0.4); break;
    case 'groom': c.clean=clamp(c.clean+18); break;
    case 'knock': if(!S.broken[a.fu]){ S.broken[a.fu]=1; c.mood=clamp(c.mood+10); emote(c,'😼',8); sfx('crash'); notify('💥 '+c.name+' 把花瓶推下去了！（装修里可花 40 金币修复）','bad'); } c.path=[{t:'jump',x:clamp(c.x+30,30,W-24),h:0}]; return;
    case 'seek': emote(c,'❗',6); sfx('meow'); break;
    case 'sleep': emote(c,'☀️',3); break;
  }
  if(a.name==='sit'||a.name==='groom'||a.name==='watch'){ c.stress=clamp(c.stress-1); }
}

function updateCat(c,dt){
  needs(c,dt);
  if(c.busy && c.busy.type==='job'){ if(S.time>=c.busy.until) finishJob(c); return; }
  if(c.busy && c.busy.type==='trip'){
    if(S.time>=c.busy.next && c.busy.events.length<6){ tripEvent(c); c.busy.next=S.time+rnd(30,80); }
    if(S.time>=c.busy.until){ finishTrip(c); return; }
    if(!c.busy.room){ return; }
    if(c.room!==c.busy.room && c.path.length===0){ c.room=c.busy.room; c.x=22; }
  }
  if(c.emote&&S.time>c.emote.until) c.emote=null;
  c.blink = (Math.floor(S.time*2+c.seed)%17)===0;
  if(c.path.length){ stepMove(c,dt); return; }
  if(c.act){
    const n=c.act.name;
    c.frame = n==='sleep'?'sleep': (n==='toy'||n==='hop'||n==='play')? ((Math.floor(S.time*4)%3===0)?'jump':'sit') : 'sit';
    if(n==='sleep' && Math.floor(S.time)%8===0 && !c.emote) emote(c,'💤',3);
    if(n==='play'||n==='toy') c.hOff=(Math.floor(S.time*4)%3===0)?6:0; else c.hOff=0;
    if(n==='sleep' && c.energy>=99 && c.act.until-S.time>10) c.act.until=S.time+2;
    if(S.time>=c.act.until) finishAct(c);
    return;
  }
  decide(c);
}
