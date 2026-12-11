// ===== 面板 =====
let curPanel=null, curTab=0, panelCat=null, miniRAF=null;
const PANELS={
  cats:{title:'🐱 我的猫咪'}, jobs:{title:'💼 打工中介'}, show:{title:'🏆 猫展'}, adopt:{title:'🏠 流浪猫收容所'}, trip:{title:'🎒 出游'},
  deco:{title:'🛠️ 装修', tabs:['房间','家具商店']}, more:{title:'📖 更多', tabs:['商店','繁育中心','纪念品','TNR','帮助/存档']},
  tasks:{title:'🎯 任务与成就'}, map:{title:'🗺️ 房屋地图'}, cam:{title:'📷 夜间监控（0:00–6:00 每 15 分钟记录）'},
};
function openPanel(name,tab=0,arg){ if(name==='deco'&&tab===undefined) tab=0; curPanel=name; curTab=tab||0; if(arg) panelCat=arg; stopMini(); closePop();
  $('#modal').classList.remove('hide'); renderPanel(); sfx('click'); }
function closeModal(){ stopMini(); curPanel=null; $('#modal').classList.add('hide'); }
function stopMini(){ if(miniRAF){ cancelAnimationFrame(miniRAF); miniRAF=null; } }
$('#mClose').onclick=closeModal; $('#modal').addEventListener('click',e=>{ if(e.target.id==='modal') closeModal(); });
function renderPanel(){
  const p=PANELS[curPanel]; if(!p) return; $('#mTitle').textContent=p.title;
  $('#mTabs').innerHTML=(p.tabs||[]).map((t,i)=>'<button class="'+(i===curTab?'on':'')+'" data-i="'+i+'">'+t+'</button>').join('');
  $('#mTabs').querySelectorAll('button').forEach(b=>b.onclick=()=>{ curTab=+b.dataset.i; stopMini(); renderPanel(); });
  const body=$('#mBody'); body.innerHTML=''; body.scrollTop=0;
  ({cats:pCats,jobs:pJobs,show:pShow,adopt:pAdopt,trip:pTrip,deco:pDeco,more:pMore,tasks:pTasks,map:pMap,cam:pCam})[curPanel](body);
}
function h(html){ const t=document.createElement('template'); t.innerHTML=html.trim(); return t.content; }
function bind(root,sel,fn){ root.querySelectorAll(sel).forEach(el=>el.onclick=()=>{ fn(el); }); }
function refresh(){ if(curPanel) renderPanel(); }

function chips(body,filter,label){
  const cats=S.cats.filter(filter); if(!cats.find(c=>c.id===panelCat)) panelCat=cats[0]?.id||null;
  const wrap=document.createElement('div'); wrap.innerHTML='<div class="hint">'+label+'</div>'; const row=document.createElement('div'); row.className='row';
  if(!cats.length) row.innerHTML='<span class="hint">没有可选的猫</span>';
  for(const c of cats){ const b=document.createElement('button'); b.className='pbtn'+(c.id===panelCat?' pri':''); b.style.display='flex'; b.style.alignItems='center'; b.style.gap='4px';
    const t=catThumb(c,30,20); t.style.width='30px'; t.style.imageRendering='pixelated'; b.appendChild(t); b.append(c.name); b.onclick=()=>{ panelCat=c.id; refresh(); }; row.appendChild(b); }
  wrap.appendChild(row); body.appendChild(wrap); return S.cats.find(c=>c.id===panelCat);
}
const avail=c=>!c.busy&&c.age>=60;

