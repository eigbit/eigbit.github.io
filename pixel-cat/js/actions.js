// ===== 世界推进与玩家行为 =====
function updateWorld(dt){
  const prev=S.time; S.time+=dt;
  S.energy=clamp(S.energy+dt*0.12);
  for(const c of S.cats) updateCat(c,dt);
  const ph=Math.floor(prev/60), nh=Math.floor(S.time/60);
  if(nh!==ph) hourly();
  if(dayOf(prev)!==dayOf(S.time)) daily();
  // 夜间监控 0-6 点每 15 分钟
  const pq=Math.floor(prev/15), nq=Math.floor(S.time/15);
  if(pq!==nq && hourOf(S.time)<6) camRecord();
}
function hourly(){
  // 传染
  for(const c of S.cats) if(c.sick && !c.busy) for(const o of S.cats) if(o!==c && !o.sick && !o.busy && o.room===c.room && Math.random()<0.12){ getSick(o); notify('😷 '+o.name+' 被 '+c.name+' 传染了感冒','bad'); }
  // 怀孕
  for(const c of S.cats) if(c.preg && S.time>=c.preg.due) giveBirth(c);
  // 随机小事件
  if(S.cats.length && Math.random()<0.08){ const c=pick(S.cats.filter(x=>!x.busy)||[]); if(c){ const e=pick([
    [c.name+' 叼来一只蟑螂放在你枕边，这是礼物',{bond:3}],[c.name+' 盯着空气看了很久……',{smart:1}],[c.name+' 在纸箱里睡着了',{stress:-5}],
    [c.name+' 半夜跑酷，从柜子顶跳下来',{agility:1}],[c.name+' 对着窗外的鸟发出咔咔声',{mood:3}],[c.name+' 把你的耳机线咬断了',{mood:4}] ]);
    notify('🐾 '+e[0],'info'); for(const k in e[1]) c[k]=clamp(c[k]+e[1][k]); } }
  // 物资提醒
  if(S.cats.length && S.inv.food<=4 && S.foodWarn!==dayOf(S.time) && !window._quiet){ S.foodWarn=dayOf(S.time); notify('🍚 猫粮只剩 '+S.inv.food+' 份了，去「更多→商店」补货','bad'); }
  if(totalDirty()>=80*findFurn('litter').length && findFurn('litter').length && S.litWarn!==nh_()){ S.litWarn=nh_(); notify('🚽 猫砂盆快满了，点击猫砂盆清理','bad'); }
  // TNR 事件
  const hr=hourOf(S.time);
  if(!S.tnr && S.tnrDay!==dayOf(S.time) && hr>=9 && hr<=18 && S.cats.length && Math.random()<0.06){ S.tnr={n:rint(3,6),expire:S.time+240}; S.tnrDay=dayOf(S.time); notify('📢 社区 TNR 行动开始！小区里发现了流浪猫，去「更多」或点击横幅参加','event'); sfx('event'); }
  if(S.tnr && S.time>S.tnr.expire){ S.tnr=null; }
  checkAch();
}
function nh_(){ return Math.floor(S.time/360); }
function daily(){
  const d=dayOf(S.time); refreshShelter(); genTasks();
  for(const k of Object.keys(S.cam)) if(+k<d-3) delete S.cam[k];
  notify('🌅 第 '+d+' 天开始了','info');
}
function camRecord(){
  const t=S.time; const night = dayOf(t); const key=night; (S.cam[key]||(S.cam[key]=[]));
  const snap={t:clock(t),cats:S.cats.map(c=>({n:c.name,id:c.id,room:c.room,act:actLabel(c)}))};
  S.cam[key].push(snap);
}
function actLabel(c){
  if(c.busy) return c.busy.type==='job'?'打工中':'在外面闲逛';
  if(c.path.length) return c.path.some(p=>p.t==='jump')?'跳来跳去':'走来走去';
  const a=c.act&&c.act.name; return ({sleep:'睡觉',eat:'吃饭',litter:'上厕所',toy:'玩玩具',claw:'磨爪子',clawsofa:'挠沙发',watch:'发呆看外面',groom:'舔毛',knock:'搞破坏',seek:'叫你',leap:'准备起跳',sit:'静静坐着',pee:'乱尿'})[a]||'静静坐着';
}

