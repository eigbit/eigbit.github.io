// ===== 主循环 =====
const hadSave=load();
if(S.shelterDay!==dayOf(S.time)||!S.shelter.length) refreshShelter();
genTasks();
let started=false, lastT=performance.now(), uiT=0, saveT=0, popT=0;
const SPEEDS=[1,2,4,10,0];

function frame(now){
  const dtR=Math.min(0.25,(now-lastT)/1000); lastT=now;
  if(started && S.speed>0){ let g=dtR*S.speed; while(g>0){ const d=Math.min(0.5,g); updateWorld(d); g-=d; } }
  render();
  uiT+=dtR; popT+=dtR; saveT+=dtR;
  if(uiT>0.25){ uiT=0; renderHUD(); }
  if(popT>0.5){ popT=0; renderSide(); if(popCat) renderPop(); if(Object.keys(lastRoomCount).length===0||roomCountChanged()) renderRooms(); if(curPanel==='trip'||curPanel==='map') {} }
  if(saveT>10&&started){ saveT=0; save(); }
  requestAnimationFrame(frame);
}
let lastRoomCount={};
function roomCountChanged(){ const m={}; for(const c of S.cats) m[c.room]=(m[c.room]||0)+1; const k=JSON.stringify(m); const ch=k!==lastRoomCount.k; lastRoomCount.k=k; return ch; }

$('#hSpeed').onclick=()=>{ S.speed=SPEEDS[(SPEEDS.indexOf(S.speed)+1)%SPEEDS.length]; sfx('click'); renderHUD(); };
document.querySelectorAll('#menu [data-panel]').forEach(b=>b.onclick=()=>{ exitDeco(); openPanel(b.dataset.panel); });
document.querySelectorAll('#tools [data-tool]').forEach(b=>b.onclick=()=>{ const t=b.dataset.tool; ac();
  if(t==='sound'){ S.sound=!S.sound; renderHUD(); sfx('click'); return; }
  if(t==='home'){ goRoom('living'); return; }
  openPanel(t); });
document.addEventListener('keydown',e=>{
  if(e.target.tagName==='INPUT'||e.target.tagName==='SELECT') return;
  if(e.code==='Space'){ e.preventDefault(); if(window._showPress){ window._showPress(); return; } $('#hSpeed').click(); return; }
  if(e.key==='Escape'){ if(curPanel) closeModal(); else if(decoMode) exitDeco(); else closePop(); return; }
  const keys=['cats','jobs','show','adopt','trip','deco','more']; const i=+e.key-1; if(i>=0&&i<7&&started){ exitDeco(); openPanel(keys[i]); }
});
window.addEventListener('beforeunload',()=>{ if(started&&!window._noSave) save(); });
document.addEventListener('visibilitychange',()=>{ if(document.hidden&&started&&!window._noSave) save(); });
window.addEventListener('resize',()=>{ if(popCat) renderPop(); });

// 开场画面
(function intro(){
  const c=$('#introCv').getContext('2d'); c.imageSmoothingEnabled=false;
  const room={...ROOM.living}; const furn=[{id:'window',x:300,u:'a'},{id:'sofa',x:40,u:'b'},{id:'tree',x:250,u:'c'},{id:'lamp',x:16,u:'d'},{id:'plant',x:350,u:'e'},{id:'rug',x:120,u:'f'},{id:'bowl',x:200,u:'g'}];
  const demo=[{color:'white',pattern:'mitt',eyes:'blue',seed:1},{color:'orange',pattern:'tabby',eyes:'amber',seed:2},{color:'black',pattern:'tuxedo',eyes:'green',seed:3}];
  const T=17.3*60; let t=0;
  (function a(){ t++; c.save(); c.translate(0,-42);
    drawIndoor(c,room,T+t*0.02);
    for(const f of furn){ if(f.id!=='rug'&&f.id!=='window'){ c.fillStyle='rgba(20,10,5,.22)'; c.beginPath(); c.ellipse(f.x+FURN[f.id].w/2,FLOOR+1,FURN[f.id].w/2+2,3,0,0,7); c.fill(); } drawFurn(c,f,t*0.05,{food:true}); }
    const wx=140+Math.sin(t/160)*90, fr=(Math.floor(t/9)%2)?'walk1':'walk2', face=Math.cos(t/160)>=0?1:-1;
    const pos=[[90,FLOOR-34+3,'sleep',1],[wx,FLOOR+3,fr,face],[263,FLOOR-94+1,'sit',-1]];
    demo.forEach((d,i)=>{ d.blink=(t+i*37)%140<5; const [x,y,f,fc]=pos[i]; c.fillStyle='rgba(20,10,5,.25)'; c.beginPath(); c.ellipse(x,y,f==='sit'?11:14,2,0,0,7); c.fill(); drawCat(c,d,x,y,f,fc,2); if(f==='sleep'&&t%120<80){ c.font='10px sans-serif'; c.fillText('💤',x+10,y-22-(t%120)/12); } });
    drawNight(c,T+t*0.02,[23]);
    c.restore();
    const vg=c.createRadialGradient(192,84,60,192,84,240); vg.addColorStop(0,'rgba(0,0,0,0)'); vg.addColorStop(1,'rgba(10,5,15,.45)'); c.fillStyle=vg; c.fillRect(0,0,384,168);
    if($('#intro').style.display!=='none') requestAnimationFrame(a); })();
  if(hadSave){ $('#btnStart').textContent='继续养猫（'+S.cats.length+' 只猫在等你）'; }
  $('#btnStart').onclick=()=>{ ac(); $('#intro').style.display='none'; started=true; lastT=performance.now();
    if(hadSave){ const r=offline(); if(r&&r.mins>=5){ const lines=r.logs.slice(-5); toast('你离开期间过去了 '+r.mins+' 分钟游戏时间'+(lines.length?'：'+lines.join('；'):''),'event'); } }
    else { notify('🏠 欢迎来到你的新家！先去「领养」带一只猫回家吧','event'); }
    renderRooms(); renderHUD(); logDirty=true; renderSide(); sfx('meow'); };
})();
renderRooms(); renderHUD(); updateRoomTitle();
requestAnimationFrame(frame);