function pCats(body){
  if(!S.cats.length){ body.append(h('<p class="hint">还没有猫。去「领养」带一只回家吧。</p>')); return; }
  const g=document.createElement('div'); g.className='grid';
  for(const c of S.cats){
    const card=h('<div class="card'+(panelCat===c.id?'" style="border-color:rgba(245,184,96,.7);box-shadow:0 0 0 3px rgba(245,184,96,.12)':'')+'"><h4>'+c.name+' '+(c.sex==='m'?'♂':'♀')+' <span class="tag">'+stage(c)+' '+Math.floor(c.age)+'天</span></h4>'+
      '<div class="d">'+catDesc(c)+' · 第'+c.gen+'代</div><div><span class="tag p">'+TRAITS[c.trait].name+'</span><span class="tag">'+TRAITS[c.trait].desc+'</span>'+(rarity(c)>=10?'<span class="tag r">稀有</span>':'')+(c.sick?'<span class="tag b">🤧'+c.sick.name+'</span>':'')+(c.preg?'<span class="tag p">🤰怀孕</span>':'')+'</div>'+
      '<div class="d">'+catStatus(c)+'</div>'+catMeters(c)+
      '<div class="row d">✨魅力 <b>'+Math.floor(c.charm)+'</b> 🤸灵巧 <b>'+Math.floor(c.agility)+'</b> 🧠聪明 <b>'+Math.floor(c.smart)+'</b> 💞亲密 <b>'+Math.floor(c.bond)+'</b></div>'+
      (c.parents?'<div class="d">父母：'+c.parents.map(id=>(S.cats.find(x=>x.id===id)||{name:'已离开'}).name).join(' × ')+'</div>':'')+
      '<div class="row"><button class="pbtn" data-a="here">🫳抱到当前房间</button><button class="pbtn" data-a="name">✏️改名</button><button class="pbtn" data-a="med">💊喂药</button><button class="pbtn" data-a="gone">送养</button></div></div>');
    const el=card.firstElementChild; el.querySelector('h4').prepend(catThumb(c,36,24));
    bind(el,'[data-a]',b=>{ const a=b.dataset.a;
      if(a==='here'){ if(!ROOM[S.view].indoor) return toast('请先切到室内房间','bad'); carryHere(c); closeModal(); }
      if(a==='name'){ const n=prompt('给 '+c.name+' 起个新名字',c.name); if(n&&n.trim()) c.name=n.trim().slice(0,8); }
      if(a==='med') medCat(c);
      if(a==='gone'){ if(c.busy) return toast('它不在家','bad'); if(confirm('确定把 '+c.name+' 送到收容所吗？它会难过的…')) rehome(c); }
      refresh(); });
    g.appendChild(el);
  }
  body.appendChild(g);
}

function pJobs(body){
  const c=chips(body,avail,'选择要派去打工的猫（幼猫、出门中的猫不可选）：');
  const working=S.cats.filter(x=>x.busy&&x.busy.type==='job');
  if(working.length) body.append(h('<p class="hint">💼 正在打工：'+working.map(x=>x.name+'（'+JOBS.find(j=>j.id===x.busy.job).name+'，'+clock(x.busy.until)+' 下班）').join('；')+'</p>'));
  const g=document.createElement('div'); g.className='grid';
  for(const j of JOBS){ const ok=c&&c[j.stat]>=j.need&&(!j.rep||S.rep>=j.rep);
    const est=c?Math.round(j.pay*(0.6+c[j.stat]/100*0.9)):j.pay;
    const el=h('<div class="card'+(ok?'':' dim')+'"><h4>'+j.icon+' '+j.name+'</h4><div class="d">'+j.desc+'</div><div><span class="tag">⏱ '+j.hours+' 小时</span><span class="tag">要求'+statName(j.stat)+'≥'+j.need+'</span><span class="tag">体力-'+j.energy+'</span></div><div class="d">预计收入：🪙 '+est+' 左右</div><button class="pbtn pri">派遣</button></div>').firstElementChild;
    el.querySelector('button').onclick=()=>{ if(!c) return toast('先选一只猫','bad'); startJob(c,j); refresh(); };
    g.appendChild(el); }
  body.appendChild(g);
}

