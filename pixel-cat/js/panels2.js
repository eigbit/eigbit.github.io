// ===== 面板（续）=====
let breedA=null, breedB=null;
function pMore(body){
  if(curTab===0){
    body.append(h('<p class="hint">库存：🍚猫粮 '+S.inv.food+' 份 · 🥫罐头 '+S.inv.can+' · 🪣猫砂 '+S.inv.litter+' · 💊感冒药 '+S.inv.med+' · 🌿猫薄荷 '+S.inv.toyb+'</p>'));
    const g=document.createElement('div'); g.className='grid';
    for(const it of SHOP_ITEMS){ const el=h('<div class="card"><h4>'+it.icon+' '+it.name+'</h4><div class="d">'+it.desc+'</div><span class="tag">🪙'+it.price+'</span><div class="row"><button class="pbtn pri" data-n="1">买 1</button><button class="pbtn" data-n="5">买 5</button></div></div>').firstElementChild;
      bind(el,'[data-n]',b=>{ buyItem(it,+b.dataset.n); refresh(); }); g.appendChild(el); }
    body.appendChild(g);
  } else if(curTab===1){
    body.append(h('<p class="hint">繁育规则：一公一母、都已成年、健康 ≥ 70、无血缘关系（禁止近亲）、3 天冷却，费用 🪙150。怀孕一天后生产 1–3 只小猫，继承父母的毛色、花纹、眼睛与性格（8% 概率突变）。</p>'));
    const ms=S.cats.filter(c=>c.sex==='m'), fs=S.cats.filter(c=>c.sex==='f');
    const opt=(arr,sel)=>'<option value="">—选择—</option>'+arr.map(c=>'<option value="'+c.id+'" '+(c.id===sel?'selected':'')+'>'+c.name+'（'+Math.floor(c.age)+'天 · 健康'+Math.floor(c.health)+'）</option>').join('');
    const box=h('<div class="row" style="gap:12px;align-items:flex-start"><div class="card" style="flex:1;min-width:200px"><h4>♂ 公猫</h4><select id="bA">'+opt(ms,breedA)+'</select><div id="bAi"></div></div><div style="font-size:28px;align-self:center">💕</div><div class="card" style="flex:1;min-width:200px"><h4>♀ 母猫</h4><select id="bB">'+opt(fs,breedB)+'</select><div id="bBi"></div></div></div>').firstElementChild;
    body.appendChild(box);
    const a=S.cats.find(c=>c.id===breedA), b=S.cats.find(c=>c.id===breedB);
    for(const [c,id] of [[a,'#bAi'],[b,'#bBi']]) if(c){ const t=catThumb(c,90,56); box.querySelector(id).append(t); box.querySelector(id).insertAdjacentHTML('beforeend','<div class="d">'+catDesc(c)+' · '+TRAITS[c.trait].name+'</div>'); }
    box.querySelector('#bA').onchange=e=>{ breedA=e.target.value; refresh(); }; box.querySelector('#bB').onchange=e=>{ breedB=e.target.value; refresh(); };
    const msg=breedCheck(a,b);
    body.append(h('<div class="card" style="margin-top:8px"><b>配对检查</b><div class="d">'+(msg.length?msg.map(m=>'❌ '+m).join('<br>'):'✅ 健康度与血缘检查通过，可以配对')+'</div><button class="pbtn pri" id="bGo" '+(msg.length?'disabled':'')+'>开始配对 🪙150</button></div>'));
    $('#bGo').onclick=()=>{ breed(a,b); refresh(); };
    const preg=S.cats.filter(c=>c.preg); if(preg.length) body.append(h('<p class="hint">🤰 '+preg.map(c=>c.name+' 预计 '+dayOf(c.preg.due)+'天 '+clock(c.preg.due)+' 生产').join('；')+'</p>'));
  } else if(curTab===2){
    const tot=S.souvenirs.reduce((a,s)=>a+s.v,0);
    body.append(h('<p class="hint">猫咪出游带回的纪念品，共 '+S.souvenirs.length+' 件，估值 🪙'+tot+'。可以留着收藏，也可以卖掉。</p>'));
    const g=document.createElement('div'); g.className='grid';
    S.souvenirs.forEach((s,i)=>{ const el=h('<div class="card"><h4>'+['🍂','✨','💎','🌟'][s.r]+' '+s.n+'</h4><span class="tag '+(s.r>=2?'r':'')+'">'+['普通','少见','珍贵','传说'][s.r]+'</span><button class="pbtn">卖出 🪙'+s.v+'</button></div>').firstElementChild;
      el.querySelector('button').onclick=()=>{ S.souvenirs.splice(i,1); S.coins+=s.v; sfx('coin'); refresh(); }; g.appendChild(el); });
    body.appendChild(g);
  } else if(curTab===3){
    body.append(h('<div class="card"><h4>❤️ 社区 TNR 行动</h4><div class="d">TNR = Trap 抓捕 · Neuter 绝育 · Return 放归。帮助小区流浪猫做绝育，控制数量、减少流浪猫的苦难。每帮助一只：声望 +2、补贴 🪙30。行动会随机在白天出现，也可以每天主动发起一次（消耗体力 15）。</div><div class="d">累计帮助：<b>'+S.stats.tnr+'</b> 只 · 当前声望 ⭐'+S.rep+'</div><button class="pbtn pri" id="tnrGo">'+(S.tnr?'参加进行中的行动':'发起今日行动')+'</button></div>'));
    $('#tnrGo').onclick=()=>{ if(!S.tnr){ if(S.tnrDay===dayOf(S.time)) return toast('今天已经行动过了','bad'); S.tnr={n:rint(3,6),expire:S.time+240}; S.tnrDay=dayOf(S.time);} startTNR(); };
  } else {
    body.append(h('<div class="card"><h4>📖 玩法说明</h4><div class="d" style="line-height:1.8">• 点击猫咪：撸猫、喂食、陪玩、喂药。撸太多会被挠，高冷的猫更没耐心。<br>• 食盆 + 猫粮：猫饿了会自己去吃；猫砂盆脏了要点击清理，否则猫会乱尿（点污渍清理）。<br>• 猫会自己睡觉、跳上家具、跑酷、看鱼、磨爪，太久不理它会自己找乐子——比如推倒花瓶。<br>• 解锁户外房间后，猫会自己溜出门，回来带纪念品；也可在「出游」主动安排远行。<br>• 打工赚金币，猫展赢奖金和声望，声望解锁高级工作、房间与赛事。<br>• 压力过高容易感冒，感冒会在同房间传染。猫粮、猫砂、药都在「更多→商店」。<br>• 凌晨 0–6 点监控会自动记录，白天可在 📷 回看猫半夜做了什么。<br>• 快捷键：1–7 打开菜单，空格切换速度，Esc 关闭。</div></div>'));
    body.append(h('<div class="row" style="margin-top:8px"><button class="pbtn" id="svExp">📤 导出存档</button><button class="pbtn" id="svImp">📥 导入存档</button><button class="pbtn" id="svReset" style="background:#ffd9d2">🗑 重新开始</button></div>'));
    $('#svExp').onclick=()=>{ save(); const t=btoa(unescape(encodeURIComponent(JSON.stringify(S)))); prompt('复制下面的存档码保存：',t); };
    $('#svImp').onclick=()=>{ const t=prompt('粘贴存档码：'); if(!t) return; try{ const s=JSON.parse(decodeURIComponent(escape(atob(t.trim())))); if(s.v!==1) throw 0; S=Object.assign(newState(),s); save(); location.reload(); }catch(e){ toast('存档码无效','bad'); } };
    $('#svReset').onclick=()=>{ if(confirm('确定清空进度重新开始？所有猫都会消失！')){ localStorage.removeItem(SAVE_KEY); window._noSave=true; location.reload(); } };
  }
}

