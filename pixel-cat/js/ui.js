// ===== 界面：提示、音效、场景渲染、交互 =====
const $=s=>document.querySelector(s);
const cv=$('#cv'), ctx=cv.getContext('2d'); ctx.imageSmoothingEnabled=false;
let decoMode=false, decoSel=null, popCat=null, mouse={x:-1,y:-1}, logDirty=true;

function notify(text,type='info',toastIt=false){
  S.log.unshift({t:clock(S.time),d:dayOf(S.time),text,type}); if(S.log.length>150) S.log.length=150; logDirty=true;
  if(window._quiet){ if(type!=='info'&&window._offlineLog) window._offlineLog.push(text); return; }
  if(type!=='info'||toastIt) toast(text,type);
}
function toast(text,type){ const box=$('#toasts'); const d=document.createElement('div'); d.className='toast '+type; d.textContent=text; box.appendChild(d);
  while(box.children.length>2) box.firstChild.remove(); setTimeout(()=>d.remove(),2400); }

// ===== 合成音效 =====
let AC=null;
function ac(){ if(!AC){ try{ AC=new (window.AudioContext||window.webkitAudioContext)(); }catch(e){} } return AC; }
function tone(type,f0,f1,dur,vol=0.08,delay=0){ const a=ac(); if(!a) return; const t=a.currentTime+delay; const o=a.createOscillator(), g=a.createGain();
  o.type=type; o.frequency.setValueAtTime(f0,t); o.frequency.exponentialRampToValueAtTime(Math.max(30,f1),t+dur);
  g.gain.setValueAtTime(0.0001,t); g.gain.exponentialRampToValueAtTime(vol,t+0.02); g.gain.exponentialRampToValueAtTime(0.0001,t+dur);
  o.connect(g).connect(a.destination); o.start(t); o.stop(t+dur+0.05); }
function noise(dur,vol=0.06,hp=800){ const a=ac(); if(!a) return; const b=a.createBuffer(1,a.sampleRate*dur,a.sampleRate); const d=b.getChannelData(0); for(let i=0;i<d.length;i++) d[i]=(Math.random()*2-1)*(1-i/d.length);
  const s=a.createBufferSource(); s.buffer=b; const f=a.createBiquadFilter(); f.type='highpass'; f.frequency.value=hp; const g=a.createGain(); g.gain.value=vol; s.connect(f).connect(g).connect(a.destination); s.start(); }
let lastSfx={};
function sfx(n){
  if(window._quiet||!S||!S.sound) return; const now=performance.now(); if(lastSfx[n]&&now-lastSfx[n]<250) return; lastSfx[n]=now;
  switch(n){
    case 'meow': tone('sawtooth',520,760,0.12,0.05); tone('sawtooth',760,430,0.28,0.05,0.12); break;
    case 'purr': for(let i=0;i<6;i++) tone('triangle',70,60,0.07,0.09,i*0.08); break;
    case 'coin': tone('square',988,988,0.07,0.04); tone('square',1319,1319,0.18,0.04,0.07); break;
    case 'jump': tone('square',300,700,0.1,0.025); break;
    case 'crash': noise(0.4,0.15,400); tone('triangle',1800,600,0.2,0.05); break;
    case 'hiss': noise(0.35,0.08,2500); break;
    case 'eat': for(let i=0;i<3;i++) tone('square',200,140,0.05,0.04,i*0.09); break;
    case 'good': [523,659,784].forEach((f,i)=>tone('square',f,f,0.1,0.035,i*0.08)); break;
    case 'bad': tone('square',400,200,0.3,0.035); break;
    case 'event': [523,659,784,1047].forEach((f,i)=>tone('triangle',f,f,0.14,0.06,i*0.1)); break;
    case 'click': tone('square',800,800,0.03,0.02); break;
  }
}

