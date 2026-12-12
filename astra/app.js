'use strict';
const $ = id => document.getElementById(id);
const paths = {
  shuffle:'<path d="M3 6h2c6 0 8 12 14 12h2m-3-3 3 3-3 3M3 18h2c2.2 0 3.8-1.6 5.1-3.2M14 9c1.6-2 3-3 5-3h2m-3-3 3 3-3 3"/>',
  arrow:'<path d="M5 19 19 5M6 5h13v13"/>',
  search:'<circle cx="10.7" cy="10.7" r="7.7"/><path d="m16.6 16.6 5 5"/>',
  lang:'<path d="M2 5h12M8 2v3m4 0C11 11 8 15 3 18M5 9c1.4 2.6 3.5 5 6 6.5M12 22l5-13 5 13m-8.7-4h7.4"/>',
  prev:'<path d="m15 5-7 7 7 7"/>', next:'<path d="m9 5 7 7-7 7"/>',
  down:'<path d="m5 9 7 7 7-7"/>', up:'<path d="M12 21V3M5 10l7-7 7 7"/>',
  bookmark:'<path d="M5 4.8A1.8 1.8 0 0 1 6.8 3h10.4A1.8 1.8 0 0 1 19 4.8V21l-7-4.6L5 21z"/>',
  copy:'<rect x="8.7" y="8.7" width="12" height="12" rx="2.1"/><path d="M15.3 5.6V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v8.3a2 2 0 0 0 2 2h.6"/>',
  grid:'<g fill="currentColor" stroke="none"><rect x="2" y="2" width="8.5" height="8.5" rx="1.2"/><rect x="13.5" y="2" width="8.5" height="8.5" rx="1.2"/><rect x="2" y="13.5" width="8.5" height="8.5" rx="1.2"/><rect x="13.5" y="13.5" width="8.5" height="8.5" rx="1.2"/></g>',
  rows:'<path d="M3 5h2m4 0h12M3 12h2m4 0h12M3 19h2m4 0h12" stroke-width="2.2"/>',
  close:'<path d="M5 5l14 14M5 19 19 5"/>',check:'<path d="m4 12 5 5L20 6"/>',
  play:'<path d="M6 4v16l14-8z" stroke-linejoin="round" fill="currentColor"/>'
};
const icon = name => `<svg aria-hidden="true" class="i-${name}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${paths[name]}</svg>`;
const get = key => {try{return JSON.parse(localStorage.getItem('astra3d.'+key))}catch{return null}};
const put = (key,value) => {try{localStorage.setItem('astra3d.'+key,JSON.stringify(value));return true}catch{return false}};
const selected = new Set((Array.isArray(get('saved'))?get('saved'):[]).filter(id=>CASES.some(c=>c.id===id)));
const assetCache = new Map();
function mediaPath(file){
  if (!window.INLINE_ASSETS) return 'assets/'+file;
  if (!assetCache.has(file)) {
    const [type,data]=window.INLINE_ASSETS[file];
    let bytes;
    if(Uint8Array.fromBase64) bytes=Uint8Array.fromBase64(data);
    else {
      const binary=atob(data);
      bytes=new Uint8Array(binary.length);
      for(let i=0;i<binary.length;i++) bytes[i]=binary.charCodeAt(i);
    }
    assetCache.set(file,URL.createObjectURL(new Blob([bytes],{type})));
  }
  return assetCache.get(file);
}
const deployed=document.documentElement.hasAttribute('data-pages');
const caseURL = c => deployed ? '/astra/'+c.id+'/' : '#'+c.id;
const list=$('gallery'), dialog=$('detail'), query=$('query');
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
let lang=get('language')===1?1:0, mode=get('mode')==='rows'?'rows':'grid', kind='all', onlySaved=false;
let browseOrder=CASES.slice(), featureIndex=0;
const highlights=['rain-ride','guizang-isle','eclipse'].map(id=>CASES.find(c=>c.id===id));
let active, promptLang, results=[], navigable=[], lastFocus, shownPreview, previewTimer, toastTimer;
const t=(zh,en)=>lang?en:zh;
const categories={all:['全部','All'],scene:['3D 场景','3D scenes'],game:['互动游戏','Games'],tool:['创意工具','Tools'],film:['动画短片','Films']};
const link=(href,text)=>`<a href="${href}" rel="noopener noreferrer" target="_blank">${text}</a>`;
const label=(element,text)=>{element.setAttribute('aria-label',text);element.title=text};
const pressed=(el,state)=>el.setAttribute('aria-pressed',String(state));
const buttonIcon=(el,name,text)=>{el.innerHTML=icon(name);label(el,text)};
const txtURL = text=>text.trim().toLowerCase().normalize('NFKC');
const index=new Map(CASES.map(c=>[c.id,txtURL([c.id,c.author,...c.title,...c.intro,...c.prompts,...categories[c.cat]].join(' '))]));
const archivedVideo=c=>!c.live&&c.ref.includes('skillry.dev');
const destination=c=>c.live || (archivedVideo(c)?c.ref:c.source);
const actionText=c=>c.live?t('体验原作','Try demo'):t('完整演示','Full video');
function showFeature(delta=0){
  featureIndex=(featureIndex+delta+highlights.length)%highlights.length;
  const c=highlights[featureIndex];
  $('heroImg').src=mediaPath(c.image);
  $('feature').dataset.hero=c.id;
  $('featureLabel').textContent=t('GPT-6.3 Astra 精选','GPT-6.3 Astra picks');
  $('heroImg').alt=c.title[lang];
  $('featureName').textContent=c.title[lang];
  $('featureLine').textContent=c.intro[lang];
  $('featureOpen').innerHTML=t('查看提示词','View prompt')+icon('next');
  buttonIcon($('featurePrev'),'prev',t('上一件精选作品','Previous pick'));
  buttonIcon($('featureNext'),'next',t('下一件精选作品','Next pick'));
}
$('featurePrev').onclick=()=>showFeature(-1);
$('featureNext').onclick=()=>showFeature(1);
$('featureOpen').onclick=()=>openDetail(highlights[featureIndex]);
$('shuffle').onclick=()=>{
  if(results.length<2)return;
  // Swap visible entries only. A single cycle moves every result to a new position.
  const changed=results.slice();
  for(let i=changed.length-1;i>0;i--){
    const j=Math.floor(Math.random()*i);
    [changed[i],changed[j]]=[changed[j],changed[i]];
  }
  const members=new Set(results);
  let cursor=0;
  browseOrder=browseOrder.map(c=>members.has(c)?changed[cursor++]:c);
  refresh();
  notify(t('已打乱顺序','Order shuffled'));
};
function header(){
  showFeature();
  $('shuffle').innerHTML=icon('shuffle')+'<span>'+t('打乱顺序','Shuffle')+'</span>';
  label($('shuffle'),t('打乱顺序','Shuffle works'));
  document.documentElement.lang=lang?'en':'zh-CN';
  $('brandText').textContent=t('提示词库','Prompts');
  $('heading').textContent=t('GPT-6.3 Astra 3D 案例','GPT-6.3 Astra 3D Gallery');
  document.title=deployed?t('GPT-6.3 Astra 3D 提示词库｜24 个游戏、场景与动画案例','GPT-6.3 Astra 3D Gallery | 24 bilingual prompts'):$('heading').textContent+' · Astra '+$('brandText').textContent;
  $('date').textContent=t('更新于 2026 年 12 月 12 日','Updated Dec 12, 2026');
  $('langBtn').innerHTML=icon('lang')+t('中文','EN')+icon('down');
  $('langBtn').setAttribute('aria-label',t('切换语言','Language'));
  document.querySelectorAll('[data-lang]').forEach(el=>pressed(el,Number(el.dataset.lang)===lang));
  buttonIcon($('searchToggle'),'search',t('搜索','Search'));
  $('searchIcon').innerHTML=icon('search');
  query.placeholder=t('搜索案例、作者或提示词','Search works, artists or prompts');
  query.setAttribute('aria-label',query.placeholder);
  buttonIcon($('clear'),'close',t('清空搜索','Clear search'));
  $('categories').setAttribute('aria-label',t('案例分类','Categories'));
  $('categories').innerHTML=Object.entries(categories).map(([id,names])=>`<button data-cat="${id}">${names[lang]}</button>`).join('');
  buttonIcon(document.querySelector('[data-mode="grid"]'),'grid',t('网格视图','Grid view'));
  buttonIcon(document.querySelector('[data-mode="rows"]'),'rows',t('提示词列表','Prompt list'));
  buttonIcon($('prev'),'prev',t('上一个案例','Previous case'));
  buttonIcon($('next'),'next',t('下一个案例','Next case'));
  buttonIcon($('close'),'close',t('关闭','Close'));
  $('top').innerHTML=t('回到顶部','Back to top')+icon('up');
  const credits=[link('https://threejs.cc/topic/gpt-6-3-astra/','Three.js'),link('https://skillry.dev/ai-videos/gpt-astra-6-3','Skillry'),link('https://developers.openai.com/showcase/','OpenAI Showcase')].join(t('、',', '));
  $('credits').innerHTML=t('案例与画面来自 '+credits+' 及原作者。提示词由本站根据公开资料改写。','Works and previews from '+credits+' and their creators. Prompts adapted for this collection.');
  refresh();
}
function savedUI(){
  $('saved').innerHTML=icon('bookmark')+'<span>'+t('我的收藏','Saved')+'</span>'+(selected.size?'<small>'+selected.size+'</small>':'');
  label($('saved'),t('我的收藏','Saved works'));
  pressed($('saved'),onlySaved);
}
function card(c,i){
  const saved=selected.has(c.id), favText=saved?t('取消收藏','Unsave'):t('收藏','Save');
  const name=c.title[lang], copyText=t('复制提示词','Copy prompt');
  return `<article class="work" data-id="${c.id}">
    <div class="media">
      <img width="768" height="432" ${i<6?'loading="eager"':'loading="lazy"'} src="${mediaPath(c.image)}" alt="${name}" decoding="async">
      <a class="visit" target="_blank" rel="noopener noreferrer" href="${destination(c)}" title="${actionText(c)}" aria-label="${name} · ${actionText(c)}">${icon('arrow')}</a>
    </div>
    <div class="description">
      <div class="title-bar">
        <h3><a class="open" href="${caseURL(c)}" aria-label="${t('查看提示词','View prompt')} · ${name}">${name}</a></h3>
        <div class="quick">
          <button class="icon-btn duplicate" aria-label="${copyText} · ${name}" data-tip="${copyText}">${icon('copy')}</button>
          <button class="icon-btn fav" aria-label="${favText} · ${name}" data-tip="${favText}" aria-pressed="${saved}">${icon('bookmark')}</button>
        </div>
      </div>
      <div class="byline"><span>${categories[c.cat][lang]}</span><span>${c.author}</span></div>
      <p>${c.intro[lang]}</p>
      <div class="excerpt">${t('提示词','Prompt')}　${c.prompts[lang]}</div>
    </div>
  </article>`;
}
function refresh(){
  clearPreview();
  savedUI();
  const words=txtURL(query.value).split(/\s+/).filter(Boolean);
  $('clear').hidden=query.value.length===0;$('slash').hidden=!$('clear').hidden;
  results=browseOrder.filter(c=>(!onlySaved||selected.has(c.id))&&(kind==='all'||kind===c.cat)&&words.every(w=>index.get(c.id).includes(w)));
  document.querySelectorAll('[data-mode]').forEach(btn=>pressed(btn,mode===btn.dataset.mode));
  const n=results.length;
  $('feature').hidden=onlySaved||words.length>0||kind!=='all'||mode!=='grid';
  $('shuffle').disabled=n<2;
  document.querySelectorAll('[data-cat]').forEach(el=>{
    const isCurrent=el.dataset.cat===kind;
    const base=categories[el.dataset.cat][lang];
    const short={scene:t('场景','3D'),game:t('游戏','Games'),tool:t('工具','Tools'),film:t('短片','Films')}[el.dataset.cat]||base;
    pressed(el,isCurrent);
    el.innerHTML='<span class="wide-cat">'+base+'</span><span class="compact-cat">'+short+'</span>'+(isCurrent?' '+n:'');
  });
  $('count').textContent=onlySaved?t('已收藏 '+n+' 个案例',n+' saved'):t('共 '+n+' 个案例',n+(n===1?' project':' projects'));
  list.classList.remove('static-gallery');
  list.classList.toggle('rows',mode==='rows');
  list.innerHTML=results.map(card).join('');
  $('blank').hidden=n!==0;
  if(!n){
    const empty=onlySaved&&selected.size===0;
    $('blankIcon').innerHTML=icon(empty?'bookmark':'search');
    $('blank').querySelector('h2').textContent=empty?t('还没有收藏的作品','No saved works yet'):t('没找到匹配的案例','No matching works');
    $('blank').querySelector('p').textContent=empty?t('打开喜欢的案例，点书签即可在这里看到。','Open a case and select its bookmark to save it here.'):t('试试其他关键词，或者查看全部作品。','Try a different keyword or clear your filters.');
    $('reset').textContent=t('查看全部作品','View all works');
  }
}
function clearPreview(){
  clearTimeout(previewTimer);
  if(shownPreview){shownPreview.pause();shownPreview.remove();shownPreview.removeAttribute('src');shownPreview.load();shownPreview=null}
}
function hoverPreview(work){
  clearPreview();
  if(dialog.open||reduce.matches||!matchMedia('(hover:hover)').matches)return;
  previewTimer=setTimeout(()=>{
    if(!work.matches(':hover')||dialog.open)return;
    const v=document.createElement('video');
    v.muted=true;v.loop=true;v.playsInline=true;v.setAttribute('aria-hidden','true');
    shownPreview=v;v.src=mediaPath(work.dataset.id+'.mp4');
    work.querySelector('.media').append(v);
    v.addEventListener('playing',()=>v.classList.add('playing'),{once:true});
    v.play().catch(()=>v.remove());
  },320);
}
list.addEventListener('pointerover',e=>{
  const work=e.target.closest('.work');
  if(e.pointerType==='mouse'&&work&&!work.contains(e.relatedTarget))hoverPreview(work);
});
list.addEventListener('pointerout',e=>{
  const work=e.target.closest('.work');
  if(work&&!work.contains(e.relatedTarget))clearPreview();
});
document.addEventListener('visibilitychange',()=>{if(document.hidden){clearPreview();$('clip').pause()}});
function notify(message,ok=true){
  const toast=dialog.open?$('dialogToast'):$('toast');
  hideNotices();
  toast.innerHTML=(ok?icon('check'):'')+message;
  toast.classList.add('visible');
  toastTimer=setTimeout(hideNotices,2100);
}
function hideNotices(){
  clearTimeout(toastTimer);
  for(const id of ['toast','dialogToast']){$(id).classList.remove('visible');$(id).textContent=''}
}
function toggleSave(c,control){
  const value=!selected.has(c.id);
  if(value)selected.add(c.id);else selected.delete(c.id);
  const persisted=put('saved',[...selected]);
  const text=value?t('取消收藏','Unsave'):t('收藏','Save');
  if(onlySaved&&!dialog.open)refresh();
  else{
    savedUI();
    const el=list.querySelector(`[data-id="${c.id}"] .fav`);
    if(el){pressed(el,value);el.dataset.tip=text;el.setAttribute('aria-label',text+' · '+c.title[lang])}
    if(dialog.open){pressed(control,value);label(control,text)}
  }
  notify(value?(persisted?t('已加入收藏','Saved'):t('已收藏，仅本次浏览有效','Saved for this session')):t('已取消收藏','Removed from saved'));
}
async function copyPrompt(c,language){
  const text=c.prompts[language];
  let copied=false;
  try{await navigator.clipboard.writeText(text);copied=true}catch{
    const el=document.createElement('textarea');
    el.value=text;el.style.cssText='position:fixed;top:0;left:0;width:1px;height:1px;opacity:0;font-size:16px';
    const focus=document.activeElement;
    (dialog.open?dialog:document.body).append(el);
    el.focus();el.select();el.setSelectionRange(0,text.length);
    try{copied=document.execCommand('copy')}catch{}
    el.remove();focus?.focus({preventScroll:true});
  }
  if(copied)notify(t('提示词已复制','Prompt copied'));
  else{
    if(!dialog.open)openDetail(c);
    const selection=window.getSelection();selection.removeAllRanges();selection.selectAllChildren($('prompt'));
    notify(t('已选中提示词，请手动复制','Prompt selected. Use Copy to finish.'),false);
  }
}
function renderPrompt(){
  $('prompt').textContent=active.prompts[promptLang];
  $('prompt').lang=promptLang?'en':'zh-CN';
  $('promptName').textContent=t('创作提示词','Creative prompt');
  $('copy').innerHTML=icon('copy')+t('复制提示词','Copy prompt');
  document.querySelectorAll('[data-prompt]').forEach(b=>pressed(b,+b.dataset.prompt===promptLang));
}
function renderDetail(){
  hideNotices();
  const c=active, official=!!c.quote, n=navigable.indexOf(c);
  $('position').textContent=(n+1)+' / '+navigable.length;
  $('prev').disabled=$('next').disabled=navigable.length<2;
  if(deployed){
    document.title=c.title[lang]+t('｜GPT-6.3 Astra 中英文提示词',' | GPT-6.3 Astra prompts');
    document.querySelector('link[rel="canonical"]').href=caseURL(c);
  }
  $('caseTitle').textContent=c.title[lang];
  $('caseIntro').textContent=c.intro[lang];
  $('author').textContent=c.author;
  const links=[link(c.source,(official?t('官方案例','Showcase'):t('发布原帖','Original post'))+icon('arrow'))];
  if(c.ref&&!archivedVideo(c))links.push(link(c.ref,t('收录来源','Catalog')+icon('arrow')));
  $('links').innerHTML=links.join('');
  $('source-note').innerHTML=official?t('根据官方提示词改写，','Adapted from the official brief. ')+link(c.source,t('查看原文','Read original'))+'<blockquote lang="en">“'+c.quote+'”</blockquote>':
    t('参考公开演示编写，包含新增的创作细节。','Written for this gallery from the public demo. The creator’s exact prompt was unavailable.');
  const saved=selected.has(c.id);
  buttonIcon($('saveDetail'),'bookmark',saved?t('取消收藏','Unsave'):t('收藏','Save'));pressed($('saveDetail'),saved);
  $('try').href=destination(c);$('try').innerHTML=actionText(c)+icon('arrow');
  const video=$('clip');
  video.pause();video.poster=mediaPath(c.image);video.src=mediaPath(c.id+'.mp4');video.muted=true;
  video.setAttribute('aria-label',c.title[lang]+t(' 预览片段',' preview'));
  if(!reduce.matches)video.play().catch(()=>{});
  renderPrompt();
  $('pane').scrollTop=0;
}
function openDetail(c,writeHash=true){
  clearPreview();
  lastFocus=document.activeElement;
  navigable=results.includes(c)?results.slice():CASES.slice();
  promptLang=lang;active=c;
  if(!dialog.open)dialog.showModal();
  if(writeHash)history.pushState({detail:true},'',caseURL(c));
  renderDetail();
}
function step(d){
  if(!dialog.open||navigable.length<2)return;
  active=navigable[(navigable.indexOf(active)+d+navigable.length)%navigable.length];
  history.replaceState(history.state,'',caseURL(active));
  renderDetail();
}
function finishDetail(){
  if(!dialog.open)return;
  const video=$('clip');video.pause();video.removeAttribute('src');video.load();
  dialog.close();hideNotices();
  if(deployed){
    document.title=t('GPT-6.3 Astra 3D 提示词库｜24 个游戏、场景与动画案例','GPT-6.3 Astra 3D Gallery | 24 bilingual prompts');
    document.querySelector('link[rel="canonical"]').href='/astra/';
  }
  if(onlySaved)refresh();
  if(lastFocus?.isConnected)lastFocus.focus({preventScroll:true});
  active=null;
}
function closeDetail(){
  if(history.state?.detail){history.back();return}
  history.replaceState(null,'',deployed?'/astra/':location.href.split('#')[0]);finishDetail();
}
function readHash(){
  const id=location.hash.slice(1)||(deployed?location.pathname.split('/')[2]:'');
  const item=CASES.find(c=>c.id===id);
  if(item)openDetail(item,false);else finishDetail();
}
function reset(){
  onlySaved=false;query.value='';kind='all';
  browseOrder=CASES.slice();showFeature(-featureIndex);$('categories').scrollLeft=0;refresh();window.scrollTo({top:0});
}
function closePicker(){
  $('picker').hidden=true;$('langBtn').setAttribute('aria-expanded','false');
}
function mobileSearch(open){
  document.querySelector('.header-in').classList.toggle('searching',open);
  $('searchToggle').setAttribute('aria-expanded',String(open));
  if(open)query.focus();
  else{query.value='';refresh()}
}
$('searchToggle').onclick=()=>mobileSearch($('searchToggle').getAttribute('aria-expanded')!=='true');
$('clear').onclick=()=>{query.value='';refresh();query.focus()};
query.oninput=refresh;
$('langBtn').onclick=()=>{
  $('picker').hidden=!$('picker').hidden;
  $('langBtn').setAttribute('aria-expanded',String(!$('picker').hidden));
};
document.addEventListener('click',e=>{if(!e.target.closest('.languages'))closePicker()});
$('picker').onclick=e=>{
  const el=e.target.closest('[data-lang]');if(!el)return;
  lang=+el.dataset.lang;put('language',lang);closePicker();header();$('langBtn').focus();
};
$('home').onclick=e=>{e.preventDefault();reset()};
$('reset').onclick=reset;
$('top').onclick=()=>window.scrollTo({top:0,behavior:reduce.matches?'instant':'smooth'});
$('saved').onclick=()=>{onlySaved=!onlySaved;kind='all';query.value='';$('categories').scrollLeft=0;refresh()};
$('categories').onclick=e=>{
  const category=e.target.closest('[data-cat]');
  if(!category)return;
  kind=category.dataset.cat;refresh();
  category.scrollIntoView({block:'nearest',inline:'nearest'});
};
$('layouts').onclick=e=>{
  const el=e.target.closest('[data-mode]');if(!el)return;
  mode=el.dataset.mode;put('mode',mode);refresh();
};
list.onclick=e=>{
  const work=e.target.closest('.work');
  if(!work||e.target.closest('.visit'))return;
  if(e.target.closest('.open')){
    if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
    e.preventDefault();
  }
  const c=CASES.find(item=>item.id===work.dataset.id);
  if(e.target.closest('.fav'))toggleSave(c,e.target.closest('.fav'));
  else if(e.target.closest('.duplicate'))copyPrompt(c,lang);
  else openDetail(c);
};
$('next').onclick=()=>step(1);$('prev').onclick=()=>step(-1);
$('saveDetail').onclick=()=>toggleSave(active,$('saveDetail'));
$('copy').onclick=()=>copyPrompt(active,promptLang);
document.querySelectorAll('[data-prompt]').forEach(b=>b.onclick=()=>{promptLang=+b.dataset.prompt;renderPrompt()});
$('close').onclick=closeDetail;
dialog.oncancel=e=>{e.preventDefault();closeDetail()};
dialog.onclick=e=>{
  if(e.target!==dialog)return;
  const box=dialog.getBoundingClientRect();
  if(e.clientX<box.left||e.clientX>box.right||e.clientY<box.top||e.clientY>box.bottom)closeDetail();
};
window.addEventListener(deployed?'popstate':'hashchange',readHash);
document.addEventListener('keydown',e=>{
  if(e.isComposing||e.metaKey||e.ctrlKey||e.altKey)return;
  if(dialog.open){
    if(e.target!==$('clip')&&!window.getSelection()?.toString()&&['ArrowLeft','ArrowRight'].includes(e.key)){
      e.preventDefault();step(e.key==='ArrowLeft'?-1:1);
    }
  }else if(e.key==='Escape'){
    if(!$('picker').hidden){closePicker();$('langBtn').focus()}
    else if(e.target===query){mobileSearch(false);query.blur()}
  }else if(e.key==='/'&&e.target!==query){
    e.preventDefault();mobileSearch(true);
  }
});
header();readHash();