// ===== 收容所 / 领养 =====
function refreshShelter(){
  S.shelterDay=dayOf(S.time); S.shelter=[];
  for(let i=0;i<3;i++){ const c=makeCat({age:rint(70,1500)}); c.health=rint(60,90); c.mood=rint(40,70); c.fee=S.cats.length===0&&i===0?0:60+rarity(c)*5+Math.floor((c.charm+c.agility+c.smart)/3); S.shelter.push(c); }
  if(S.cats.length===0) S.shelter[0].fee=0;
}
function adopt(i){
  const c=S.shelter[i]; if(!c) return;
  if(S.cats.length>=capacity()) return notify('🏠 猫口已满（'+S.cats.length+'/'+capacity()+'），解锁更多房间吧','bad');
  if(S.coins<c.fee) return notify('金币不足','bad');
  S.coins-=c.fee; S.shelter.splice(i,1); delete c.fee; c.room=S.view in ROOM && ROOM[S.view].indoor?S.view:'living'; c.x=60; c.born=S.time; c.path=[]; c.act=null;
  S.cats.push(c); emote(c,'❤️',8); sfx('meow'); notify('🎉 欢迎 '+c.name+' 回家！','good'); checkAch();
}
function rehome(c){
  S.cats=S.cats.filter(x=>x!==c); c.fee=50; S.shelter.push(c); notify(c.name+' 被送到了收容所，希望它找到新家','info');
}

// ===== 打工 =====
function startJob(c,job){
  if(c.busy) return notify(c.name+' 正忙','bad');
  if(c.age<60) return notify('幼猫不能打工','bad');
  if(c.sick) return notify(c.name+' 生病了，先治病吧','bad');
  if(c.energy<job.energy) return notify(c.name+' 太累了，让它睡一觉','bad');
  if(c[job.stat]<job.need) return notify('需要'+statName(job.stat)+' ≥ '+job.need,'bad');
  if(job.rep && S.rep<job.rep) return notify('需要声望 '+job.rep+'⭐','bad');
  c.busy={type:'job',job:job.id,until:S.time+job.hours*60,start:S.time}; c.path=[]; c.act=null; c.room='OUT';
  notify('💼 '+c.name+' 出发去「'+job.name+'」打工了','info');
}
function statName(k){ return {charm:'魅力',agility:'灵巧',smart:'聪明'}[k]; }
function finishJob(c){
  const job=JOBS.find(j=>j.id===c.busy.job); c.busy=null; c.room='living'; c.x=24; c.path=[]; c.act=null;
  const mult=(0.6+c[job.stat]/100*0.9)*(c.mood>60?1.15:1)*(Math.random()<0.1?2:1);
  const pay=Math.round(job.pay*mult); S.coins+=pay; c.energy=clamp(c.energy-job.energy); c.stress=clamp(c.stress+5); c[job.stat]=clamp(c[job.stat]+1.5); c.hunger=clamp(c.hunger-10);
  if(job.rep) S.rep+=2;
  S.stats.jobs++; taskProg('job'); sfx('coin');
  notify('💰 '+c.name+' 下班回家，赚了 '+pay+' 金币'+(mult>1.8?'（客人特别喜欢它，双倍！）':''),'good');
}

// ===== 出游 =====
function startTrip(c,trip){
  if(c.busy) return notify(c.name+' 正忙','bad');
  if(c.age<60) return notify('幼猫还太小，不能出门','bad');
  if(trip.room && !S.unlocked.includes(trip.room)) return notify('先在装修里解锁「'+trip.name+'」','bad');
  if(!trip.room && !S.unlocked.includes('garden')) return notify('先解锁前花园，猫才有路出门','bad');
  if(S.coins<trip.cost) return notify('金币不足','bad');
  S.coins-=trip.cost;
  c.busy={type:'trip',trip:trip.id,room:trip.room||null,until:S.time+trip.hours*60,next:S.time+rnd(20,50),events:[]};
  if(trip.room){ pathTo(c,c.room,22); c.path.push({t:'door',room:trip.room}); } else { c.room='OUT'; c.path=[]; c.act=null; }
  notify('🎒 '+c.name+' 背上小包出发去'+trip.name+'了','info');
}
function tripEvent(c){
  const [txt,eff]=pick(OUT_EVENTS); c.busy.events.push(clock(S.time)+' '+txt);
  for(const k in eff){ if(k==='sickChance'){ if(Math.random()<eff[k]&&!c.sick) getSick(c); continue; } c[k]=clamp(c[k]+eff[k]); }
  if(Math.random()<0.4) notify('📍 '+c.name+'：'+txt,'info');
}
function finishTrip(c){
  const trip=TRIPS.find(t=>t.id===c.busy.trip); const evs=c.busy.events; const auto=c.busy.auto; c.busy=null;
  c.room='living'; c.x=22; c.h=0; c.path=[]; c.act=null; c.clean=clamp(c.clean-10);
  const tier=TRIPS.indexOf(trip); let roll=Math.random()+tier*0.08+c.smart/400;
  const r= roll>1.15?3: roll>0.9?2: roll>0.55?1:0;
  const pool=SOUVENIRS.filter(s=>s.r===r); const s={...pick(pool)}; S.souvenirs.push(s);
  if(Math.random()<trip.risk){ c.health=clamp(c.health-12); evs.push('回来时腿上有个小伤口'); }
  c.smart=clamp(c.smart+1); c.mood=clamp(c.mood+8); S.stats.trips++; if(!auto) taskProg('trip');
  emote(c,'🎁',10); sfx('good');
  notify('🏠 '+c.name+' 从'+trip.name+'回来了，带回了'+['','✨','💎','🌟传说'][r]+'「'+s.n+'」','good');
  S.lastTrip={name:c.name,trip:trip.name,events:evs,s};
  checkAch();
}