const SHOW_TIERS=[ {name:'社区猫展',fee:30,rep:0,opp:[35,85],prize:[200,100,50],repW:[3,2,1]}, {name:'城市猫展',fee:100,rep:10,opp:[55,105],prize:[600,300,150],repW:[6,4,2]}, {name:'全国猫王争霸',fee:300,rep:30,opp:[75,130],prize:[2000,900,400],repW:[15,8,4]} ];
function pShow(body){
  const today=dayOf(S.time);
  const c=chips(body,x=>avail(x)&&isAdult(x)&&S.showDone[x.id]!==today,'选择参赛猫（需成年、在家，每只猫每天限一次）：');
  body.append(h('<p class="hint">评分 = 魅力 + 心情 + 健康 + 稀有度 + 现场表演。表演环节在金色区域按下，橙色区域为完美。消耗体力 10。</p>'));
  const g=document.createElement('div'); g.className='grid';
  SHOW_TIERS.forEach((t,i)=>{ const lock=S.rep<t.rep;
    const el=h('<div class="card'+(lock?' dim':'')+'"><h4>🏆 '+t.name+'</h4><div><span class="tag">报名费 🪙'+t.fee+'</span><span class="tag">需声望 '+t.rep+'⭐</span></div><div class="d">冠军奖金 🪙'+t.prize[0]+'，声望 +'+t.repW[0]+'</div><button class="pbtn pri">报名参赛</button></div>').firstElementChild;
    el.querySelector('button').onclick=()=>{ if(!c) return toast('没有可参赛的猫','bad'); if(lock) return toast('声望不足','bad'); if(S.coins<t.fee) return toast('金币不足','bad'); if(!spend(10)) return; S.coins-=t.fee; S.showDone[c.id]=today; showGame(body,c,t); };
    g.appendChild(el); });
  body.appendChild(g);
  body.append(h('<p class="hint" style="margin-top:8px">🏅 冠军次数：'+S.stats.champ+' · 参赛次数：'+S.stats.shows+'</p>'));
}
function showGame(body,c,t){
  body.innerHTML=''; const rounds=['走台亮相','定点摆姿势','与评委互动']; let r=0, perf=0; const log=[];
  const box=h('<div><h3 style="margin-bottom:6px">'+t.name+' · '+c.name+' 登场！</h3><div id="sgCat" style="text-align:center"></div><p id="sgR" style="margin:6px 0;font-weight:700"></p><div class="timing"><div class="zone"></div><div class="zone p"></div><div class="needle"></div></div><p class="hint" id="sgLog"></p><div class="row" style="justify-content:center"><button class="big" id="sgGo">按！（空格）</button></div></div>').firstElementChild;
  body.appendChild(box); const th=catThumb(c,120,72); th.style.width='180px'; th.style.imageRendering='pixelated'; box.querySelector('#sgCat').appendChild(th);
  const zone=box.querySelector('.zone'), pz=box.querySelector('.zone.p'), nd=box.querySelector('.needle');
  let pos=0, dir=1, speed=0.9, zs=0, zw=0.24;
  function setup(){ zw=0.26-r*0.05; zs=rnd(0.05,0.95-zw); zone.style.left=zs*100+'%'; zone.style.width=zw*100+'%'; pz.style.left=(zs+zw/2-0.035)*100+'%'; pz.style.width='7%'; box.querySelector('#sgR').textContent='第 '+(r+1)+'/3 轮：'+rounds[r]; speed=0.9+r*0.45; }
  setup(); let last=performance.now();
  function loop(now){ const dt=(now-last)/1000; last=now; pos+=dir*speed*dt; if(pos>1){pos=1;dir=-1;} if(pos<0){pos=0;dir=1;} nd.style.left='calc('+pos*100+'% - 2px)'; miniRAF=requestAnimationFrame(loop); }
  miniRAF=requestAnimationFrame(loop);
  const press=()=>{ if(r>=3) return; const mid=zs+zw/2; let s=0, txt='失误';
    if(Math.abs(pos-mid)<0.035){ s=30; txt='完美！评委眼睛一亮'; sfx('good'); } else if(pos>=zs&&pos<=zs+zw){ s=16; txt='不错'; sfx('coin'); } else sfx('bad');
    perf+=s; log.push(rounds[r]+'：'+txt+' +'+s); box.querySelector('#sgLog').innerHTML=log.join('<br>'); r++; if(r<3) setup(); else setTimeout(finish,500); };
  box.querySelector('#sgGo').onclick=press; window._showPress=press;
  function finish(){ stopMini(); window._showPress=null;
    const score=Math.round(c.charm*0.6+c.mood*0.2+c.health*0.1+rarity(c)+perf+(TRAITS[c.trait]&&c.trait==='proud'?8:0));
    const opps=Array.from({length:5},()=>({n:pick(NAMES)+'（选手）',s:Math.round(rnd(t.opp[0],t.opp[1]))}));
    const all=[...opps,{n:c.name+'（你）',s:score,me:true}].sort((a,b)=>b.s-a.s); const rank=all.findIndex(x=>x.me)+1;
    S.stats.shows++; taskProg('show'); c.charm=clamp(c.charm+1); c.stress=clamp(c.stress+4);
    let reward=''; if(rank<=3){ const p=t.prize[rank-1]; S.coins+=p; S.rep+=t.repW[rank-1]; reward='获得 🪙'+p+' 和 ⭐'+t.repW[rank-1]; if(rank===1){ S.stats.champ++; sfx('event'); c.mood=clamp(c.mood+15);} } else { c.mood=clamp(c.mood-3); }
    notify('🏆 '+c.name+' 在'+t.name+'获得第 '+rank+' 名！'+reward,rank<=3?'good':'info',true); checkAch();
    body.innerHTML='<h3>'+(rank===1?'🥇 冠军！':rank===2?'🥈 亚军':rank===3?'🥉 季军':'第 '+rank+' 名，下次加油')+'</h3><p class="hint">'+reward+'</p><table class="cam"><tr><th>名次</th><th>选手</th><th>得分</th></tr>'+all.map((x,i)=>'<tr class="'+(x.me?'me':'')+'"><td>'+(i+1)+'</td><td>'+x.n+'</td><td>'+x.s+'</td></tr>').join('')+'</table><p class="hint">表演分 '+perf+' · '+log.join(' / ')+'</p><button class="pbtn pri" id="sgBack">返回</button>';
    $('#sgBack').onclick=refresh; }
}

