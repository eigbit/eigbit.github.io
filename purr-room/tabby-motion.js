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

class Foreleg {
  constructor(bones, side) {
    this.sign = side === 'L' ? 1 : -1;
    [this.upper, this.lower, this.wrist, this.paw] =
      ['Upper', 'Lower', 'Pastern', 'Paw'].map(name => bones['Front_' + name + '_' + side]);
    this.plant = this.paw.getWorldPosition(v());
    // The two forelegs have different bind poses. Keep each elbow in its own bend plane.
    const shoulder=this.upper.getWorldPosition(v());
    const axis=this.wrist.getWorldPosition(v()).sub(shoulder).normalize();
    this.pole=this.lower.getWorldPosition(v()).sub(shoulder);
    this.pole.addScaledVector(axis,-this.pole.dot(axis)).normalize();
    this.contact=v().fromArray(this.paw.userData.contactOffset);
    this.upperLength = this.lower.position.length();
    this.lowerLength = this.wrist.position.length();
    this.wristRotation = this.wrist.getWorldQuaternion(q());
    this.pawRotation = this.paw.getWorldQuaternion(q());
  }

  solve(lift, curl, gentle) {
    const up = lift * gentle, bend = curl * gentle;
    // Targets are in room space. A paw at rest stays planted as the chest moves above it.
    const target = this.plant.clone().add(new Vector3(this.sign * .007 * up, .057 * up, -.021 * up));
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
    this.legs = { L:new Foreleg(this.b,'L'), R:new Foreleg(this.b,'R') };
    this.chinPoint = v().fromArray(this.b.Jaw.userData.contactOffset);
    this.eyeClose = {value:0};
    this.clock = 0;
    this.blinkAt = 2.4;
    this.blinkIndex = 0;
    this.reset();
  }

  reset() {
    this.paw = this.pendingPaw = null;
    this.chin = this.turn = this.attention = 0;
    this.hand = this.approach = 0;
    this.held = false;
    this.until = -1;
  }
  scratch(side, hold) {
    this.hand = MathUtils.clamp(side,-1,1);
    this.held = hold;
    this.pendingPaw = null;
    const available = this.paw ? Math.max(this.clock,this.paw.start+1.22) : this.clock;
    this.until = available + (hold ? .46 : 1.28);
  }
  release() { this.held = false; }
  touchPaw(side) {
    this.release();
    this.until = -1;
    if (!this.paw) this.paw = {side,start:this.clock};
    else if (this.paw.side !== side) this.pendingPaw = side;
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
      this.paw = this.pendingPaw ? {side:this.pendingPaw,start:t} : null;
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
    const breath=Math.sin(t*2.35 + .18*Math.sin(t*.59));
    const sway=gentle*Math.sin(t*.71);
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
      b['Ear_'+side].rotation.z += s*(.075*pet+.035*watching)*gentle;
      b['Ear_'+side].rotation.y += .038*Math.sin(t*.88+s)*gentle;
      this.legs[side].solve(this.paw?.side===side ? lift : 0, this.paw?.side===side ? curl : 0, gentle);
    }
    for(let i=1;i<=6;i++) b['Tail'+i].rotation.y += (.022+i*.009)*Math.sin(t*1.15-i*.49)*gentle;
    // Build a partial squint under contact and occasional independent slow blinks.
    let blink=windowAt(t-this.blinkAt,0,.12,.16,.37);
    if (t>this.blinkAt+.40) this.blinkAt=t+[4.1,3.2,5.6,3.7][this.blinkIndex++%4];
    this.eyeClose.value=Math.min(.98, .72*pet + blink*(1-.72*pet));
    this.model.updateMatrixWorld(true);
  }
}
