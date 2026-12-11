// ===== 像素养猫 · 静态数据 =====
const W = 384, H = 216, FLOOR = 178;
const MIN_PER_DAY = 1440;
const CAT_DAY_MIN = 120; // 每 120 游戏分钟 = 猫龄 1 天

const ROOMS = [
  { id:'attic',  name:'阁楼',     icon:'🔒', price:2500, rep:20, indoor:true,  wall:'#6b4f3a', wall2:'#5c4331', floor:'#8a6a48', floor2:'#7a5c3d', slope:true },
  { id:'study',  name:'书房',     price:800,  indoor:true, wall:'#3f5a4c', wall2:'#36503f', floor:'#9a7650', floor2:'#8b6945' },
  { id:'bed',    name:'卧室',     price:500,  indoor:true, wall:'#7a6a9a', wall2:'#6d5e8c', floor:'#b08a62', floor2:'#a07c55' },
  { id:'balc',   name:'阳台',     price:600,  indoor:true, wall:'#8fb3c9', wall2:'#7ea3ba', floor:'#b9b2a6', floor2:'#aaa397', glass:true },
  { id:'garage', name:'车库猫房', price:2000, rep:10, indoor:true, wall:'#5a6270', wall2:'#4f5663', floor:'#7d7f84', floor2:'#727479' },
  { id:'sun',    name:'阳光房',   price:1500, indoor:true, wall:'#e8d9a8', wall2:'#dccb95', floor:'#c79c6b', floor2:'#b98f5f', glass:true },
  { id:'bath',   name:'卫浴',     price:700,  indoor:true, wall:'#bfe0e0', wall2:'#acd2d2', floor:'#e9eef0', floor2:'#d5dde0', tile:true },
  { id:'living', name:'客厅',     price:0,    indoor:true, wall:'#c9876b', wall2:'#bb7b60', floor:'#9b6b43', floor2:'#8c5f3a' },
  { id:'kitchen',name:'厨房',     price:300,  indoor:true, wall:'#e9d8b4', wall2:'#dccaa3', floor:'#d9d0c2', floor2:'#c9bfb0', tile:true },
  { id:'garden', name:'前花园',   price:400,  indoor:false, sky:true, scene:'garden' },
  { id:'yard',   name:'院子',     price:1200, indoor:false, sky:true, scene:'yard' },
  { id:'park',   name:'小区公园', price:3000, rep:30, indoor:false, sky:true, scene:'park' },
];
const ROOM = Object.fromEntries(ROOMS.map(r=>[r.id,r]));