// ===== 场景渲染 =====
const STRAYS={ park:[{color:'black',pattern:'tuxedo',eyes:'green',x:250,seed:3,act:'sit'},{color:'orange',pattern:'tabby',eyes:'amber',x:120,seed:5,act:'sleep'},{color:'gray',pattern:'solid',eyes:'copper',x:330,seed:8,act:'sit'}],
  yard:[{color:'brown',pattern:'tabby',eyes:'green',x:90,seed:4,act:'sleep'}], garden:[] };
function render(){
  const room=ROOM[S.view]; ctx.imageSmoothingEnabled=false;
  if(room.indoor) drawIndoor(ctx,room,S.time); else drawOutdoor(ctx,room,S.time);
  const fs=[...furnIn(S.view)].sort((a,b)=>(a.id==='rug'?-1:0)-(b.id==='rug'?-1:0));
  let hover=null;
  if(room.indoor) for(const f of fs){ if(f.id==='rug'||f.id==='window') continue; const w=FURN[f.id].w; ctx.fillStyle='rgba(20,10,5,.22)'; ctx.beginPath(); ctx.ellipse(f.x+w/2,FLOOR+1,w/2+2,3,0,0,Math.PI*2); ctx.fill(); }
  for(const f of fs){ drawFurn(ctx,f,S.time,{food:S.inv.food>0,dirty:S.dirty[f.u]||0,broken:S.broken[f.u],scratched:S.scratched[f.u]});
    if(decoMode && mouse.x>=f.x&&mouse.x<=f.x+FURN[f.id].w&&mouse.y>FLOOR-110&&mouse.y<FLOOR+6) hover=f; }
  S.mess.forEach(m=>{ if(m.room===S.view){ R(ctx,'#d9c34a',m.x-9,FLOOR+3,18,3); R(ctx,'#e8d35a',m.x-6,FLOOR+2,12,2);} });
  if(!room.indoor){ for(const s of (STRAYS[room.scene]||[])){ const hr=hourOf(S.time); if(hr<6) continue; drawCat(ctx,s,s.x,FLOOR+4,s.act,-1,2); }
    drawButterflies(ctx,S.time,room.scene==='park'?2:3,room.id.length*40); }
  if(room.indoor) drawSunbeam(room);
  const cats=S.cats.filter(c=>c.room===S.view).sort((a,b)=>a.h-b.h);
  for(const c of cats){ const s=catScale(c); const sy=FLOOR+(c.h>0?0:3)-(c.frame==='jump'?0:c.h); const w=(c.frame==='sit'?11:c.frame==='sleep'?14:15)*s;
    ctx.fillStyle='rgba(20,10,5,'+(c.frame==='jump'?.12:.25)+')'; ctx.beginPath(); ctx.ellipse(c.x,sy,w/2,Math.max(1.5,s*1.1),0,0,Math.PI*2); ctx.fill(); }
  for(const c of cats){
    const y=FLOOR+(c.h>0?0:3)-c.h-(c.hOff||0);
    c._bb=drawCat(ctx,c,c.x,y,c.frame,c.face,catScale(c));
    if(c.sick && Math.floor(S.time)%20<3 && !c.emote) emote(c,'🤧',2);
  }
  const lamps=furnIn(S.view).filter(f=>f.id==='lamp').map(f=>f.x+7);
  if(room.indoor) drawNight(ctx,S.time,lamps); else { const d=darkness(hourOf(S.time)); if(d>0){ ctx.fillStyle='rgba(15,18,50,'+d*0.8+')'; ctx.fillRect(0,0,W,H);} }
  { const vg=ctx.createRadialGradient(W/2,H/2,H*0.45,W/2,H/2,W*0.62); vg.addColorStop(0,'rgba(0,0,0,0)'); vg.addColorStop(1,'rgba(10,5,15,.32)'); ctx.fillStyle=vg; ctx.fillRect(0,0,W,H); }
  // 夜里猫眼发光
  const dk=darkness(hourOf(S.time));
  for(const c of cats){ const bb=c._bb; if(!bb) continue;
    if(dk>0.3 && c.frame!=='sleep' && !c.blink){ ctx.fillStyle='rgba(190,255,120,.9)'; const s=catScale(c); const w=SPR[c.frame][0].length;
      const ex=(c.frame==='sit'?[10,12]:[13,15]).map(i=>c.face<0?w-1-i:i); for(const i of ex) ctx.fillRect(Math.round(bb.x+i*s),Math.round(bb.y+2*s),Math.max(1,Math.round(s)),Math.max(1,Math.round(s))); }
    ctx.font='11px sans-serif'; ctx.textAlign='center';
    if(c.emote) ctx.fillText(c.emote.e,bb.x+bb.w/2,bb.y-3);
    if(popCat===c){ R(ctx,'#ffe07a',bb.x+bb.w/2-3,bb.y-(c.emote?16:6)-Math.abs(Math.sin(S.time*3))*2,6,3); R(ctx,'#ffe07a',bb.x+bb.w/2-1,bb.y-(c.emote?13:3)-Math.abs(Math.sin(S.time*3))*2,2,2); }
    if(c.preg){ ctx.font='8px sans-serif'; ctx.fillText('🤰',bb.x+bb.w-2,bb.y+4); }
  }
  // 装修预览
  if(decoMode){
    ctx.fillStyle='rgba(255,231,168,.08)'; ctx.fillRect(0,0,W,H);
    if(hover){ ctx.strokeStyle='#ffe07a'; ctx.lineWidth=1; ctx.strokeRect(hover.x-1.5,FLOOR-115.5,FURN[hover.id].w+3,120); }
    else if(decoSel && S.inv.furn[decoSel]>0 && mouse.x>=0){ ctx.globalAlpha=.55; const x=Math.round(clamp(mouse.x-FURN[decoSel].w/2,40,W-FURN[decoSel].w-2)); drawFurn(ctx,{id:decoSel,x,u:'ghost'},S.time,{}); ctx.globalAlpha=1; }
  }
  if(S.view!==lastView){ lastView=S.view; updateRoomTitle(); }
}
let lastView=null;
function drawSunbeam(room){
  const hr=hourOf(S.time); if(hr<7||hr>=18.5) return;
  const k=hr<9?(hr-7)/2:hr>16.5?(18.5-hr)/2:1; const warm=hr>16||hr<8.5;
  const wx=room.glass?117:150, ww=room.glass?150:84, wy=34, wh=room.glass?100:70;
  const sk=hr<12?60:-60+(hr-12)*0; const dx=(12.5-hr)*-9;
  const g=ctx.createLinearGradient(0,wy,0,H); const col=warm?'255,190,120':'255,240,200';
  g.addColorStop(0,'rgba('+col+','+(0.16*k)+')'); g.addColorStop(1,'rgba('+col+',0)');
  ctx.save(); ctx.globalCompositeOperation='lighter'; ctx.fillStyle=g; ctx.beginPath();
  ctx.moveTo(wx,wy); ctx.lineTo(wx+ww,wy); ctx.lineTo(wx+ww+dx+40,H); ctx.lineTo(wx+dx-10,H); ctx.closePath(); ctx.fill();
  const t=performance.now()/1000;
  for(let i=0;i<16;i++){ const p=(t*0.04+hash2(i,3,9))%1; const y=wy+p*(FLOOR-wy); const fx=wx+hash2(i,4,9)*ww+(dx+25)*p+Math.sin(t*0.7+i)*4;
    const a=(0.35+0.35*Math.sin(t*2+i*1.7))*k; ctx.fillStyle='rgba(255,245,215,'+a.toFixed(3)+')'; ctx.fillRect(Math.round(fx),Math.round(y),1,1); }
  ctx.restore();
}
function updateRoomTitle(){ const r=ROOM[S.view]; $('#roomTitle').textContent=(r.indoor?'🏠 ':'🌳 ')+r.name; }

