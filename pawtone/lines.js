/* Situational dialogue. Only the acoustic classifier may supply species,
   call type and sound estimates. Scenes and observations never relabel them.
   Each complete utterance has a matching, locally rendered audio clip. */
'use strict';
const PawLines = (() => {
  const scenes = {
    auto: '自动匹配',
    gift: '收到礼物',
    meal: '准备开饭',
    home: '你刚回家',
    play: '一起玩耍',
    door: '门外动静',
    storm: '雷雨天气',
    brush: '正在梳毛',
    alone: '独自在家',
  };
  // These are authored first-person interpretations, never diagnostic labels.
  const shared = {
    fear: ['主人，我害怕。', '我想先躲一会儿。', '先别过来，让我缓一缓。'],
    space: ['等一下，让我自己待会儿。', '先别碰我，让我缓一缓。', '我想安静一会儿。'],
    alarm: ['嘘，你也听见了吗？', '那边好像有动静！', '等一下，我再听听。'],
    look: ['那边是什么呀？', '快看，那里有东西！', '我想再看一会儿。'],
    gift: ['Wow, nice gift!', '哇，这是送给我的吗？', '我可以现在就拆开吗？'],
    sniff: ['这是什么呀？让我先闻闻。', '这个礼物会动吗？', 'Wow, nice gift!'],
    hungry: ['开饭了吗？我等好久啦！', '主人，我的小碗呢？', '快点快点，好香呀！'],
    meal: ['好香呀，有我的份吗？', '我的饭准备好了吗？', '我在这儿等着呢。'],
    welcome: ['主人，你终于回来啦！', '我好想你呀！', '今天也等到你啦！'],
    stay: ['你回来啦，陪陪我好吗？', '让我在你身边待一会儿。', '这次多陪我一会儿吧。'],
    door: ['主人，门外是谁呀？', '听，门口有声音！', '我好像听到脚步声了。'],
    knock: ['主人，门口有动静！', '快来快来，好像有人来了！', '嘘，你也听见了吗？'],
    storm: ['主人，我害怕。', '雷声好大，你陪陪我吧。', '我想找个安静的地方。'],
    thunder: ['刚才那一声吓我一跳！', '你也听见打雷了吗？', '我想挨着你待一会儿。'],
    brush: ['轻一点，慢慢来嘛。', '这一边也帮我梳一梳吧。', '让我换个姿势好不好？'],
    rest: ['等一下，让我歇一歇。', '慢一点，等等我！', '让我先看看你怎么玩。'],
    call: ['主人，你在哪儿呀？', '听见我了吗？理理我嘛。', '你能过来陪陪我吗？'],
    answer: ['我在这儿，你听见了吗？', '有人听见我吗？', '听见了就应我一声吧。'],
  };
  const cat = {
    call: ['主人，你在哪儿呀？', '你叫我一声好不好？', '过来陪我一会儿嘛。'],
    hello: ['主人，看看我嘛。', '我在这儿呢。', '嗨，你在忙什么呀？'],
    close: ['让我蹭蹭你嘛。', '我想挨着你坐一会儿。', '我来陪你啦。'],
    play: ['再动一下，我就要扑啦！', '这次我一定抓得到！', '再陪我玩一次嘛。'],
    purr: ['我想就这样待一会儿。', '慢一点，别着急嘛。', '在这里陪陪我吧。'],
    wait: ['是要开饭了吗？', '我乖乖等着呢。', '是不是有好吃的呀？'],
    interact: ['轻一点，我怕痒。', '等一下，让我转个身。', '轻一点，慢慢来嘛。'],
  };
  const dog = {
    hello: ['主人，你看我一眼嘛。', '我在这儿呢！', '我好像听见什么了。'],
    close: ['我想跟你一起玩！', '主人，陪我玩一会儿吧！', '我来找你啦！'],
    play: ['再来一次，再来一次！', '快追我呀！', '我准备好啦，开始吧！'],
    high: ['主人，快来看看！', '快看快看，你看到了吗？', '我有点坐不住啦！'],
    low: ['我想在这儿待一会儿。', '慢一点，让我想想。', '陪我坐一会儿吧。'],
    middle: ['咦，刚才怎么啦？', '等一下，我听听看。', '好像有什么动静。'],
    howl: ['有人在叫我吗？', '我听见啦，你听见我了吗？', '我也想跟着唱一声！'],
    whine: ['主人，你陪陪我好吗？', '我有点不安，你在吗？', '听我说一声，好不好？'],
  };

  function choose(r, scene, cue) {
    // Retreat / distance signals override an upbeat scene, including a gift.
    if (cue === 'away') return 'fear';
    if (r.kind === 'hiss' || r.kind === 'growl') return 'space';
    if (scene === 'storm') return cue === 'near' || cue === 'alert' ? 'thunder' : 'storm';
    const quick = r.usable && r.label === 'high';
    const calm = r.usable && r.label === 'low';
    const waiting = r.usable && r.label === 'wait';
    const many = r.bursts.length >= 3;
    if (scene === 'door') return quick || many || cue === 'alert' ? 'knock' : 'door';
    if (cue === 'alert') {
      if (scene === 'gift') return 'sniff';
      return quick || many || r.kind === 'howl' ? 'alarm' : 'look';
    }
    if (scene === 'gift') return 'gift';
    if (scene === 'meal') return waiting || quick || many ? 'hungry' : 'meal';
    if (scene === 'home') return calm || ['whine', 'purr'].includes(r.kind) ? 'stay' : 'welcome';
    if (scene === 'play') return calm || ['whine', 'purr'].includes(r.kind) ? 'rest' : 'play';
    if (scene === 'brush') return 'brush';
    if (scene === 'alone') return many || r.kind === 'howl' ? 'answer' : 'call';
    if (cue === 'near') return calm || r.kind === 'whine' ? 'stay' : 'close';
    if (['purr', 'howl', 'whine'].includes(r.kind)) return r.kind;
    if (r.kind === 'caterwaul') return 'answer';
    if (r.species === 'cat') {
      if (waiting) return 'wait';
      if (r.usable && r.label === 'brush') return 'interact';
      return (r.usable && r.label === 'alone') || r.bursts.length > 1 ? 'call' : 'hello';
    }
    if (quick || calm || (r.usable && r.label === 'middle')) return r.label;
    return many ? 'alarm' : 'hello';
  }

  function generate(r, scene = 'auto', cue = '', variation = 0) {
    if (!r || r.status !== 'ok' || r.weak || !['cat', 'dog'].includes(r.species)) return null;
    const key = choose(r, scene, cue);
    const bank = r.species === 'cat' ? cat : dog;
    const options = bank[key] || shared[key];
    if (!options) return null;
    const i = Number.isSafeInteger(variation) && variation > 0 ? variation % options.length : 0;
    return { key, text: options[i], index: i, species: r.species };
  }

  function catalog() {
    return Object.entries({ cat, dog }).flatMap(([species, bank]) => {
      const groups = Object.values({ ...shared, ...bank });
      return [...new Set(groups.flat())].map((text) => ({ species, text }));
    });
  }
  return { scenes, generate, catalog };
})();
if (typeof module !== 'undefined') module.exports = PawLines;
