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
  const demo=[{color:'white',pattern:'mitt',eyes:'blue',seed:1},{color:'orange',pattern:'tabby',eyes:'amber',seed:2},{color:'black',pattern:'tuxedo',eyes:'green',seed:3}];
  let t=0; (function a(){ t++; c.clearRect(0,0,160,70); R(c,'#c9876b',0,0,160,56); R(c,'#9b6b43',0,56,160,14); R(c,'#3d2b1f',0,54,160,2);
    demo.forEach((d,i)=>{ d.blink=(t+i*20)%90<4; const fr=i===1?((Math.floor(t/12)%2)?'walk1':'walk2'):i===2?'sleep':'sit'; const x=i===1?20+((t*0.6)%120):30+i*50; drawCat(c,d,x,60,fr,1,1.6); });
    if($('#intro').style.display!=='none') requestAnimationFrame(a); })();
  if(hadSave){ $('#btnStart').textContent='继续养猫（'+S.cats.length+' 只猫在等你）'; }
  $('#btnStart').onclick=()=>{ ac(); $('#intro').style.display='none'; started=true; lastT=performance.now();
    if(hadSave){ const r=offline(); if(r&&r.mins>=5){ const lines=r.logs.slice(-5); toast('你离开期间过去了 '+r.mins+' 分钟游戏时间'+(lines.length?'：'+lines.join('；'):''),'event'); } }
    else { notify('🏠 欢迎来到你的新家！先去「领养」带一只猫回家吧','event'); }
    renderRooms(); renderHUD(); logDirty=true; renderSide(); sfx('meow'); };
})();
renderRooms(); renderHUD(); updateRoomTitle();
requestAnimationFrame(frame);
