import { restStatus } from './tabby-rest.js';
import { tabbyParts, limbPart, touchLabel } from './tabby-parts.js';
import * as L from './logic.js';
import {assetUrl,catalogue,geometry,partNames,reactions,icon,drawing} from './art.js';
import {CatRig} from './rig.js';
import {FilmedCat} from './filmed.js';
const $=s=>document.querySelector(s);
const sdk=()=>window.OpenDesignGameSDK;
const scene=$('#scene'),panel=$('#panel'),hint=$('#hoverHint'),journal=$('#journal');
for(const el of document.querySelectorAll('[data-icon]'))el.innerHTML=icon(el.dataset.icon);
for(const el of document.querySelectorAll('[data-drawing]'))el.innerHTML=drawing(el.dataset.drawing);
const rig=new CatRig($('#catCanvas'));
const filmed = new FilmedCat($('#liveStage'));
let tabby=null,modelPress=null,lastPosture='standing';
const ctx={tick:0,now:0};
let state=L.setup(ctx,['guest']),time=0,hostPaused=false,hostMuted=false,hydrated=false,changed=false;
let loadError='',loaded=false,selectionToken=0,lastFrame=0,lastDraw=-1,fps=0,frames=0,fpsAt=0;
const saveKey='purr-room-notes-v1';
const defaults=()=>({sound:true,cat:L.liveCat,coats:{taro:0,huajuan:0,mist:0,mousse:0,amber:0},notes:{}});
let saved=defaults(),writing=Promise.resolve(),message='',mood='放松中',moodUntil=0,activeAudio=null;
const current=()=>catalogue.find(c=>c.id===state.cat);
const isFilmed = () => state.cat === L.liveCat;
const isModel = () => state.cat === L.modelCat;
const partLabel = (cat,part) => cat === L.modelCat ? tabbyParts[part][0] : cat === L.liveCat ? (part === 'chin' ? '挠下巴' : '逗它伸爪') : partNames[part];
const visitKeys = id => id === L.modelCat ? [...L.partsFor(id),'pawL','pawR','hindL','hindR'] : L.partsFor(id);
const blankNote=()=>({seen:[],count:0,bond:0,last:'',visits:{}});
const note=()=>saved.notes[state.cat]||blankNote();
const send=a=>{if(!L.validateAction(state,state.selfId,a,ctx))return false;state=L.applyAction(state,state.selfId,a,ctx);return true;};
const thumb=c=>'<span class="thumb '+c.id+'"><img alt="" src="'+assetUrl(c.id===L.modelCat?'chestnut-tabby.webp':c.id+'.webp')+'"></span>';
function updateSound(){
 const on=saved.sound&&!hostMuted;$('#sound').setAttribute('aria-pressed',String(on));$('#sound i').innerHTML=icon(on?'volume':'mute');$('#soundLabel').textContent=on?'声音开启':'声音关闭';
 $('#sound').setAttribute('aria-label',on?'关闭猫咪声音':'开启猫咪声音');
}
function save(){
 changed=true;if(!hydrated)return;
 const snapshot=JSON.parse(JSON.stringify(saved));
 writing=writing.then(async()=>{try{if(sdk()?.storage?.setJson){await sdk().storage.setJson(saveKey,snapshot);return;}}catch{}try{localStorage.setItem(saveKey,JSON.stringify(snapshot));}catch{}});
}
async function readSave(){
 let raw=null;
 try{await sdk()?.init?.();if(sdk()?.storage?.getJson)raw=await sdk().storage.getJson(saveKey,null);}catch{}
 if(!raw){try{raw=JSON.parse(localStorage.getItem(saveKey));}catch{}}
 const safe=defaults();
 if(raw && typeof raw==='object'){
   if(typeof raw.sound==='boolean')safe.sound=raw.sound;
   if(L.cats.includes(raw.cat))safe.cat=raw.cat;
   for(const c of L.cats){
     const coat=raw.coats?.[c];if(Number.isInteger(coat)&&coat>=0&&coat<L.coatCount(c))safe.coats[c]=coat;
     const n=raw.notes?.[c];if(!n||typeof n!=='object')continue;
     safe.notes[c]={seen:L.partsFor(c).filter(p=>Array.isArray(n.seen)&&n.seen.includes(p)),count:Math.max(0,Number(n.count)||0),bond:Math.min(100,Math.max(0,Number(n.bond)||0)),last:typeof n.last==='string'?n.last.slice(0,80):'',visits:Object.fromEntries(visitKeys(c).map(p=>[p,Math.max(0,Number(n.visits?.[p])||0)]))};
   }
 }
 if(!changed){
   saved=safe;updateSound();
 }else{
   for(const id of L.cats){const old=safe.notes[id];if(!old)continue;const now=saved.notes[id];if(!now){saved.notes[id]=old;continue;}
     now.seen=[...new Set([...old.seen,...now.seen])];now.count+=old.count;now.bond=Math.min(100,old.bond+now.bond);
     for(const p of visitKeys(id))now.visits[p]=(now.visits[p]||0)+(old.visits[p]||0);
   }
   if(state.phase==='playing'){const n=note();state.seen=[...n.seen];state.count=n.count;state.bond=n.bond;state.score=n.seen.length;renderPlay();}
 }
 hydrated=true;if(changed)save();
}
function renderChoice(){
 const c=current();
 $('#catName').textContent=c.name;$('#catEnglish').textContent=c.english;$('#catCaption').textContent=isFilmed()?'狸花加白 · 实拍':c.breed+' · '+c.coats[state.coat][0];
 $('#scenePlace').textContent=isFilmed()?'沙发上的花卷':'午后窗台';
 scene.setAttribute('aria-label',isFilmed()?'沙发上的实拍猫':'窗边的猫');
 scene.classList.toggle('live',isFilmed());
 scene.classList.toggle('model',isModel());
 $('#modelStage').hidden=!isModel();
 $('#modelCredit').hidden=!isModel();
 if(isModel()){$('#catCaption').textContent='棕虎斑加白 · 骨骼互动';scene.setAttribute('aria-label','窗边的虎斑猫栗子');}
 $('.coatField').hidden=isFilmed()||isModel();
 $('#filmCredit').hidden=!isFilmed();
 $('.guide').hidden=isFilmed()||isModel();
 if(state.phase==='select')$('#lead').textContent=isFilmed()?'和沙发上的花卷玩一会儿，也可以挑选窗边的伙伴。':'选一只合眼缘的猫，和它在窗边待一会儿。';
 $('#breeds').innerHTML=catalogue.map(item=>{
  const on=item.id===c.id;return '<button class="breed'+(on?' chosen':'')+'" data-breed="'+item.id+'" aria-pressed="'+on+'">'+thumb(item)+'<span class="breedtext"><strong>'+item.breed+'</strong><small lang="en">'+item.latin+'</small></span><span class="radio" aria-hidden="true">'+(on?'<i>'+icon('check')+'</i>':'')+'</span></button>';
 }).join('');
 $('#coats').innerHTML=c.coats.map(([name,color],i)=>'<button class="coat'+(i===state.coat?' selected':'')+'" data-coat="'+i+'" aria-pressed="'+(i===state.coat)+'"><b style="--swatch:'+color+'"></b>'+name+'</button>').join('');
}
async function showModel(){
 $('#modelStatus').textContent='栗子正在窗边就位…';
 const {TabbyRoom}=await import('./tabby-room.js');
 if(!isModel())return false;
 tabby??=new TabbyRoom($('#modelStage'));
 const ok=await tabby.show();
 if(ok)$('#modelStatus').textContent='';
 return ok;
}
async function select(id,coat,remember=true){
 if(!send({type:'select',cat:id,coat}))return;
 const token=++selectionToken;loadError='';loaded=false;$('#start').disabled=true;
 saved.cat=id;saved.coats[id]=coat;if(remember)save();renderChoice();
 if(!isFilmed())filmed.hide();
 if(!isModel())tabby?.hide();
 try{const ok=isModel()?await showModel():isFilmed()?await filmed.show():await rig.setCat(id,coat);if(token!==selectionToken||!ok)return;loaded=true;$('#start').disabled=false;$('#mood').textContent='放松中';}
 catch(error){if(token===selectionToken){loadError=String(error);if(isModel())$('#modelStatus').textContent=/WebGL/i.test(loadError)?'浏览器未能开启 WebGL 2。可换一个支持 3D 的浏览器，或选择其他伙伴。':'模型未能加载，点选栗子可重试。';console.error('Cat texture',loadError);$('#mood').textContent='点选品种重试';$('#start').disabled=true;}}
}
function renderPlay(){
 $('#bondText').textContent=state.bond>=85?'亲密伙伴':state.bond>=48?'越来越亲近':state.bond>=12?'渐渐熟悉':'初次见面';
 $('#bondFill').style.width=state.bond+'%';
 const parts=L.partsFor(state.cat);
 $('#partHeading').textContent=isFilmed()?'和花卷玩':'试着摸摸';
 $('#reaction').textContent=message;$('#discoverCount').textContent=state.seen.length+' / '+parts.length+' 已发现';
 const buttons=$('#partButtons');
 const focused=buttons.contains(document.activeElement)?document.activeElement.closest('[data-part]')?.dataset:null;
 const options=parts.flatMap(part=>isModel() && limbPart(part)?[[part,0],[part,1]]:[[part,0]]);
 buttons.innerHTML=options.map(([part,side])=>{
   const limb=isModel()&&limbPart(part);
   const seen=limb?note().visits[part+(side?'R':'L')]>0:state.seen.includes(part);
   const label=isModel()&&(limb||part==='chin')?touchLabel(part,side):partLabel(state.cat,part);
   return '<button class="partButton'+(seen?' seen':'')+'" data-part="'+part+'" data-side="'+side+'"><i>'+icon(seen?'check':'dot')+'</i>'+label+'</button>';
 }).join('');
 if(focused)buttons.querySelector('[data-part="'+focused.part+'"][data-side="'+focused.side+'"]')?.focus({preventScroll:true});
 $('#mood').textContent=mood;
}
function sceneIntoView(){if(innerWidth<=700)scene.scrollIntoView({behavior:rig.reduce?'instant':'smooth',block:'start'});}
function start(scroll=true){
 if(!loaded||!send({type:'start'}))return false;
 const n=note();state.seen=[...n.seen];state.bond=n.bond;state.score=n.seen.length;state.count=n.count;
 lastPosture='standing';
 message=isModel()?'栗子望向你。摸摸它，也可以陪它安静待一会儿，看它卧下打盹。':isFilmed()?'点花卷的下巴挠一挠，或点白爪，看它追逗猫棒。':current().name+(n.count?'又在窗边坐好了，正抬眼望着你。':'看了你一眼。试着轻轻摸摸它的额头。');mood='放松中';moodUntil=0;
 $('#choose').hidden=true;$('#play').hidden=false;$('#lead').textContent=isModel()?'从鼻尖到尾巴，点哪里就摸哪里。按住下巴左右移动，还能给栗子挠痒。':isFilmed()?'点花卷的下巴或前爪，看它的实拍反应。':'直接点一点猫咪，看看它会怎样回应你。';$('#mood').textContent=mood;
 renderPlay();sdk()?.lifecycle?.gameplayStart?.();save();if(scroll)sceneIntoView();return true;
}
function change(){
 if(!send({type:'change'}))return;
 sdk()?.lifecycle?.gameplayStop?.();stopSound();if(isModel()){endModelPress();tabby?.motion?.reset();}else if(isFilmed())filmed.rest();else rig.clearReaction();hint.hidden=true;
 $('#choose').hidden=false;$('#play').hidden=true;$('#lead').textContent='选一只合眼缘的猫，和它在窗边待一会儿。';$('#mood').textContent='放松中';moodUntil=0;
 renderChoice();if(innerWidth<=700)panel.scrollIntoView({behavior:rig.reduce?'instant':'smooth',block:'center'});
}
let audioContext;
function stopSound(){if(activeAudio){try{activeAudio.stop();}catch{}activeAudio=null;}}
function voice(part){
 stopSound();if(!saved.sound||hostMuted||hostPaused||document.hidden)return;
 try{
   audioContext??=new (window.AudioContext||window.webkitAudioContext)();const ac=audioContext;
   if(ac.state==='suspended')void ac.resume().catch(()=>{});
   const dur=part==='paw'?.42:part==='tail'?.55:2.45;
   const n=Math.round(ac.sampleRate*dur),buffer=ac.createBuffer(1,n,ac.sampleRate),out=buffer.getChannelData(0);
   let phase=0,brown=0;const breedPitch={taro:1.04,mist:.94,mousse:1.03,amber:1.13}[state.cat];
   for(let i=0;i<n;i++){
     const t=i/ac.sampleRate,v=t/dur,env=Math.min(1,t/.06,(dur-t)/.19);
     brown=.83*brown+.17*(Math.random()*2-1);
     if(part==='paw'||part==='tail'){
       const hz=(part==='paw'?455:355)*breedPitch*(1+.30*Math.sin(v*Math.PI*1.6)-v*.27);
       phase+=2*Math.PI*hz/ac.sampleRate;
       out[i]=env*Math.sin(Math.PI*v)**1.8*(Math.sin(phase)+.27*Math.sin(2*phase)+.13*Math.sin(3*phase))*.05;
     }else{
       const breathing=.5+.5*Math.sin(2*Math.PI*.73*t-.6),hz=(25+.9*Math.sin(t*3.4))*breedPitch;
       phase+=Math.PI*2*hz/ac.sampleRate;
       const pulse=(.5+.5*Math.cos(phase))**3;
       out[i]=env*(.62+.38*breathing)*(.09*Math.sin(phase*2)+.048*Math.sin(phase*3)+.035*Math.sin(phase*4)+.25*brown*pulse);
     }
   }
   const source=ac.createBufferSource(),filter=ac.createBiquadFilter();filter.type='lowpass';filter.frequency.value=part==='paw'||part==='tail'?2300:410;
   source.buffer=buffer;source.connect(filter).connect(ac.destination);source.onended=()=>{source.disconnect();filter.disconnect();if(activeAudio===source)activeAudio=null;};source.start();activeAudio=source;
 }catch{}
}
function feedback(x,y){
 if(rig.reduce)return;
 for(const cls of ['ripple','spark']){
   const el=document.createElement('span');el.className=cls;if(cls==='spark')el.textContent='♡';
   el.style.left=x+'px';el.style.top=y+'px';$('#touchFx').append(el);el.addEventListener('animationend',()=>el.remove(),{once:true});setTimeout(()=>el.remove(),1300);
 }
}
filmed.onError = () => {
 message='这段视频暂时没有播出来，再点一次可以重试。';
 if(state.phase==='playing' && isFilmed())renderPlay();
};
async function playFilmed(part,side){
 const action={type:'pet',part,side};
 if(!L.validateAction(state,state.selfId,action,ctx) || !await filmed.react(part))return false;
 if(!send(action))return false;
 const n=note(),visits={...n.visits,[part]:(n.visits[part]||0)+1};
 message=part==='chin'?'花卷顺着手指抬起下巴，舒服地眯了眯眼。':'花卷盯住逗猫棒，一只前爪撑着沙发，另一只伸出去拍了几下。';
 mood=part==='chin'?'眯起眼睛':'玩得起劲';moodUntil=time+4;
 saved.notes[state.cat]={seen:[...state.seen],count:state.count,bond:state.bond,last:message,visits};
 save();renderPlay();return true;
}
function pet(part,side=0,xy=null,hold=false,lean=0){
 if(hostPaused||document.hidden||journal.open)return false;
 if(state.phase==='select'&&!start(false))return false;
 if(isFilmed())return playFilmed(part,side);
 const leg=side===1?'R':'L';
 if(isModel()&&limbPart(part)&&tabby.motion.willLift(leg,part))return false;
 if(!send({type:'pet',part,side}))return false;
 const n=note(),visits={...n.visits},i=(visits[part]||0)%2;
 visits[part]=(visits[part]||0)+1;
 if(isModel()){
   const cycle=tabby.motion.restCycle;
   const sleepy=cycle.phase==='sleeping'||cycle.phase==='drowsy';
   if(part==='chin')tabby.motion.scratch(lean,hold);
   else if(limbPart(part)){
     tabby.motion.touchPaw(leg,part);
     visits[part+leg]=(visits[part+leg]||0)+1;
   }else tabby.motion.touchBody(part,side);
   mood=tabbyParts[part][1];
   message='栗子'+tabbyParts[part][2];
   if(limbPart(part))message='栗子把重心移到另一侧，收起'+(side?'右':'左')+(part==='paw'?'前爪':'后爪')+'，又轻轻落回窗台。';
   if(cycle.down>.7 && limbPart(part))message='栗子趴着把'+(side?'右':'左')+(part==='paw'?'前爪':'后爪')+'轻轻收了一下，又放回原处。';
   if(sleepy){mood='刚睡醒';message='栗子慢慢睁开眼，抬起脑袋。'+message;}
 }else{
   const [label,text]=reactions[part][i];message=current().name+text;mood=label;rig.react(part,side);
 }
 moodUntil=time+3.25;
 saved.notes[state.cat]={seen:[...state.seen],count:state.count,bond:state.bond,last:message,visits};save();renderPlay();voice(part==='hind'?'paw':part);
 if(isModel()){hint.hidden=true;return true;}
 if(!xy){
   const a=rig.canvas.getBoundingClientRect(),b=scene.getBoundingClientRect(),[u,v]=rig.position(part,side);xy=[a.left-b.left+u*a.width,a.top-b.top+v*a.height];
 }
 feedback(...xy);hint.hidden=true;return true;
}
function at(e){
 const rect=rig.canvas.getBoundingClientRect(),x=(e.clientX-rect.left)/rect.width,y=(e.clientY-rect.top)/rect.height;
 return {x,y,hit:loaded?rig.hit(x,y):null};
}
let down=null;
scene.addEventListener('pointerdown',e=>{if(isModel()||isFilmed()||e.button!==0||e.target.closest('button'))return;down=[e.clientX,e.clientY,e.pointerId];});
scene.addEventListener('pointercancel',()=>{down=null;});
scene.addEventListener('pointerup',e=>{
 if(isModel()||isFilmed()||!down||down[2]!==e.pointerId||e.target.closest('button'))return;
 const d=down;down=null;if(Math.hypot(e.clientX-d[0],e.clientY-d[1])>16)return;
 const {hit}=at(e);if(!hit)return;const b=scene.getBoundingClientRect();pet(hit.part,hit.side,[e.clientX-b.left,e.clientY-b.top]);
});
scene.addEventListener('pointermove',e=>{
 if(isModel())return;
 if(isFilmed()||e.pointerType==='touch'||e.target.closest('button')){hint.hidden=true;return;}
 const {x,y,hit}=at(e);rig.target=[Math.max(-1,Math.min(1,(x-.5)*2)),Math.max(-1,Math.min(1,(y-.4)*2))];
 scene.style.cursor=hit?'pointer':'';if(!hit){hint.hidden=true;return;}
 const b=scene.getBoundingClientRect();hint.textContent='轻碰'+partNames[hit.part];hint.style.left=Math.min(b.width-37,Math.max(37,e.clientX-b.left))+'px';hint.style.top=Math.max(34,e.clientY-b.top-7)+'px';hint.hidden=false;
});
scene.addEventListener('pointerleave',()=>{hint.hidden=true;down=null;rig.target=[0,0];});
const modelStage=$('#modelStage');
function endModelPress(){
 modelPress=null;tabby?.motion?.release();modelStage.classList.remove('active');
}
function mouseInModel(e){
 const bounds=modelStage.getBoundingClientRect();
 return [e.clientX-bounds.left,e.clientY-bounds.top];
}
modelStage.addEventListener('pointerdown',e=>{
 if(!isModel()||!loaded||modelPress!==null||e.button!==0)return;
 const [x,y]=mouseInModel(e),hit=tabby.hit(x,y);
 if(!hit)return;
 if(!pet(hit.part,hit.side,[x,y],hit.part==='chin',tabby.orient(x)))return;
 modelPress=e.pointerId;modelStage.setPointerCapture(e.pointerId);modelStage.classList.add('active');
});
let hoverFrame=0;
modelStage.addEventListener('pointermove',e=>{
 if(!tabby?.motion||!loaded)return;
 const [x,y]=mouseInModel(e),motion=tabby.motion;
 motion.approach=tabby.orient(x);
 if(modelPress===e.pointerId&&motion.held){
   motion.hand=tabby.orient(x);
   const chin=tabby.chinScreen,radius=modelStage.clientHeight*.23;
   if(Math.hypot(x-chin.x,y-chin.y)>radius)endModelPress();
 }
 if(hoverFrame)cancelAnimationFrame(hoverFrame);
 if(e.pointerType==='touch'||modelPress!==null){hint.hidden=true;return;}
 hoverFrame=requestAnimationFrame(()=>{
   hoverFrame=0;
   if(!isModel()||modelPress!==null||journal.open)return;
   const hit=tabby.hit(x,y);
   modelStage.style.cursor=hit?'pointer':'';
   hint.hidden=!hit;
   if(hit){hint.textContent=hit.part==='chin'?'按住挠下巴':touchLabel(hit.part,hit.side);hint.style.left=x+'px';hint.style.top=Math.max(30,y-12)+'px';}
 });

});
for(const kind of ['pointerup','pointercancel','lostpointercapture']){
 modelStage.addEventListener(kind,e=>{if(modelPress===e.pointerId)endModelPress();});
}
modelStage.addEventListener('pointerleave',()=>{cancelAnimationFrame(hoverFrame);hoverFrame=0;modelStage.style.cursor='';if(tabby?.motion)tabby.motion.approach=0;hint.hidden=true;});
$('#liveTargets').addEventListener('click',e=>{
 const target=e.target.closest('[data-live-part]');
 if(target)pet(target.dataset.livePart);
});
$('#breeds').addEventListener('click',e=>{const b=e.target.closest('[data-breed]');if(b)select(b.dataset.breed,saved.coats[b.dataset.breed]);});
$('#coats').addEventListener('click',e=>{const b=e.target.closest('[data-coat]');if(b)select(state.cat,Number(b.dataset.coat));});
$('#start').addEventListener('click',()=>start());$('#change').addEventListener('click',change);
$('#partButtons').addEventListener('click',e=>{const b=e.target.closest('[data-part]');if(b)pet(b.dataset.part,Number(b.dataset.side)||0);});
$('#sound').addEventListener('click',()=>{saved.sound=!saved.sound;updateSound();if(!saved.sound)stopSound();else if(state.phase==='playing'&&!isFilmed())voice('chin');save();});
function showJournal(){
 const total=Object.values(saved.notes).reduce((v,n)=>v+n.seen.length,0);
 $('#journalIntro').textContent=total?'已记下 '+total+' / '+L.cats.reduce((sum,id)=>sum+L.partsFor(id).length,0)+' 种反应。下次回来，手记还会留在这里。':'轻碰猫咪的不同部位，它们的反应会记在这里。';
 const entries=$('#journalEntries');entries.replaceChildren();
 for(const c of catalogue){const row=document.createElement('div');row.className='journalRow';row.innerHTML=thumb(c);
   const body=document.createElement('div'),bold=document.createElement('strong'),small=document.createElement('small'),count=document.createElement('em');
   const n=saved.notes[c.id]||blankNote();bold.textContent=c.name+' · '+c.breed;count.textContent=n.seen.length+' / '+L.partsFor(c.id).length;
   small.textContent=n.seen.length?n.seen.map(p=>partLabel(c.id,p)).join(' · ')+'　｜　互动 '+n.count+' 次':'还未留下记录';
   body.append(count,bold,small);row.append(body);entries.append(row);
 }
 stopSound();hint.hidden=true;journal.showModal();syncFilmedPause();
}
$('#journalNav').addEventListener('click',showJournal);$('#closeJournal').addEventListener('click',()=>journal.close());
journal.addEventListener('close',syncFilmedPause);
journal.addEventListener('click',e=>{if(e.target!==journal)return;const b=journal.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)journal.close();});
$('#loungeNav').addEventListener('click',()=>window.scrollTo({top:0,behavior:rig.reduce?'instant':'smooth'}));
function expandLabel(){const active=document.fullscreenElement===scene||scene.classList.contains('big');$('#expand i').innerHTML=icon(active?'collapse':'expand');$('#expand').setAttribute('aria-label',active?'还原猫咪画面':'放大猫咪画面');$('#expand').title=$('#expand').getAttribute('aria-label');}
$('#expand').addEventListener('click',async()=>{
 if(document.fullscreenElement===scene){await document.exitFullscreen?.();}else if(scene.classList.contains('big')){scene.classList.remove('big');}else {try{if(!scene.requestFullscreen)throw Error();await scene.requestFullscreen();}catch{scene.classList.add('big');}}
 expandLabel();
});document.addEventListener('fullscreenchange',expandLabel);
document.addEventListener('keydown',e=>{if(e.key==='Escape'){scene.classList.remove('big');expandLabel();}});
const platform=sdk()?.platform;
function syncFilmedPause(){filmed.suspend(hostPaused||document.hidden||journal.open);if(hostPaused||document.hidden||journal.open)endModelPress();}
function pause(flag){hostPaused=!!flag;syncFilmedPause();if(hostPaused){stopSound();hint.hidden=true;}lastFrame=performance.now();}
platform?.onAudioChange?.(on=>{hostMuted=!on;if(hostMuted)stopSound();updateSound();});
platform?.onPauseChange?.(pause);hostMuted=platform?.isAudioEnabled?.()===false;hostPaused=platform?.isPaused?.()===true;
syncFilmedPause();
document.addEventListener('visibilitychange',()=>{syncFilmedPause();if(document.hidden)stopSound();lastFrame=performance.now();});
function frame(now){
 const dt=lastFrame?Math.min(.1,(now-lastFrame)/1000):0;lastFrame=now;
 if(!hostPaused&&!document.hidden&&!journal.open){
   time+=dt;ctx.tick=Math.floor(time*L.meta.tickRate);ctx.now=time*1000;L.applyAction(state,null,{type:'tick'},ctx);
   if(isModel()&&loaded){
     const playing=state.phase==='playing';
     tabby.draw(dt,playing);
     const posture=tabby.motion.restCycle.phase;
     if(playing && posture!==lastPosture){
       lastPosture=posture;
       if(!moodUntil || time>=moodUntil){
         [mood,message]=restStatus[posture];
         $('#mood').textContent=mood;$('#reaction').textContent=message;
       }
     }
   }
   if(!isModel()&&!isFilmed()&&time-lastDraw>=(rig.software?1/20:1/40)){rig.draw(time);lastDraw=time;}
   if(moodUntil&&time>moodUntil){
     moodUntil=0;mood='放松中';
     if(isModel()&&lastPosture!=='standing'){
       [mood,message]=restStatus[lastPosture];$('#reaction').textContent=message;
     }
     $('#mood').textContent=mood;
   }
 }
 frames++;if(now-fpsAt>=1000){fps=Math.round(frames*1000/(now-fpsAt));frames=0;fpsAt=now;}
 requestAnimationFrame(frame);
}
function selfTests(){
 const clock={tick:0};let s=L.setup(clock,['a']);const go=a=>{s=L.applyAction(s,'a',a,clock);};
 const checks={};
 checks.selectionGate={pass:!L.validateAction(s,'a',{type:'pet',part:'paw'},clock)};
 go({type:'select',cat:'mousse',coat:2});go({type:'start'});checks.breedAndCoat={pass:s.cat==='mousse'&&s.coat===2&&s.phase==='playing'};
 for(const part of L.parts){clock.tick+=20;go({type:'pet',part});}
 checks.uniqueReactions={pass:s.score===5&&s.count===5&&s.bond===60};
 go({type:'pet',part:'tail'});checks.debounce={pass:s.count===5};
 for(let i=0;i<15;i++){clock.tick+=20;go({type:'pet',part:'head'});}
 checks.relaxedProgress={pass:s.bond===100&&s.seen.length===5&&!L.isGameOver(s).over};
 go({type:'change'});checks.reselection={pass:s.phase==='select'&&s.cat==='mousse'};
 if(loaded&&!isModel()&&!isFilmed()){
   const hits=['head','chin','back','paw','tail'].map(part=>[part,rig.hit(...rig.position(part))?.part]);
   checks.silhouette={pass:!rig.hit(.01,.01)&&hits.every(([wanted,actual])=>wanted===actual),detail:JSON.stringify(hits)};
 }
 return checks;
}
window.__omGame={getState:()=>({...state,phase:loaded?state.phase:'loading',ready:loaded,loadError}),getStats:()=>({fps,tick:ctx.tick,entities:1,motion:rig.motion.sample?{clip:rig.motion.sample.part,amount:rig.motion.sample.amount}:null}),sendAction:a=>{
 if(a.type==='start')return start(false);if(a.type==='change')return change();if(a.type==='select')return select(a.cat,a.coat);if(a.type==='pet')return pet(a.part,a.side);
},runSelfTests:selfTests};
async function boot(){
 updateSound();
 await readSave();
 const params=new URLSearchParams(location.search),requested=params.get('cat');
 const id=L.cats.includes(requested)?requested:saved.cat;
 await select(id,saved.coats[id],false);
 sdk()?.lifecycle?.firstFrameReady?.();sdk()?.lifecycle?.ready?.();
 if(params.has('autostart'))start(false);
}
void boot();requestAnimationFrame(frame);