function pAdopt(body){
  if(S.shelterDay!==dayOf(S.time)) refreshShelter();
  body.append(h('<p class="hint">收容所每天更新。猫口上限 = 室内房间数（车库猫房额外 +2）。当前 '+S.cats.length+'/'+capacity()+'。</p>'));
  const g=document.createElement('div'); g.className='grid';
  S.shelter.forEach((c,i)=>{ const el=h('<div class="card"><h4>'+c.name+' '+(c.sex==='m'?'♂':'♀')+'<span class="tag">'+stage(c)+' '+Math.floor(c.age)+'天</span></h4><div class="d">'+catDesc(c)+'</div><div><span class="tag p">'+TRAITS[c.trait].name+'</span>'+(rarity(c)>=10?'<span class="tag r">稀有</span>':'')+'</div><div class="d">✨'+c.charm+' 🤸'+c.agility+' 🧠'+c.smart+'</div><button class="pbtn pri">'+(c.fee?'领养 🪙'+c.fee:'免费领养')+'</button></div>').firstElementChild;
    const th=catThumb(c,90,56,'sit'); el.insertBefore(th,el.children[1]);
    el.querySelector('button').onclick=()=>{ adopt(i); refresh(); renderRooms(); }; g.appendChild(el); });
  if(!S.shelter.length) body.append(h('<p class="hint">今天的猫都被领走啦，明天再来。</p>'));
  body.appendChild(g);
}