// ===== 繁育 =====
function related(a,b){
  if(a.parents&&a.parents.includes(b.id)) return true; if(b.parents&&b.parents.includes(a.id)) return true;
  if(a.parents&&b.parents&&a.parents.some(p=>b.parents.includes(p))) return true; return false;
}
function breedCheck(a,b){
  const m=[]; if(!a||!b) return ['请选择两只猫'];
  if(a.sex===b.sex) m.push('需要一公一母');
  if(!isAdult(a)||!isAdult(b)) m.push('都需要成年（≥120 天）');
  if(a.health<70||b.health<70) m.push('健康度都需 ≥ 70');
  if(a.sick||b.sick) m.push('生病期间不能繁育');
  if(related(a,b)) m.push('有血缘关系，禁止近亲繁育');
  const f=a.sex==='f'?a:b; if(f.preg) m.push(f.name+' 已经怀孕了');
  if(S.time-a.lastBred<MIN_PER_DAY*3||S.time-b.lastBred<MIN_PER_DAY*3) m.push('繁育冷却中（3 天）');
  if(a.busy||b.busy) m.push('有猫不在家');
  if(S.cats.length>=capacity()) m.push('猫口已满，需要空位');
  if(S.coins<150) m.push('需要 150 金币');
  return m;
}
function breed(a,b){
  const m=breedCheck(a,b); if(m.length) return notify(m[0],'bad');
  S.coins-=150; const f=a.sex==='f'?a:b, father=a.sex==='m'?a:b;
  f.preg={due:S.time+MIN_PER_DAY,father:father.id,fname:father.name}; a.lastBred=b.lastBred=S.time;
  emote(a,'💕',10); emote(b,'💕',10); sfx('good'); notify('💕 '+f.name+' 怀孕了！一天后生产','good');
}
function inherit(a,b,key,opts){ return Math.random()<0.08? pick(opts) : (Math.random()<.5?a[key]:b[key]); }
function giveBirth(m){
  const f=S.cats.find(c=>c.id===m.preg.father)||makeCat(); const fname=m.preg.fname; m.preg=null;
  const room=Math.max(0,capacity()-S.cats.length); const n=Math.min(room,rint(1,3));
  if(n===0){ notify(m.name+' 生下了小猫，但家里没空位，小猫被送到了收容所','info'); return; }
  const names=[];
  for(let i=0;i<n;i++){
    const k=makeCat({age:0,parents:[m.id,f.id],gen:Math.max(m.gen,f.gen)+1,
      color:inherit(m,f,'color',Object.keys(COLORS)),pattern:inherit(m,f,'pattern',Object.keys(PATTERNS)),eyes:inherit(m,f,'eyes',Object.keys(EYES)),trait:inherit(m,f,'trait',Object.keys(TRAITS)),
      charm:clamp(Math.round((m.charm+f.charm)/2+rnd(-8,12))),agility:clamp(Math.round((m.agility+f.agility)/2+rnd(-8,12))),smart:clamp(Math.round((m.smart+f.smart)/2+rnd(-8,12)))});
    k.name=pick(NAMES.filter(x=>!S.cats.some(c=>c.name===x)))||('小'+i); k.room=m.room; k.x=clamp(m.x+i*16-10,30,W-30); k.hunger=90; k.mood=90;
    S.cats.push(k); names.push(k.name);
  }
  S.stats.born+=n; sfx('meow'); notify('🍼 '+m.name+' 和 '+fname+' 的宝宝出生啦：'+names.join('、'),'good'); checkAch();
}