function pTasks(body){
  if(S.tasks.day!==dayOf(S.time)) genTasks();
  body.append(h('<h3 style="margin-bottom:6px">📅 今日任务</h3>'));
  const g=document.createElement('div'); g.className='grid';
  for(const t of S.tasks.list){ const done=t.prog>=t.n; const el=h('<div class="card'+(t.claimed?' dim':'')+'"><h4>'+(done?'✅':'⬜')+' '+t.text+'</h4><div class="meter"><span>进度</span><span class="mb"><i style="width:'+Math.min(100,t.prog/t.n*100)+'%;background:#4caf50"></i></span><span>'+t.prog+'/'+t.n+'</span></div><button class="pbtn '+(done&&!t.claimed?'pri':'')+'" '+(done&&!t.claimed?'':'disabled')+'>'+(t.claimed?'已领取':'领取 🪙'+t.reward)+'</button></div>').firstElementChild;
    el.querySelector('button').onclick=()=>{ claimTask(t); refresh(); }; g.appendChild(el); }
  body.appendChild(g);
  body.append(h('<h3 style="margin:12px 0 6px">🏆 成就 '+Object.keys(S.ach).length+'/'+ACHIEVEMENTS.length+'</h3>'));
  const g2=document.createElement('div'); g2.className='grid';
  for(const a of ACHIEVEMENTS) g2.append(h('<div class="card'+(S.ach[a.id]?'':' dim')+'"><h4>'+(S.ach[a.id]?'🏅':'🔒')+' '+a.name+'</h4><div class="d">'+a.desc+' · 奖励 🪙'+a.reward+'</div></div>'));
  body.appendChild(g2);
}

