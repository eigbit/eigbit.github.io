import { BodyResponse } from './tabby-response.js';
import { Vector3, Quaternion, MathUtils } from './vendor/cat-engine.js';

const v = () => new Vector3();
const q = () => new Quaternion();
// The photographed cat holds its face turned relative to its torso.
const facePitch = [.48,.72,.89].map(yaw => new Vector3(Math.cos(yaw),0,-Math.sin(yaw)));
const faceRoll = new Vector3(Math.sin(.89),0,Math.cos(.89));
const step = (lo, hi, n) => MathUtils.smoothstep(n, lo, hi);
const windowAt = (t, a, b, c, d) => step(a, b, t) * (1 - step(c, d, t));
const follow = (a, b, rate, dt) => MathUtils.damp(a, b, rate, dt);

// Aim a bone's actual outgoing link, preserving its bind orientation and twist.
function aim(bone, child, point) {
  const pivot = bone.getWorldPosition(v());
  const from = child.getWorldPosition(v()).sub(pivot).normalize();
  const to = point.clone().sub(pivot).normalize();
  const world = bone.getWorldQuaternion(q()).premultiply(q().setFromUnitVectors(from, to));
  setWorldRotation(bone, world);
}

function setWorldRotation(bone, world) {
  bone.quaternion.copy(bone.parent.getWorldQuaternion(q()).invert().multiply(world));
  bone.updateWorldMatrix(false, false);
}

class Leg {
  constructor(bones, side, pair) {
    this.hind = pair === 'Hind';
    this.sign = side === 'L' ? 1 : -1;
    [this.upper, this.lower, this.wrist, this.paw] =
      ['Upper', 'Lower', 'Pastern', 'Paw'].map(name => bones[pair + '_' + name + '_' + side]);
    this.plant = this.paw.getWorldPosition(v());
    // The two forelegs have different bind poses. Keep each elbow in its own bend plane.
    const shoulder=this.upper.getWorldPosition(v());
    const axis=this.wrist.getWorldPosition(v()).sub(shoulder).normalize();
    this.pole=this.lower.getWorldPosition(v()).sub(shoulder);
    this.pole.addScaledVector(axis,-this.pole.dot(axis)).normalize();
    this.contact=v().fromArray(this.paw.userData.contactOffset || [0,0,0]);
    this.upperLength = this.lower.position.length();
    this.lowerLength = this.wrist.position.length();
    this.wristRotation = this.wrist.getWorldQuaternion(q());
    this.pawRotation = this.paw.getWorldQuaternion(q());
  }

  solve(lift, curl, gentle) {
    const up = lift * gentle, bend = curl * gentle;
    // Targets are in room space. A paw at rest stays planted as the chest moves above it.
    const target = this.plant.clone().add(new Vector3(this.sign * .007 * up, (this.hind ? .034 : .057) * up, (this.hind ? .013 : -.021) * up));
    const wristRotation = this.wristRotation.clone().multiply(q().setFromAxisAngle(new Vector3(1, 0, 0), .62 * bend));
    const wristTarget = target.clone().sub(this.paw.position.clone().applyQuaternion(wristRotation));
    const shoulder = this.upper.getWorldPosition(v());
    const axis = wristTarget.clone().sub(shoulder);
    const a = this.upperLength, b = this.lowerLength;
    const distance = MathUtils.clamp(axis.length(), Math.abs(a-b)+.00001, a+b-.00001);
    axis.normalize();
    const along = (a*a - b*b + distance*distance) / (2*distance);
    const pole = this.pole.clone();
    pole.addScaledVector(axis, -pole.dot(axis)).normalize();
    const elbow = shoulder.clone().addScaledVector(axis, along)
      .addScaledVector(pole, Math.sqrt(Math.max(0, a*a - along*along)));
    aim(this.upper, this.lower, elbow);
    aim(this.lower, this.wrist, wristTarget);
    setWorldRotation(this.wrist, wristRotation);
    setWorldRotation(this.paw, this.pawRotation.clone().multiply(q().setFromAxisAngle(new Vector3(1, 0, 0), .76*bend)));
  }
}

export class TabbyMotion {
  constructor(model, reduced = false) {
    this.model = model;
    this.reduced = reduced;
    this.b = {};
    model.traverse(node => { if (node.isBone) this.b[node.name] = node; });
    model.updateMatrixWorld(true);
    this.rest = Object.values(this.b).map(b => [b, b.position.clone(), b.quaternion.clone()]);
    const pair = name => ({L:new Leg(this.b,'L',name),R:new Leg(this.b,'R',name)});
    this.legs = pair('Front');
    this.hindLegs = pair('Hind');
    this.body = new BodyResponse();
    this.chinPoint = v().fromArray(this.b.Jaw.userData.contactOffset);
    this.eyeClose = {value:0};
    this.clock = 0;
    this.blinkAt = 2.4;
    this.blinkIndex = 0;
    this.reset();
  }

