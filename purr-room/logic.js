import { modelParts } from './tabby-parts.js';
export const meta = { minPlayers: 1, maxPlayers: 1, tickRate: 30, serverTick: true };
export const parts = ['head','chin','back','paw','tail'];
export const liveCat = 'huajuan';
export const modelCat = 'taro';
export const cats = [modelCat,liveCat,'mist','mousse','amber'];
const filmedParts = ['chin','paw'];
export const partsFor = cat => cat === modelCat ? modelParts : cat === liveCat ? filmedParts : parts;
export const coatCount = cat => (cat === liveCat || cat === modelCat) ? 1 : 3;
export const config = { maxBond:100, milestone:5, cooldown:12 };
export function setup(ctx,players) {
  const id = players[0] || 'guest';
  return { selfId:id,players:{[id]:{id,x:.5,z:.5,connected:true}},phase:'select',result:null,cat:liveCat,coat:0,seen:[],score:0,bond:0,count:0,tick:ctx.tick||0,lastPet:-1000,lastPart:null,side:0 };
}
export function validateAction(s,id,a,ctx) {
  if (!a || !s.players[id]) return false;
  if (a.type==='select') return s.phase==='select' && cats.includes(a.cat) && Number.isInteger(a.coat) && a.coat>=0 && a.coat<coatCount(a.cat);
  if (a.type==='start') return s.phase==='select';
  if (a.type==='change') return s.phase==='playing';
  if(a.type!=='pet'||s.phase!=='playing'||!partsFor(s.cat).includes(a.part))return false;
  const newContact=s.cat===modelCat && (a.part!==s.lastPart || (a.side===1?1:0)!==s.side);
  return newContact || ctx.tick-s.lastPet>=config.cooldown;
}
export function applyAction(s,id,a,ctx) {
  if (id==null) { if(a.type==='tick') s.tick=ctx.tick; return s; }
  if (!validateAction(s,id,a,ctx)) return s;
  if(a.type==='select') { s.cat=a.cat;s.coat=a.coat; }
  if(a.type==='start') {s.phase='playing';s.lastPet=-1000;}
  if(a.type==='change') {
    const next=setup(ctx,[id]);next.cat=s.cat;next.coat=s.coat;return next;
  }
  if(a.type==='pet'){
    const first=!s.seen.includes(a.part);
    if(first)s.seen.push(a.part);
    s.count++;s.score=s.seen.length;s.bond=Math.min(config.maxBond,s.bond+(first?12:4));
    s.lastPet=ctx.tick;s.lastPart=a.part;s.side=a.side===1?1:0;
  }
  return s;
}
export function isGameOver(){return {over:false,winners:[]};}
export function viewFor(s){return {...s,rules:config};}
export function summarize(s){return {phase:s.phase,score:s.score,bond:s.bond,interactions:s.count,discovered:s.seen.length,tick:s.tick};}
export function referenceRoute(){
  return [{fromTick:0,toTick:0,action:{type:'select',cat:'mist',coat:0}},{fromTick:1,toTick:1,action:{type:'start'}},...parts.map((part,i)=>({fromTick:20+20*i,toTick:20+20*i,action:{type:'pet',part}}))];
}
