(() => {
  for (const b of document.querySelectorAll('[data-copy]')) {
    b.addEventListener('click',async () => {
      const text = document.getElementById(b.dataset.copy);
      const cn = b.dataset.copy === 'zh';
      clearTimeout(b.timer);
      try {
        await navigator.clipboard.writeText(text.textContent);
        b.textContent = cn ? '已复制' : 'Copied';
      } catch {
        const selection = window.getSelection();
        selection.removeAllRanges();
        selection.selectAllChildren(text);
        b.textContent = cn ? '已选中，请手动复制' : 'Selected. Copy manually';
      }
      b.timer = setTimeout(()=>{b.textContent=cn?'复制提示词':'Copy prompt'},2400);
    });
  }
  const save = document.getElementById('saveCase');
  const key='astra3d.saved';
  function refresh(change) {
    try {
      const saved = new Set(JSON.parse(localStorage.getItem(key)||'[]'));
      const id = save.dataset.id;
      if(change){
        if(saved.has(id))saved.delete(id);else saved.add(id);
        localStorage.setItem(key, JSON.stringify([...saved]));
      }
      save.setAttribute('aria-pressed',String(saved.has(id)));
      save.textContent=saved.has(id)?'已收藏':'收藏';
    } catch { save.hidden=true; }
  }
  refresh(false);
  save.onclick=()=>refresh(true);
  document.addEventListener('keydown',e=>{
    if(e.altKey || e.ctrlKey || e.metaKey || e.target.tagName==='VIDEO')return;
    if(e.key==='ArrowLeft')document.querySelector('[rel="prev"]').click();
    if(e.key==='ArrowRight')document.querySelector('[rel="next"]').click();
    if(e.key==='Escape')document.querySelector('.back-link').click();
  });
})();