// 家具：w 宽(逻辑像素)，perch 可跳上的平台 [{x偏移, h高度}]，kind 功能
const FURN = {
  bowl:    { name:'食盆',     emoji:'🥣', price:40,  w:22, kind:'bowl',   perch:[] , desc:'猫饿了会来这里吃饭（消耗猫粮）'},
  water:   { name:'饮水机',   emoji:'💧', price:80,  w:18, kind:'water',  perch:[], desc:'持续供水，提升健康'},
  litter:  { name:'猫砂盆',   emoji:'🚽', price:60,  w:30, kind:'litter', perch:[], desc:'没有它猫会乱尿，记得清理'},
  bedc:    { name:'猫窝',     emoji:'🛏️', price:90,  w:34, kind:'bed',    perch:[{x:4,h:6,w:26}], desc:'睡眠恢复更快'},
  sofa:    { name:'沙发',     emoji:'🛋️', price:260, w:80, kind:'sofa',   perch:[{x:6,h:22,w:68},{x:2,h:34,w:76}], desc:'猫最爱在上面睡觉'},
  tree:    { name:'猫爬架',   emoji:'🌲', price:320, w:40, kind:'tree',   perch:[{x:4,h:30,w:30},{x:12,h:62,w:26},{x:2,h:94,w:24}], desc:'跑酷圣地，降低压力'},
  post:    { name:'猫抓板',   emoji:'🪵', price:50,  w:16, kind:'scratch',perch:[], desc:'磨爪解压，保护沙发'},
  shelf:   { name:'书架',     emoji:'📚', price:220, w:44, kind:'shelf',  perch:[{x:2,h:110,w:40}], desc:'柜顶是跑酷的起跳点'},
  vase:    { name:'花瓶边柜', emoji:'🏺', price:120, w:30, kind:'vase',   perch:[{x:1,h:28,w:14}], desc:'好看，但可能被猫碰倒'},
  plant:   { name:'绿植',     emoji:'🪴', price:70,  w:20, kind:'deco',   perch:[], desc:'装点房间'},
  tank:    { name:'鱼缸',     emoji:'🐠', price:380, w:46, kind:'tank',   perch:[{x:2,h:62,w:42}], desc:'猫会盯着看很久，心情+'},
  tv:      { name:'电视柜',   emoji:'📺', price:300, w:56, kind:'tv',     perch:[{x:2,h:24,w:52}], desc:'柜面可以趴'},
  lamp:    { name:'落地灯',   emoji:'💡', price:90,  w:14, kind:'deco',   perch:[], desc:'夜晚暖光'},
  yarn:    { name:'毛线球',   emoji:'🧶', price:30,  w:10, kind:'toy',    perch:[], desc:'玩具，提升灵巧'},
  wand:    { name:'逗猫棒',   emoji:'🪶', price:45,  w:12, kind:'toy',    perch:[], desc:'玩具，提升灵巧与心情'},
  rug:     { name:'地毯',     emoji:'🟫', price:100, w:70, kind:'rug',    perch:[], desc:'柔软，压力-'},
  window:  { name:'猫窗台',   emoji:'🪟', price:150, w:40, kind:'window', perch:[{x:0,h:74,w:40}], desc:'看鸟看风景，心情+'},
  fridge:  { name:'冰箱',     emoji:'🧊', price:400, w:30, kind:'fridge', perch:[{x:2,h:96,w:26}], desc:'猫会蹲在冰箱顶'},
  tub:     { name:'浴缸',     emoji:'🛁', price:350, w:66, kind:'tub',    perch:[{x:4,h:24,w:58}], desc:'给猫洗澡后清洁度满'},
  bedbig:  { name:'双人床',   emoji:'🛌', price:450, w:90, kind:'sofa',   perch:[{x:4,h:26,w:82}], desc:'猫会霸占你的枕头'},
  heater:  { name:'暖气片',   emoji:'♨️', price:200, w:30, kind:'heater', perch:[{x:2,h:30,w:26}], desc:'冬天的猫最爱，健康+'},
  castle:  { name:'纸箱城堡', emoji:'📦', price:160, w:38, kind:'bed',    perch:[{x:3,h:28,w:32}], desc:'猫无法拒绝纸箱'},
};

const COLORS = {
  white:{name:'白',  base:'#f4f1ea', dark:'#d8d2c6'},
  black:{name:'黑',  base:'#2b2a30', dark:'#18171c'},
  orange:{name:'橘', base:'#e8923a', dark:'#b8651f'},
  gray:{name:'蓝灰', base:'#8a93a3', dark:'#626b7a'},
  cream:{name:'奶油',base:'#ecd3a4', dark:'#cfae78'},
  brown:{name:'棕',  base:'#8b5e3c', dark:'#5f3c22'},
  silver:{name:'银', base:'#c9ccd2', dark:'#8f949c'},
};
const PATTERNS = {
  solid:{name:'纯色'}, tabby:{name:'虎斑'}, tuxedo:{name:'奶牛/燕尾'},
  mitt:{name:'白手套'}, calico:{name:'三花'}, point:{name:'重点色'},
};
const EYES = { amber:'#e0a526', green:'#5fbf5a', blue:'#4a9be8', copper:'#d0702a', odd:'odd' };
const EYE_NAME = { amber:'琥珀', green:'绿', blue:'蓝', copper:'铜', odd:'鸳鸯眼' };
const TRAITS = {
  lazy:{name:'懒散', desc:'更爱睡觉'}, playful:{name:'贪玩', desc:'更爱跑酷玩耍'},
  curious:{name:'好奇', desc:'爱出门，也爱碰倒东西'}, timid:{name:'胆小', desc:'压力上升更快'},
  glutton:{name:'贪吃', desc:'饿得更快，吃到更开心'}, social:{name:'粘人', desc:'喜欢被撸，久不理会难过'},
  proud:{name:'高冷', desc:'撸多了会烦，猫展表现好'},
};
const NAMES = ['oo','小满','豆包','年糕','汤圆','可乐','奶茶','布丁','芝麻','花卷','麻薯','橘座','煤球','雪球','咪咪','团子','大福','栗子','小鱼干','招财','元宝','皮蛋','阿呆','糯米','面面','十一','咕噜','奥利奥','拿铁','饭团'];