function pMap(body){
  body.append(h('<p class="hint">点击房间前往。外出与打工中的猫不在地图上。</p>'));
  const g=document.createElement('div'); g.className='mapgrid';
  for(const r of ROOMS){ const has=S.unlocked.includes(r.id); const cs=S.cats.filter(c=>c.room===r.id);
    const el=h('<div class="mroom'+(has?'':' locked')+'"><b>'+(has?'':'🔒')+(r.indoor?'🏠':'🌳')+' '+r.name+'</b>'+(has?(cs.map(c=>'🐱'+c.name+'<span class="d">（'+actLabel(c)+'）</span>').join('<br>')||'<span class="d">空</span>'):'🪙'+r.price)+'</div>').firstElementChild;
    el.onclick=()=>{ if(has){ goRoom(r.id); closeModal(); } else { openPanel('deco',0); } }; g.appendChild(el); }
  body.appendChild(g);
  const away=S.cats.filter(c=>c.busy); if(away.length) body.append(h('<p class="hint" style="margin-top:8px">不在家：'+away.map(c=>c.name+'（'+catStatus(c)+'）').join('；')+'</p>'));
}

let camNight=null;
function pCam(body){
  const nights=Object.keys(S.cam).sort((a,b)=>b-a);
  if(!nights.length){ body.append(h('<p class="hint">还没有监控记录。等到凌晨 0:00–6:00，系统会每 15 分钟记录猫在哪里、在干什么。（可以开 10x 加速）</p>')); return; }
  if(!nights.includes(camNight)) camNight=nights[0];
  const row=h('<div class="row" style="margin-bottom:6px">'+nights.map(n=>'<button class="pbtn '+(n===camNight?'pri':'')+'" data-n="'+n+'">第 '+n+' 天凌晨</button>').join('')+'<button class="pbtn" id="camPlay">▶️ 回放</button></div>').firstElementChild;
  body.appendChild(row); bind(row,'[data-n]',b=>{ camNight=b.dataset.n; refresh(); });
  const recs=S.cam[camNight];
  const vis=h('<div class="mapgrid" id="camMap" style="margin-bottom:8px"></div>').firstElementChild; body.appendChild(vis);
  const tip=h('<p class="hint" id="camT">回放会按时间顺序展示猫咪的位置</p>').firstElementChild; body.appendChild(tip);
  const drawSnap=(sn)=>{ vis.innerHTML=S.unlocked.filter(id=>ROOM[id].indoor).map(id=>'<div class="mroom"><b>'+ROOM[id].name+'</b>'+sn.cats.filter(c=>c.room===id).map(c=>'🐱'+c.n+' <span class="d">'+c.act+'</span>').join('<br>')+'</div>').join(''); tip.textContent='⏱ '+sn.t+(sn.cats.some(c=>!ROOM[c.room]||!ROOM[c.room].indoor)?' · 有猫在外面':''); };
  drawSnap(recs[recs.length-1]);
  $('#camPlay').onclick=()=>{ stopMini(); let i=0, last=0; const step=(now)=>{ if(now-last>450){ last=now; drawSnap(recs[i]); i++; } if(i<recs.length) miniRAF=requestAnimationFrame(step); else miniRAF=null; }; miniRAF=requestAnimationFrame(step); };
  const tbl=document.createElement('table'); tbl.className='cam';
  tbl.innerHTML='<tr><th>时间</th>'+(recs[0].cats.map(c=>'<th>'+c.n+'</th>').join(''))+'</tr>'+recs.map(r=>'<tr><td>'+r.t+'</td>'+r.cats.map(c=>'<td>'+(ROOM[c.room]?ROOM[c.room].name:'外面')+' · '+c.act+'</td>').join('')+'</tr>').join('');
  body.appendChild(tbl);
}