// ===== 坐标与点击 =====
function toLogic(e){ const rc=cv.getBoundingClientRect(); const sc=Math.min(rc.width/W,rc.height/H); const ox=rc.left+(rc.width-W*sc)/2, oy=rc.top+(rc.height-H*sc)/2;
  return {x:(e.clientX-ox)/sc, y:(e.clientY-oy)/sc, sc, ox, oy}; }
cv.addEventListener('mousemove',e=>{ const p=toLogic(e); mouse.x=p.x; mouse.y=p.y; });
cv.addEventListener('mouseleave',()=>{ mouse.x=-1; });
cv.addEventListener('click',e=>{
  ac(); const p=toLogic(e); mouse.x=p.x; mouse.y=p.y;
  if(decoMode){ decoClick(p); return; }
  const cats=S.cats.filter(c=>c.room===S.view&&c._bb).sort((a,b)=>b.h-a.h);
  for(const c of cats){ const b=c._bb; if(p.x>=b.x-3&&p.x<=b.x+b.w+3&&p.y>=b.y-4&&p.y<=b.y+b.h+3){ openPop(c); return; } }
  for(let i=0;i<S.mess.length;i++){ const m=S.mess[i]; if(m.room===S.view&&Math.abs(p.x-m.x)<14&&p.y>FLOOR-8){ cleanMess(i); return; } }
  for(const f of furnIn(S.view)){ if(p.x>=f.x&&p.x<=f.x+FURN[f.id].w&&p.y>FLOOR-40){ 
    if(f.id==='litter'){ cleanLitter(); return; }
    if(f.id==='bowl'){ toast('🥣 猫粮库存：'+S.inv.food+' 份'+(S.inv.food<5?'（快没了，去商店补货）':''),'info'); return; }
    if(f.id==='vase'&&S.broken[f.u]){ if(confirm('花 40 金币修复花瓶？')) repairVase(f.u); return; }
  } }
  closePop();
});
function decoClick(p){
  for(const f of [...furnIn(S.view)].reverse()){ if(p.x>=f.x&&p.x<=f.x+FURN[f.id].w&&p.y>FLOOR-115){
    if(f.id==='vase'&&S.broken[f.u]){ repairVase(f.u); return; } pickupFurn(S.view,f); sfx('click'); renderDecoBar(); return; } }
  if(decoSel&&S.inv.furn[decoSel]>0){ placeFurn(decoSel,S.view,p.x); if(!(S.inv.furn[decoSel]>0)) decoSel=null; renderDecoBar(); }
}
function enterDeco(){ if(!ROOM[S.view].indoor){ S.view='living'; } decoMode=true; closePop(); closeModal(); renderDecoBar(); }
function exitDeco(){ decoMode=false; $('#decoBar').classList.add('hide'); }
function renderDecoBar(){
  const bar=$('#decoBar'); bar.classList.remove('hide');
  const items=Object.entries(S.inv.furn).filter(([k,v])=>v>0);
  if(decoSel&&!(S.inv.furn[decoSel]>0)) decoSel=null; if(!decoSel&&items.length) decoSel=items[0][0];
  bar.innerHTML='<b style="flex:none">🛠️ 装修中</b>'+(items.length?items.map(([k,v])=>'<span class="it'+(k===decoSel?' sel':'')+'" data-k="'+k+'">'+FURN[k].emoji+' '+FURN[k].name+' ×'+v+'</span>').join(''):'<span class="hint" style="margin:0">仓库空了，去「装修→家具商店」买家具</span>')+
    '<span style="flex:1"></span><span class="hint" style="margin:0;flex:none">点空地放置 · 点家具收回</span><button class="pbtn" id="decoShop">🛒 商店</button><button class="pbtn pri" id="decoDone">完成</button>';
  bar.querySelectorAll('.it').forEach(el=>el.onclick=()=>{ decoSel=el.dataset.k; renderDecoBar(); });
  $('#decoDone').onclick=exitDeco; $('#decoShop').onclick=()=>openPanel('deco',1);
}