// 打工
const JOBS = [
  { id:'shop',  name:'便利店招财猫', icon:'🏪', hours:3, pay:60,  stat:'charm',  need:0,  energy:15, desc:'坐在门口招揽客人' },
  { id:'cafe',  name:'猫咖店员',     icon:'☕', hours:4, pay:90,  stat:'charm',  need:30, energy:20, desc:'陪客人玩，赚小费' },
  { id:'mouse', name:'粮仓捕鼠队',   icon:'🐭', hours:5, pay:130, stat:'agility',need:40, energy:30, desc:'灵巧越高抓得越多' },
  { id:'model', name:'杂志封面模特', icon:'📸', hours:4, pay:180, stat:'charm',  need:60, energy:20, desc:'需要高颜值与好心情' },
  { id:'lib',   name:'图书馆镇馆猫', icon:'📚', hours:6, pay:150, stat:'smart',  need:45, energy:15, desc:'安静地当吉祥物' },
  { id:'ad',    name:'猫粮广告代言', icon:'🎬', hours:8, pay:420, stat:'charm',  need:75, energy:35, rep:15, desc:'需要声望 15⭐' },
];
// 出游目的地
const TRIPS = [
  { id:'garden', name:'前花园',   icon:'🌷', hours:2, cost:0,  room:'garden', risk:0.05, desc:'抓虫子、晒太阳' },
  { id:'yard',   name:'院子',     icon:'🌿', hours:3, cost:0,  room:'yard',   risk:0.08, desc:'草丛探险' },
  { id:'park',   name:'小区公园', icon:'🌳', hours:4, cost:0,  room:'park',   risk:0.12, desc:'和别的猫社交' },
  { id:'street', name:'商业街',   icon:'🏮', hours:6, cost:30, risk:0.15, desc:'被路人投喂，带回稀奇纪念品' },
  { id:'river',  name:'河边',     icon:'🎣', hours:8, cost:50, risk:0.18, desc:'看人钓鱼，偷鱼' },
  { id:'hill',   name:'后山',     icon:'⛰️', hours:12,cost:80, risk:0.25, desc:'真正的冒险，传说有宝藏' },
];
const SOUVENIRS = [
  {n:'一片银杏叶',v:5,r:0},{n:'亮晶晶的瓶盖',v:12,r:0},{n:'一根羽毛',v:8,r:0},{n:'半块饼干',v:3,r:0},{n:'蝉蜕',v:10,r:0},
  {n:'小石子',v:2,r:0},{n:'蝴蝶结',v:25,r:1},{n:'一枚硬币',v:30,r:1},{n:'小鱼干',v:20,r:1},{n:'玻璃弹珠',v:35,r:1},
  {n:'迷你铃铛',v:60,r:2},{n:'旧怀表',v:120,r:2},{n:'四叶草',v:90,r:2},{n:'金色鱼骨',v:300,r:3},{n:'神秘地图碎片',v:500,r:3},
];
const OUT_EVENTS = [
  ['被路人夸可爱，得意地甩尾巴',{mood:6,charm:1}],['追了半天蝴蝶，没追到',{mood:4,agility:1,energy:-5}],
  ['躺在石板上晒太阳',{mood:5,stress:-6}],['抓到一只蚱蜢！',{mood:8,agility:1}],
  ['和流浪猫大黄互相闻了闻鼻子',{mood:5,smart:1}],['被一只狗追，爬上了树',{stress:12,agility:2}],
  ['和别的猫打了一架',{health:-10,stress:10,mood:-6}],['被小朋友投喂了火腿肠',{hunger:20,mood:6}],
  ['在草丛里打滚，沾了一身草籽',{clean:-15,mood:5}],['盯着麻雀看了二十分钟',{smart:1,mood:3}],
  ['淋了点小雨，打了个喷嚏',{health:-4,sickChance:0.25}],['跟着保安巡逻了一圈',{smart:2}],
  ['在快递柜上睡了一觉',{energy:15,stress:-4}],['偷偷钻进别人家阳台又溜出来',{smart:1,stress:4}],
];
const SHOP_ITEMS = [
  { id:'food',  name:'猫粮（10 份）', icon:'🍚', price:60,  desc:'食盆自动取用' },
  { id:'can',   name:'罐头',          icon:'🥫', price:18,  desc:'手动喂食：饱腹+心情大涨' },
  { id:'litter',name:'猫砂',          icon:'🪣', price:30,  desc:'清理猫砂盆需要 1 份' },
  { id:'med',   name:'感冒药',        icon:'💊', price:70,  desc:'治疗猫感冒' },
  { id:'toyb',  name:'猫薄荷',        icon:'🌿', price:40,  desc:'压力清零，心情+20' },
];
const TASK_POOL = [
  { id:'pet', text:'撸猫 {n} 次', n:[3,6], reward:40 },
  { id:'feed', text:'手动喂食 {n} 次', n:[1,3], reward:40 },
  { id:'play', text:'陪猫玩 {n} 次', n:[2,4], reward:50 },
  { id:'job', text:'完成 {n} 次打工', n:[1,2], reward:80 },
  { id:'trip', text:'出游 {n} 次', n:[1,2], reward:60 },
  { id:'clean', text:'清理猫砂 {n} 次', n:[1,2], reward:30 },
  { id:'show', text:'参加 {n} 次猫展', n:[1,1], reward:80 },
];
const ACHIEVEMENTS = [
  { id:'first', name:'铲屎官上岗', desc:'领养第一只猫', test:s=>s.cats.length>=1, reward:100 },
  { id:'three', name:'三猫之家', desc:'同时拥有 3 只猫', test:s=>s.cats.length>=3, reward:300 },
  { id:'five', name:'猫口兴旺', desc:'同时拥有 5 只猫', test:s=>s.cats.length>=5, reward:600 },
  { id:'kitten', name:'喜当爹妈', desc:'繁育出第一窝小猫', test:s=>s.stats.born>=1, reward:300 },
  { id:'rooms', name:'大宅子', desc:'解锁 6 个房间', test:s=>s.unlocked.length>=6, reward:400 },
  { id:'allrooms', name:'整栋都是猫的', desc:'解锁全部房间', test:s=>s.unlocked.length>=ROOMS.length, reward:2000 },
  { id:'champ', name:'冠军猫', desc:'猫展获得冠军', test:s=>s.stats.champ>=1, reward:300 },
  { id:'tnr', name:'社区守护者', desc:'TNR 累计帮助 10 只流浪猫', test:s=>s.stats.tnr>=10, reward:300 },
  { id:'rich', name:'猫猫财阀', desc:'持有 5000 金币', test:s=>s.coins>=5000, reward:500 },
  { id:'trip10', name:'旅行家', desc:'累计出游 10 次', test:s=>s.stats.trips>=10, reward:300 },
  { id:'rare', name:'传说纪念品', desc:'获得一件传说纪念品', test:s=>s.souvenirs.some(x=>x.r===3), reward:300 },
];

const rnd=(a,b)=>a+Math.random()*(b-a);
const rint=(a,b)=>Math.floor(rnd(a,b+1));
const pick=a=>a[Math.floor(Math.random()*a.length)];
const clamp=(v,a=0,b=100)=>Math.max(a,Math.min(b,v));
const uid=()=>Math.random().toString(36).slice(2,9);