// ===== 玩家互动 =====
function spend(e){ if(S.energy<e){ notify('⚡ 你太累了，休息一下（体力会自动恢复）','bad'); return false; } S.energy-=e; return true; }
function petCat(c){
  if(c.busy) return; if(!spend(1)) return;
  c.pets=c.pets.filter(t=>S.time-t<15); c.pets.push(S.time); c.neglect=0;
  const lim=c.trait==='proud'?3:c.trait==='social'?7:5;
  if(c.act&&c.act.name==='sleep'){ c.act=null; c.mood=clamp(c.mood-4); emote(c,'😾',5); notify(c.name+' 被吵醒了，有点不爽','info',true); return; }
  if(c.pets.length>lim){ c.stress=clamp(c.stress+10); c.mood=clamp(c.mood-6); emote(c,'💢',6); sfx('hiss');
    if(Math.random()<.4){ S.energy=clamp(S.energy-5); notify('😾 撸太多了！'+c.name+' 挠了你一爪子','bad'); pathTo(c,c.room,clamp(c.x+(Math.random()<.5?-90:90),30,W-24)); c.run=true; }
    else notify(c.name+' 烦了，别再撸了','info',true); return; }
  c.mood=clamp(c.mood+6); c.stress=clamp(c.stress-6); c.bond=clamp(c.bond+1.5,0,200); c.charm=clamp(c.charm+0.2);
  emote(c,'💕',4); sfx('purr'); taskProg('pet'); setAct(c,'sit',3);
}
function feedCat(c){
  if(c.busy) return;
  if(S.inv.can>0){ S.inv.can--; c.hunger=clamp(c.hunger+40); c.mood=clamp(c.mood+(c.trait==='glutton'?18:12)); }
  else if(S.inv.food>0){ S.inv.food--; c.hunger=clamp(c.hunger+30); c.mood=clamp(c.mood+4); }
  else return notify('没有猫粮和罐头了，去商店买吧','bad');
  c.neglect=0; c.bond=clamp(c.bond+1,0,200); emote(c,'😋',5); sfx('eat'); taskProg('feed'); setAct(c,'sit',4);
}
function playCat(c){
  if(c.busy) return; if(c.energy<20){ emote(c,'😪',5); return notify(c.name+' 太困了，不想玩','info'); }
  if(!spend(3)) return;
  c.neglect=0; c.mood=clamp(c.mood+10); c.stress=clamp(c.stress-10); c.energy=clamp(c.energy-8); c.agility=clamp(c.agility+0.8); c.bond=clamp(c.bond+1,0,200);
  setAct(c,'play',4); emote(c,'🎾',4); sfx('jump'); taskProg('play');
}
function medCat(c){ if(!c.sick) return notify(c.name+' 没生病','info'); if(S.inv.med<=0) return notify('没有感冒药了，去商店买','bad'); S.inv.med--; c.sick=null; c.health=clamp(c.health+15); emote(c,'💊',5); notify(c.name+' 吃了药，感冒好了','good'); }
function nipCat(c){ if(S.inv.toyb<=0) return notify('没有猫薄荷了','bad'); S.inv.toyb--; c.stress=0; c.mood=clamp(c.mood+20); emote(c,'🌿',8); setAct(c,'play',6); notify(c.name+' 吸了猫薄荷，嗨翻了','good'); }
function bathCat(c){ if(!findFurn('tub').length) return notify('需要先在卫浴放一个浴缸','bad'); c.clean=100; c.mood=clamp(c.mood-8); c.stress=clamp(c.stress+6); emote(c,'💦',6); sfx('hiss'); notify(c.name+' 被洗得干干净净，但很生气','info'); }
function carryHere(c){ if(c.busy) return; if(!ROOM[S.view].indoor) return; c.room=S.view; c.x=W/2; c.h=0; c.path=[]; setAct(c,'sit',5); emote(c,'❓',4); }
function cleanLitter(){
  const ds=Object.keys(S.dirty).filter(k=>S.dirty[k]>0); if(!ds.length) return notify('猫砂盆很干净','info');
  if(S.inv.litter<=0) return notify('没有猫砂了，去商店买','bad');
  S.inv.litter--; for(const k of ds) S.dirty[k]=0; taskProg('clean'); sfx('good'); notify('🧹 猫砂盆清理干净了','good');
}
function cleanMess(i){ S.mess.splice(i,1); taskProg('clean'); notify('🧽 清理干净了','good'); sfx('good'); }

