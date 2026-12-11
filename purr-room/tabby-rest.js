// Times use visible, unpaused game seconds. The first quiet spell includes a nap.
export class RestCycle {
  constructor(random=Math.random) {
    this.random=random;
    this.reset();
  }
  between(low,high){return low+(high-low)*this.random();}
  enter(phase,seconds) {
    this.phase=phase;
    this.elapsed=0;
    this.duration=seconds;
  }
  reset() {
    this.down=0;
    this.sleep=0;
    this.nap=true;
    this.enter('standing',this.between(8,12));
  }
  wake() {
    this.wakeDepth=this.sleep;
    this.nap=false;
    this.enter('waking',1.35);
  }
  touch() {
    if(this.phase==='sleeping'||this.phase==='drowsy')this.wake();
    if(this.phase==='standing'||this.phase==='lying')
      this.elapsed=Math.min(this.elapsed,this.duration-2);
  }
  update(dt,busy) {
    this.elapsed+=dt;
    const u=Math.min(1,this.elapsed/this.duration);
    const eased=u*u*(3-2*u);
    switch(this.phase){
      case 'standing':
        if(u===1&&!busy)this.enter('lowering',2.8);
        break;
      case 'lowering':
        this.down=eased;
        if(u===1)this.enter('lying',this.between(5,8));
        break;
      case 'lying':
        if(u===1&&!busy){
          if(this.nap)this.enter('drowsy',3.1);
          else this.enter('rising',2.45);
        }
        break;
      case 'drowsy':
        this.sleep=eased;
        if(u===1)this.enter('sleeping',this.between(9,15));
        break;
      case 'sleeping':
        if(u===1)this.wake();
        break;
      case 'waking':
        this.sleep=this.wakeDepth*(1-eased);
        if(u===1)this.enter('lying',2.8);
        break;
      case 'rising':
        this.down=1-eased;
        if(u===1){
          this.nap=this.random()<.67;
          this.enter('standing',this.between(11,17));
        }
        break;
    }
  }
}

export const restStatus={
  standing:['放松中','栗子站在窗边，抬眼看着你。'],
  lowering:['正在卧下','栗子把前爪往前搭，慢慢屈腿卧下。'],
  lying:['趴着休息','栗子趴在窗台上，尾巴搭在身旁。'],
  drowsy:['打瞌睡','栗子的眼皮越来越沉，脑袋也慢慢垂下来。'],
  sleeping:['睡着了','栗子闭着眼，胸口随着呼吸轻轻起伏。'],
  waking:['刚睡醒','栗子睁开眼，慢慢抬起脑袋。'],
  rising:['正在起身','栗子撑起前胸，后腿也跟着伸直了。']
};