function pTrip(body){
  const c=chips(body,avail,'选择出游的猫：');
  const out=S.cats.filter(x=>x.busy&&x.busy.type==='trip');
  for(const x of out){ body.append(h('<div class="card" style="margin:6px 0"><b>🎒 '+x.name+' 正在'+TRIPS.find(t=>t.id===x.busy.trip).name+'（'+clock(x.busy.until)+' 回来）</b><div class="d">'+(x.busy.events.length?x.busy.events.join('<br>'):'刚出门，还没有消息…')+'</div></div>')); }
  const g=document.createElement('div'); g.className='grid';
  for(const t of TRIPS){ const lock=t.room?!S.unlocked.includes(t.room):!S.unlocked.includes('garden');
    const el=h('<div class="card'+(lock?' dim':'')+'"><h4>'+t.icon+' '+t.name+'</h4><div class="d">'+t.desc+'</div><div><span class="tag">⏱ '+t.hours+' 小时</span><span class="tag">'+(t.cost?'🪙'+t.cost:'免费')+'</span><span class="tag b">风险 '+Math.round(t.risk*100)+'%</span></div>'+(lock?'<div class="d">🔒 '+(t.room?'需解锁'+t.name:'需解锁前花园')+'</div>':'')+'<button class="pbtn pri">出发</button></div>').firstElementChild;
    el.querySelector('button').onclick=()=>{ if(!c) return toast('先选一只猫','bad'); startTrip(c,t); refresh(); }; g.appendChild(el); }
  body.appendChild(g);
  if(S.lastTrip){ const l=S.lastTrip; body.append(h('<div class="card" style="margin-top:8px"><b>📔 最近的旅行日记：'+l.name+' · '+l.trip+'</b><div class="d">'+l.events.join('<br>')+'</div><div>带回：「'+l.s.n+'」</div></div>')); }
}

function pDeco(body){
  if(curTab===0){
    body.append(h('<div class="row" style="margin-bottom:8px"><button class="pbtn pri" id="goDeco">🛠️ 进入装修模式（摆放/收起家具）</button><span class="hint">室内房间解锁后猫口上限 +1；户外房间解锁后猫可以出门</span></div>'));
    $('#goDeco').onclick=enterDeco;
    const g=document.createElement('div'); g.className='grid';
    for(const r of ROOMS){ const has=S.unlocked.includes(r.id);
      const el=h('<div class="card'+(has?'':' dim')+'"><h4>'+(r.indoor?'🏠':'🌳')+' '+r.name+'</h4><div class="d">'+(has?'已解锁 · 家具 '+furnIn(r.id).length+' 件':'🪙'+r.price+(r.rep?' · 需 ⭐'+r.rep:''))+'</div><button class="pbtn '+(has?'':'pri')+'">'+(has?'前往':'解锁')+'</button></div>').firstElementChild;
      el.querySelector('button').onclick=()=>{ if(has){ goRoom(r.id); closeModal(); } else { unlockRoom(r.id); renderRooms(); refresh(); } }; g.appendChild(el); }
    body.appendChild(g);
  } else {
    body.append(h('<p class="hint">买来的家具进入仓库，在装修模式中点击房间放置。猫会跳上有平台的家具。</p>'));
    const g=document.createElement('div'); g.className='grid';
    for(const [id,f] of Object.entries(FURN)){ const el=h('<div class="card"><h4>'+f.emoji+' '+f.name+'</h4><div class="d">'+f.desc+'</div><div><span class="tag">🪙'+f.price+'</span>'+(f.perch.length?'<span class="tag g">可跳上</span>':'')+'<span class="tag">仓库 '+(S.inv.furn[id]||0)+'</span></div><div class="row"><button class="pbtn pri">购买</button><button class="pbtn" data-p>去摆放</button></div></div>').firstElementChild;
      el.querySelector('.pri').onclick=()=>{ buyFurn(id); refresh(); }; el.querySelector('[data-p]').onclick=()=>{ if(!(S.inv.furn[id]>0)) return toast('仓库里没有','bad'); decoSel=id; enterDeco(); }; g.appendChild(el); }
    body.appendChild(g);
  }
}