// ===== 商店 / 装修 =====
function buyItem(it,n=1){ if(S.coins<it.price*n) return notify('金币不足','bad'); S.coins-=it.price*n; if(it.id==='food') S.inv.food+=10*n; else S.inv[it.id]=(S.inv[it.id]||0)+n; sfx('coin'); notify('购买了 '+it.name,'good'); }
function buyFurn(id){ const f=FURN[id]; if(S.coins<f.price) return notify('金币不足','bad'); S.coins-=f.price; S.inv.furn[id]=(S.inv.furn[id]||0)+1; sfx('coin'); notify('买了'+f.name+'，在装修模式中点击房间放置','good'); }
function placeFurn(id,room,x){ if(!(S.inv.furn[id]>0)) return; S.inv.furn[id]--; furnIn(room).push({u:uid(),id,x:Math.round(clamp(x-FURN[id].w/2,40,W-FURN[id].w-2))}); sfx('good'); }
function pickupFurn(room,f){ const arr=furnIn(room); const i=arr.indexOf(f); if(i<0) return; arr.splice(i,1); S.inv.furn[f.id]=(S.inv.furn[f.id]||0)+1; delete S.broken[f.u]; delete S.dirty[f.u]; for(const c of S.cats) if(c.room===room){ c.path=[]; c.act=null; c.h=0; } }
function repairVase(u){ if(S.coins<40) return notify('金币不足','bad'); S.coins-=40; delete S.broken[u]; notify('花瓶修好了','good'); }
function unlockRoom(id){ const r=ROOM[id]; if(S.unlocked.includes(id)) return; if(r.rep&&S.rep<r.rep) return notify('需要声望 '+r.rep+'⭐','bad'); if(S.coins<r.price) return notify('金币不足','bad');
  S.coins-=r.price; S.unlocked.push(id); sfx('good'); notify('🔓 解锁了「'+r.name+'」'+(r.indoor?'，猫口上限 +1':'，猫可以出门玩了'),'good'); checkAch(); }

// ===== 任务 / 成就 =====
function genTasks(){ const d=dayOf(S.time); if(S.tasks.day===d) return; const pool=[...TASK_POOL].sort(()=>Math.random()-.5).slice(0,3);
  S.tasks={day:d,list:pool.map(t=>{ const n=rint(t.n[0],t.n[1]); return {id:t.id,text:t.text.replace('{n}',n),n,prog:0,reward:t.reward*n,claimed:false}; })}; }
function taskProg(id){ for(const t of S.tasks.list) if(t.id===id&&t.prog<t.n){ t.prog++; if(t.prog===t.n) notify('🎯 任务完成：'+t.text+'（去领奖）','good'); } }
function claimTask(t){ if(t.claimed||t.prog<t.n) return; t.claimed=true; S.coins+=t.reward; sfx('coin'); notify('领取了 '+t.reward+' 金币','good'); }
function checkAch(){ for(const a of ACHIEVEMENTS) if(!S.ach[a.id]&&a.test(S)){ S.ach[a.id]=1; S.coins+=a.reward; sfx('event'); notify('🏆 成就达成「'+a.name+'」奖励 '+a.reward+' 金币','event'); } }

// ===== 存档 =====
function save(){ S.lastReal=Date.now(); try{ localStorage.setItem(SAVE_KEY,JSON.stringify(S)); }catch(e){} }
function load(){
  try{ const s=JSON.parse(localStorage.getItem(SAVE_KEY)); if(s&&s.v===1){ S=Object.assign(newState(),s); return true; } }catch(e){}
  S=newState(); return false;
}
function offline(){
  const sec=(Date.now()-(S.lastReal||Date.now()))/1000; const mins=Math.min(sec, 6*60); // 最多补 6 小时游戏时间
  if(mins<5) return null; const before={coins:S.coins};
  const step=1; let left=mins; const quiet=window._quiet=true; const logs=[];
  window._offlineLog=logs;
  while(left>0){ const d=Math.min(step,left); updateWorld(d); left-=d; }
  window._quiet=false; return {mins:Math.round(mins),logs};
}