  reset() {
    this.paw = this.pendingPaw = null;
    this.body.reset();
    this.chin = this.turn = this.attention = 0;
    this.hand = this.approach = 0;
    this.held = false;
    this.until = -1;
  }
  scratch(side, hold) {
    this.body.touch=null;
    this.hand = MathUtils.clamp(side,-1,1);
    this.held = hold;
    this.pendingPaw = null;
    const available = this.paw ? Math.max(this.clock,this.paw.start+1.22) : this.clock;
    this.until = available + (hold ? .46 : 1.28);
  }
  release() { this.held = false; }
  willLift(side, part) {
    return [this.paw,this.pendingPaw].some(limb=>limb?.side===side && limb.part===part);
  }
  touchBody(part,side) {
    this.release();this.until=-1;this.pendingPaw=null;
    this.body.start(part,side,this.clock);
  }
  touchPaw(side,part='paw') {
    this.body.touch=null;
    this.release();
    this.until = -1;
    if (!this.paw) this.paw = {side,part,start:this.clock};
    else if (!this.willLift(side,part)) this.pendingPaw = {side,part};
  }
  anchor(part, side, out = v()) {
    if (part === 'chin') return this.b.Jaw.localToWorld(out.copy(this.chinPoint));
    return this.legs[side].paw.localToWorld(out.copy(this.legs[side].contact));
  }

  update(dt) {
    this.clock += dt;
    const t=this.clock, b=this.b, gentle=this.reduced ? .64 : 1;
    for (const [bone,pos,rotation] of this.rest) { bone.position.copy(pos);bone.quaternion.copy(rotation); }
    if (this.paw && t-this.paw.start >= 1.22) {
      this.paw = this.pendingPaw ? {...this.pendingPaw,start:t} : null;
      this.pendingPaw = null;
    }
    const age = this.paw ? t-this.paw.start : -3;
    const sign = this.paw?.side === 'L' ? 1 : -1;
    const weight = windowAt(age,0,.18,.77,1.20);
    const lift = windowAt(age,.10,.33,.48,.95);
    const curl = windowAt(age,.145,.37,.53,.99);
    const watching = windowAt(age,.04,.32,.82,1.21);
    const touching = !this.paw && (this.held || t<this.until);
    this.chin=follow(this.chin, touching ? 1 : 0, touching ? 4.8 : 3.9, dt);
    this.turn=follow(this.turn,this.hand*this.chin,5.8,dt);
    this.attention=follow(this.attention,this.approach,4.0,dt);
    const pet=this.chin*gentle, tilt=this.turn*gentle;
    const contact=this.body.update(t,dt);
    const breath=Math.sin(t*2.35 + .18*Math.sin(t*.59));
    const sway=gentle*Math.sin(t*.71);
    b.Hips.position.x += (contact.shift-(this.paw?.part==='hind'?sign*.007*weight:0))*gentle;
    b.Spine.position.y += contact.arch*gentle;
    b.Spine.rotation.x -= contact.arch*5*gentle;
    b.Spine.rotation.y += contact.bend*gentle;
    b.Chest.rotation.x += contact.arch*8*gentle;
    b.Chest.position.y += contact.chest*gentle;
    b.Neck1.position.z += contact.neck*gentle;
    b.Neck1.rotateOnAxis(facePitch[0],contact.pitch*.27*gentle);
    b.Neck2.rotateOnAxis(facePitch[1],contact.pitch*.33*gentle);
    b.Head.rotateOnAxis(facePitch[2],contact.pitch*.40*gentle);
    b.Neck2.rotation.y += contact.yaw*.36*gentle;
    b.Head.rotation.y += contact.yaw*.64*gentle;
    b.Head.rotateOnAxis(faceRoll,contact.roll*gentle);
    b.Spine.rotation.z += sign*weight*.044*gentle;
    b.Chest.position.x -= sign*.0125*weight*gentle;
    b.Chest.position.y += (.0009*breath-.0024*weight)*gentle;
    b.Chest.rotation.x += -.027*pet+.014*breath*gentle;
    b.Neck1.rotateOnAxis(facePitch[0],-.16*pet+.10*watching*gentle);
    b.Neck2.rotateOnAxis(facePitch[1],-.15*pet+.12*watching*gentle);
    b.Head.rotateOnAxis(facePitch[2],-.14*pet+.17*watching*gentle+.015*sway);
    b.Neck1.rotation.y += tilt*.13 + this.attention*.08*gentle;
    b.Head.rotation.y += tilt*.23 + (-.22+sign*.16)*watching*gentle + this.attention*.11*gentle + .025*sway;
    b.Head.rotateOnAxis(faceRoll,-tilt*.12+sign*.025*watching*gentle+.018*pet*Math.sin(t*3.3));
    for (const side of ['L','R']) {
      const s = side==='L' ? 1 : -1;
      b['Ear_'+side].rotation.z += s*(.075*pet+.035*watching+contact['ear'+side])*gentle;
      b['Ear_'+side].rotation.y += .038*Math.sin(t*.88+s)*gentle;
      const active=this.paw?.side===side && this.paw.part;
      this.legs[side].solve(active==='paw'?lift:0,active==='paw'?curl:0,gentle);
      this.hindLegs[side].solve(active==='hind'?lift:0,active==='hind'?curl:0,gentle);
    }
    for(let i=1;i<=6;i++){
      const tail=b['Tail'+i];
      tail.rotation.y += (.022+i*.009)*Math.sin(t*1.15-i*.49)*gentle;
      tail.rotation.z += this.body.tail[i-1]*gentle;
    }
    // Build a partial squint under contact and occasional independent slow blinks.
    let blink=windowAt(t-this.blinkAt,0,.12,.16,.37);
    if (t>this.blinkAt+.40) this.blinkAt=t+[4.1,3.2,5.6,3.7][this.blinkIndex++%4];
    this.eyeClose.value=Math.min(.98, Math.max(.72*pet, contact.blink*gentle, blink));
    this.model.updateMatrixWorld(true);
  }
}