// ===== 猫咪浮窗 =====
function meter(label,v,color){ return '<div class="meter"><span>'+label+'</span><span class="mb"><i style="width:'+Math.round(v)+'%;background:'+color+'"></i></span><span>'+Math.round(v)+'</span></div>'; }
function catMeters(c){ return meter('饱腹',c.hunger,'#e8923a')+meter('精力',c.energy,'#4a9be8')+meter('心情',c.mood,'#e74c8c')+meter('压力',c.stress,'#8e44ad')+meter('清洁',c.clean,'#5fb3d9')+meter('健康',c.health,'#4caf50'); }
function catStatus(c){ if(c.busy) return c.busy.type==='job'?'💼 打工中（'+clock(c.busy.until)+' 回来）':'🎒 出游中（'+clock(c.busy.until)+' 回来）'; return '📍 '+(ROOM[c.room]?ROOM[c.room].name:'外面')+' · '+actLabel(c); }
function openPop(c){ popCat=c; sfx('meow'); renderPop(); }
function closePop(){ popCat=null; $('#catPop').classList.add('hide'); }
function renderPop(){
  const c=popCat; const el=$('#catPop'); if(!c||c.room!==S.view){ closePop(); return; }
  el.classList.remove('hide');
  el.innerHTML='<h3><span>'+c.name+' '+(c.sex==='m'?'♂':'♀')+'</span><button id="popX">✕</button></h3><div class="meta">'+stage(c)+' '+Math.floor(c.age)+' 天 · '+TRAITS[c.trait].name+' · '+catDesc(c)+'</div>'+
    '<div class="meta">'+catStatus(c)+(c.sick?' · <b style="color:#d9534f">🤧'+c.sick.name+'</b>':'')+(c.preg?' · 🤰怀孕中':'')+'</div>'+catMeters(c)+
    '<div class="acts"><button data-a="pet">🤚撸猫</button><button data-a="feed">🥫喂食</button><button data-a="play">🪶陪玩</button><button data-a="info">📋详情</button>'+
    (c.sick?'<button data-a="med">💊喂药</button>':'')+(S.inv.toyb>0?'<button data-a="nip">🌿猫薄荷</button>':'')+(findFurn('tub').length?'<button data-a="bath">🛁洗澡</button>':'')+'</div>';
  const b=c._bb||{x:W/2,y:100,w:10}; const rc=cv.getBoundingClientRect(); const sc=Math.min(rc.width/W,rc.height/H); const ox=(rc.width-W*sc)/2, oy=(rc.height-H*sc)/2;
  let left=ox+(b.x+b.w/2)*sc-115, top=oy+b.y*sc-el.offsetHeight-14; const scr=$('#screen').getBoundingClientRect();
  if(top<4) top=oy+(b.y+b.h)*sc+10; left=clamp(left,4,scr.width-el.offsetWidth-4); top=clamp(top,4,scr.height-el.offsetHeight-4);
  el.style.left=left+'px'; el.style.top=top+'px';
  $('#popX').onclick=closePop;
  el.querySelectorAll('[data-a]').forEach(bt=>bt.onclick=()=>{ const a=bt.dataset.a;
    ({pet:petCat,feed:feedCat,play:playCat,med:medCat,nip:nipCat,bath:bathCat})[a]?.(c); if(a==='info'){ openPanel('cats',0,c.id); } renderPop(); });
}

