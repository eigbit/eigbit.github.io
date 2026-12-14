(() => {
  'use strict'
  const cards = [...document.querySelectorAll('.game')]
  const shuffle = document.querySelector('.shuffle')
  const result = document.querySelector('#choice')
  const reduce = matchMedia('(prefers-reduced-motion: reduce)')
  const dialog = document.querySelector('#cinema')
  const player = dialog.querySelector('video')
  const fallback = dialog.querySelector('.failed')
  const launch = dialog.querySelector('.start')
  const prompt = document.querySelector('#notice')
  const normal = prompt.textContent
  const keys = {
    momo: 'momo.nai-gai.v1',
    floe: 'bay.penguin.v1',
    paws: 'paws.danta.01',
    toast: 'bread.bakery03.v1',
    planet: 'my-tiny-planet.gardens.v1'
  }
  const reactions = ['head','ear','cheek','nose','chin','back','belly','paw','tail','bell','purr','knead']
  const positive = (n,max) => Number.isInteger(n) && n > 0 && n <= max
  function progress(game, state) {
    if (!state || typeof state !== 'object') return ''
    if (game === 'momo') {
      if (state.version !== 1 || !Array.isArray(state.stamps)) return ''
      const found = new Set(state.stamps)
      const total = reactions.filter(k => found.has(k)).length
      return total ? '摸摸册 ' + total + '/' + reactions.length : ''
    }
    if (game === 'planet') {
      if (state.version !== 1 || !Array.isArray(state.worlds) || state.worlds.length !== 3 ||
          !Number.isInteger(state.active) || state.active < 0 || state.active > 2) return ''
      const world = state.worlds[state.active]
      if (!Array.isArray(world?.items) || typeof world.name !== 'string') return ''
      const name = world.name.replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u202a-\u202e\u2066-\u2069]/g, '').trim()
      return [...name].slice(0,12).join('')
    }
    const count = game === 'paws' ? 16 : 12
    if (!Array.isArray(state.best) || state.best.length !== count) return ''
    const complete = state.best.filter((v,i) => {
      if (game === 'floe') return positive(v?.shots,1000000)
      if (game === 'paws') return positive(v,999999) && positive(state.stars?.[i],3)
      return positive(v,1e9)
    }).length
    if (complete === count) return '全部通关'
    if (complete) return '已过 ' + complete + '/' + count + ' 关'
    if (positive(state.level,count-1)) return '第 ' + (state.level+1) + ' 关'
    return ''
  }
  // Read the games' save slots. Never create, migrate or change them.
  function refresh() {
    let unavailable = false
    for (const card of cards) {
      const key = card.dataset.game
      let text = ''
      try {
        const value = localStorage.getItem(keys[key])
        if (value && value.length < 1000000) text = progress(key,JSON.parse(value))
      } catch (error) {
        if (!(error instanceof SyntaxError)) unavailable = true
      }
      const badge = card.querySelector('.save')
      badge.hidden = !text
      badge.querySelector('span').textContent = text
      card.querySelector('.start span').textContent = text ? '继续游戏' : '开始游戏'
    }
    prompt.textContent = unavailable ? '当前浏览器限制了存档访问' : normal
  }
  let timer
  function reset() {
    window.clearTimeout(timer)
    timer = null
    shuffle.classList.remove('rolling')
    result.textContent = ''
    for (const card of cards) card.classList.remove('chosen')
  }
  function draw() {
    if (timer) return
    const winner = cards[Math.floor(Math.random() * cards.length)]
    const open = () => location.assign(winner.querySelector('.launch').href)
    if (reduce.matches) return open()
    shuffle.classList.add('rolling')
    result.textContent = '抽到了' + winner.querySelector('h2').textContent
    winner.classList.add('chosen')
    timer = window.setTimeout(open,500)
  }
  shuffle.hidden = false
  shuffle.addEventListener('click',draw)
  document.querySelector('.rack').addEventListener('click',reset)
  document.addEventListener('keydown', event => { if (event.key === 'Escape') reset() })
  function stop() {
    player.pause()
    if (player.hasAttribute('src')) {
      player.removeAttribute('src')
      player.load()
    }
  }
  function preview(event) {
    if (event.ctrlKey || event.metaKey || event.altKey || event.shiftKey || event.button !== 0) return
    event.preventDefault()
    const link = event.currentTarget
    const card = link.closest('.game')
    const name = card.querySelector('h2').textContent
    dialog.className = card.dataset.game
    dialog.querySelector('h2').textContent = name
    dialog.querySelector('#guide').textContent = card.dataset.guide
    launch.href = card.querySelector('.launch').href
    launch.querySelector('span').textContent = card.querySelector('.start span').textContent
    fallback.hidden = true
    player.setAttribute('aria-label',name + '实机预览')
    player.muted = true
    player.loop = !reduce.matches
    player.src = link.href
    player.preload = 'metadata'
    dialog.showModal()
    if (!reduce.matches) player.play().catch(() => {})
  }
  if (typeof dialog.showModal === 'function') {
    for (const link of document.querySelectorAll('.preview')) {
      link.setAttribute('aria-haspopup','dialog')
      link.addEventListener('click',preview)
    }
    dialog.querySelector('.close').addEventListener('click',() => dialog.close())
    let outside = false
    dialog.addEventListener('pointerdown',e => { outside = e.target === dialog })
    dialog.addEventListener('click',e => { if (outside && e.target === dialog) dialog.close() })
    dialog.addEventListener('close',() => { if (!dialog.open) stop() })
    player.addEventListener('error',() => {
      if (dialog.open && player.hasAttribute('src') && player.error) fallback.hidden = false
    })
  }
  window.addEventListener('pagehide',() => {
    reset()
    if (dialog.open) dialog.close()
    stop()
  })
  window.addEventListener('pageshow',() => {reset(); refresh()})
  window.addEventListener('storage',e => {if (!e.key || Object.values(keys).includes(e.key)) refresh()})
  document.addEventListener('visibilitychange',() => {
    if (document.hidden) { player.pause(); reset() }
    else refresh()
  })
  refresh()
})()
