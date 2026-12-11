import { MathUtils } from './vendor/cat-engine.js';

const ease = MathUtils.smoothstep;
function gesture(t, rise, hold, end) {
  return ease(t,0,rise) * (1-ease(t,hold,end));
}

// Leave time for the contact, the weight shift and the return to rest. Filtering
// the joint targets lets the next touch interrupt a gesture without snapping.
export class BodyResponse {
  constructor() {
    this.pose = {pitch:0, yaw:0, roll:0, neck:0, chest:0, arch:0, bend:0, shift:0, blink:0, earL:0, earR:0};
    this.tail = new Float32Array(6);
    this.reset();
  }
  reset() {
    this.touch = null;
    for(const key of Object.keys(this.pose))this.pose[key]=0;
    this.tail.fill(0);
  }
  start(part,side,time) { this.touch={part,sign:side===1?-1:1,time}; }
  update(time,dt) {
    const response=this.touch, t=response?time-response.time:0;
    const part=response?.part, s=response?.sign||1, target={};
    const lean=gesture(t,.31,.64,1.48), quick=gesture(t,.08,.14,.42);
    let wave=0;
    switch(part) {
      case 'ear': {
        const ear=s===1?'earL':'earR';
        target[ear]=.53*quick-.15*gesture(t-.17,.08,.12,.35);
        target.roll=-s*.11*lean; target.blink=.42*quick;
        break;
      }
      case 'head':
        target.pitch=.24*lean; target.neck=.005*lean; target.blink=.7*lean;
        break;
      case 'nose': {
        const sniff=gesture(t-.18,.22,.48,1.12);
        target.pitch=.16*quick-.12*sniff; target.neck=-.012*quick+.010*sniff;
        target.blink=.48*quick; target.roll=s*.045*sniff*Math.sin(t*19);
        break;
      }
      case 'cheek':
        target.yaw=s*.29*lean; target.roll=-s*.19*lean; target.neck=.006*lean;
        target.blink=.74*lean;
        break;
      case 'chest':
        target.chest=.007*lean; target.pitch=-.26*lean; target.neck=.007*lean;
        target.blink=.36*lean;
        break;
      case 'back':
        target.arch=.014*lean; target.pitch=-.12*lean; target.blink=.40*lean; wave=.085;
        break;
      case 'flank':
        target.bend=s*.14*lean; target.yaw=s*.37*lean; target.roll=s*.08*lean;
        break;
      case 'belly': {
        const flinch=gesture(t,.15,.34,.98);
        target.shift=-s*.011*flinch; target.bend=-s*.13*flinch;
        target.arch=.007*flinch; target.pitch=.20*flinch;
        target.earL=target.earR=.22*flinch;
        break;
      }
      case 'tail':
        target.yaw=s*.40*gesture(t-.14,.32,.63,1.38); wave=.22; break;
    }
    for(const key of Object.keys(this.pose))this.pose[key]=MathUtils.damp(this.pose[key],target[key]||0,18,dt);
    for(let i=0;i<this.tail.length;i++){
      const phase=t-i*.055;
      const bend=s*wave*Math.sin(phase*7.2)*gesture(phase,.14,.60,1.34);
      this.tail[i]=MathUtils.damp(this.tail[i],bend,17,dt);
    }
    if(t>1.75)this.touch=null;
    return this.pose;
  }
}