// ===== HUD / 房间 / 侧栏 =====
function renderHUD(){
  $('#hCoins').textContent=Math.floor(S.coins); $('#hEnergy').textContent=Math.floor(S.energy); $('#hEnergyBar').style.width=S.energy+'%';
  $('#hRep').textContent=S.rep; $('#hClock').textContent=dayOf(S.time)+'天 '+clock(S.time); $('#hCats').textContent=S.cats.length+'/'+capacity();
  $('#hSpeed').textContent=S.speed===0?'❚❚ PAUSE':'▶ '+S.speed+'X'; const hr=hourOf(S.time); $('#hSky').textContent=hr<5||hr>=20?'🌙':hr<7?'🌅':hr<17?'☀️':'🌇'; const sc=$('#sideCount'); if(sc) sc.textContent=S.cats.length+' / '+capacity(); $('#btnSound').textContent=S.sound?'🔊':'🔇';
  const bn=$('#banner');
  if(S.tnr){ bn.classList.remove('hide'); bn.textContent='📢 社区 TNR 行动进行中！点击参加（剩 '+Math.max(0,Math.ceil((S.tnr.expire-S.time)/60))+' 小时）'; bn.onclick=()=>startTNR(); }
  else if(!S.cats.length){ bn.classList.remove('hide'); bn.textContent='👉 先去「🏠领养」带一只猫回家吧（第一只免费）'; bn.onclick=()=>openPanel('adopt'); }
  else if(S.tasks.list.some(t=>t.prog>=t.n&&!t.claimed)){ bn.classList.remove('hide'); bn.textContent='🎯 有任务奖励可以领取'; bn.onclick=()=>openPanel('tasks'); }
  else bn.classList.add('hide');
}
function renderRooms(){
  $('#rooms').innerHTML=ROOMS.map(r=>{ const lk=!S.unlocked.includes(r.id); const n=S.cats.filter(c=>c.room===r.id).length;
    return '<button class="rtab'+(lk?' locked':'')+(S.view===r.id?' on':'')+'" data-r="'+r.id+'">'+(lk?'🔒':(r.indoor?'':'🌳'))+r.name+(n&&!lk?'<span class="dot">'+n+'</span>':'')+'</button>'; }).join('');
  $('#rooms').querySelectorAll('.rtab').forEach(b=>b.onclick=()=>{ const id=b.dataset.r; sfx('click');
    if(!S.unlocked.includes(id)){ const r=ROOM[id]; if(confirm('解锁「'+r.name+'」需要 '+r.price+' 金币'+(r.rep?'、声望 '+r.rep+'⭐':'')+'，确定吗？')) unlockRoom(id); renderRooms(); return; }
    goRoom(id); });
  const on=$('#rooms .rtab.on'); if(on){ const nav=$('#rooms'); nav.scrollLeft=on.offsetLeft-nav.clientWidth/2+on.offsetWidth/2; }
}
function goRoom(id){ if(decoMode&&!ROOM[id].indoor){ toast('户外不能摆家具','bad'); return; } S.view=id; closePop(); renderRooms(); if(decoMode) renderDecoBar(); }
const miniCache={};
function catThumb(c,w=40,h=26,frame='sit'){ const cvs=document.createElement('canvas'); cvs.width=w; cvs.height=h; const x=cvs.getContext('2d');
  drawCat(x,c,w/2,h-1,frame,1,Math.max(1,Math.min(w/17,h/13))); return cvs; }