// ===== TNR 小游戏 =====
function startTNR(){
  if(!S.tnr) return; if(S.energy<15) return toast('⚡ 体力不足 15','bad');
  openPanel('more',3); const body=$('#mBody'); body.innerHTML='';
  S.energy-=15; const n=S.tnr.n; S.tnr=null;
  body.append(h('<p class="hint">20 秒内点击抓住在小区里乱跑的流浪猫！它们会躲进草丛，看准再点。</p><canvas id="mini" width="384" height="216"></canvas><p id="tnrInfo" style="font-weight:700;margin-top:6px"></p>'));
  const c2=$('#mini'), g=c2.getContext('2d'); g.imageSmoothingEnabled=false;
  const cols=Object.keys(COLORS), pats=['solid','tabby','tuxedo','calico','mitt'];
  const strays=Array.from({length:n},(_,i)=>({color:pick(cols),pattern:pick(pats),eyes:pick(['amber','green','copper']),seed:i*13+5,x:rnd(40,340),y:rnd(110,200),vx:rnd(-70,70),vy:rnd(-25,25),caught:false,hide:0,face:1}));
  let tLeft=20, caught=0, last=performance.now(), done=false; const bushes=[[60,150],[200,190],[320,140]];
  const scene={scene:'park',id:'park'};
  function loop(now){ const dt=Math.min(0.05,(now-last)/1000); last=now; tLeft-=dt;
    drawOutdoor(g,scene,12*60);
    for(const s of strays){ if(s.caught){ R(g,'#888',s.x-12,s.y-22,24,22); for(let i=0;i<5;i++) R(g,'#555',s.x-12+i*6,s.y-22,1,22); drawCat(g,s,s.x,s.y-1,'sit',s.face,1.2,false); continue; }
      if(Math.random()<dt*0.8){ s.vx=rnd(-90,90); s.vy=rnd(-30,30); }
      s.x+=s.vx*dt; s.y+=s.vy*dt; if(s.x<20||s.x>364) s.vx*=-1; if(s.y<100||s.y>208) s.vy*=-1; s.x=clamp(s.x,20,364); s.y=clamp(s.y,100,208); s.face=s.vx>=0?1:-1;
      s.hide=bushes.some(([bx,by])=>Math.abs(s.x-bx)<22&&Math.abs(s.y-by)<12)?1:0;
      drawCat(g,s,s.x,s.y,(Math.floor(now/120)%2)?'walk1':'walk2',s.face,1.6); }
    for(const [bx,by] of bushes){ R(g,'#3f8a3a',bx-26,by-20,52,22); R(g,'#4fa044',bx-18,by-28,36,12); }
    g.fillStyle='#fff'; g.font='bold 12px sans-serif'; g.textAlign='left'; g.fillText('⏱ '+Math.max(0,tLeft).toFixed(1)+'s   抓到 '+caught+'/'+n,8,16);
    if(tLeft<=0||caught===n){ end(); return; }
    miniRAF=requestAnimationFrame(loop); }
  c2.onclick=e=>{ if(done) return; const rc=c2.getBoundingClientRect(); const x=(e.clientX-rc.left)/rc.width*W, y=(e.clientY-rc.top)/rc.height*H;
    for(const s of strays){ if(!s.caught&&!s.hide&&Math.abs(x-s.x)<18&&y>s.y-24&&y<s.y+4){ s.caught=true; caught++; sfx('coin'); return; } } sfx('click'); };
  function end(){ done=true; stopMini(); S.stats.tnr+=caught; S.rep+=caught*2; S.coins+=caught*30;
    $('#tnrInfo').textContent=caught?('🎉 成功帮助 '+caught+' 只流浪猫完成绝育并放归！声望 +'+caught*2+'，补贴 🪙'+caught*30):'这次一只都没抓到，流浪猫太机灵了…';
    notify('❤️ TNR 行动结束：帮助了 '+caught+' 只流浪猫',caught?'good':'info',true); checkAch(); }
  miniRAF=requestAnimationFrame(loop);
}