function renderSide(){
  const list=$('#catList'); list.innerHTML='';
  if(!S.cats.length) list.innerHTML='<div class="hint" style="color:#8f84a8">还没有猫</div>';
  for(const c of S.cats){ const d=document.createElement('div'); d.className='cl'; d.appendChild(catThumb(c));
    const warn=(c.hunger<30?'🍽️':'')+(c.sick?'🤧':'')+(c.stress>65?'💢':'')+(c.energy<20?'😪':'')+(c.preg?'🤰':'');
    d.insertAdjacentHTML('beforeend','<div><div class="nm">'+c.name+' '+(c.sex==='m'?'♂':'♀')+' <span style="font-weight:400">'+warn+'</span></div><div class="st">'+catStatus(c)+'</div></div>');
    d.onclick=()=>{ if(c.busy||!ROOM[c.room]){ toast(c.name+(c.busy&&c.busy.type==='job'?' 正在打工':' 不在家'),'info'); return; } goRoom(c.room); setTimeout(()=>openPop(c),50); };
    list.appendChild(d); }
  if(logDirty){ logDirty=false; $('#log').innerHTML=S.log.slice(0,60).map(l=>'<div class="'+l.type+'"><span class="t">D'+l.d+' '+l.t+'</span>'+l.text+'</div>').join(''); }
}
