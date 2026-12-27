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
    planet: 'my-tiny-planet.gardens.v1',
    modu: 'modu-v1',
    blade: 'bamboo-blade-v1'
  }
  const reactions = ['head','ear','cheek','nose','chin','back','belly','paw','tail','bell','purr','knead']
  const positive = (n,max) => Number.isInteger(n) && n > 0 && n <= max
  function progress(game, state) {
    if (!state || typeof state !== 'object') return ''
    if (game === 'modu' || game === 'blade') {
      if (!Array.isArray(state.stages) || state.stages.length !== 5) return ''
      const boat = game === 'modu'
      const cleared = state.stages.filter((s,i) => boat
        ? positive(s?.best, [3,3,4,3,3][i])
        : ['绝','甲','乙','丙'].includes(s?.grade) && Number.isFinite(s?.score) && s.score >= 0).length
      if (cleared === 5) return boat ? '五卷皆渡' : '五关尽破'
      return cleared ? '已过 ' + cleared + '/5 ' + (boat ? '卷' : '关') : ''
    }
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
  let timer, pendingAudio
  function reset() {
    window.clearTimeout(timer)
    if (pendingAudio) { endSound(pendingAudio); pendingAudio = null }
    timer = null
    shuffle.classList.remove('rolling')
    result.textContent = ''
    for (const card of cards) card.classList.remove('chosen')
  }
  function draw() {
    if (timer) return
    const winner = cards[Math.floor(Math.random() * cards.length)]
    pendingAudio = beginSound(winner)
    const open = () => {
      const audio = pendingAudio
      pendingAudio = null
      reset()
      showGame(winner,audio)
    }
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
  const filmAudio = dialog.querySelector('#filmAudio')
  const apple = /iPad|iPod|iPhone/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)
  let userMuted = false, fallbackMuted = false, generation = 0, previous = null
  function mediaSession(want) {
    if (!apple) return
    try {
      const a = navigator.audioSession
      if (!a) return
      if (want && (a.type === 'auto' || a.type === 'ambient')) {
        previous = a.type
        a.type = 'playback'
      } else if (!want && previous !== null) {
        if (a.type === 'playback') a.type = previous
        previous = null
      }
    } catch {}
  }
  // iOS can discard the start gesture on a full page navigation. Start the
  // audio device in that gesture and keep it alive for the same-origin game.
  // A direct link, modified click or reload always works independently.
  if (apple) {
    for (const icon of document.querySelectorAll('link[rel="icon"],link[rel="apple-touch-icon"]')) {
      // Keep icons relative to the hall when the visible URL changes.
      icon.setAttribute('href',new URL(icon.getAttribute('href'),document.baseURI).href)
    }
  }
  const homeTitle = document.title
  const homeURL = document.querySelector('link[rel=canonical]')
  const hallURL = homeURL.href
  const homeTheme = document.querySelector('meta[name=theme-color]')
  const skyColor = homeTheme.content
  const shelf = [...document.querySelectorAll('body > header, body > main, body > footer')]
  let screen = null
  function canEmbed(card) {
    return apple && window === window.top && location.protocol.startsWith('http') &&
      card.querySelector('.launch').origin === location.origin && !!history.pushState
  }
  function beginSound(card) {
    if (!canEmbed(card)) return null
    try {
      const value = localStorage.getItem(keys[card.dataset.game])
      const save = value && value.length < 1000000 && JSON.parse(value)
      if (save?.mute === true || save?.muted === true) return null
    } catch {}
    let ctx
    try {
      const Audio = window.AudioContext || window.webkitAudioContext
      if (!Audio) return null
      mediaSession(true)
      ctx = new Audio()
      ctx.resume()?.catch(() => {})
      const start = ctx.createBufferSource()
      start.buffer = ctx.createBuffer(1,1,ctx.sampleRate)
      start.connect(ctx.destination)
      start.onended = () => start.disconnect()
      start.start()
      return ctx
    } catch {
      endSound(ctx)
      return null
    }
  }
  function endSound(ctx) {
    // On WebKit a cancelled dice roll can race the initial resume. Closing
    // before the first audio frame leaves the device in the running state.
    function close() {
      try { if (ctx && ctx.state !== 'closed') ctx.close()?.catch(() => {}) } catch {}
    }
    if (ctx && ctx.currentTime === 0) setTimeout(close,120)
    else close()
    mediaSession(false)
  }
  function leaveGame() {
    if (!screen) return
    const { pane, audio, focus } = screen
    clearTimeout(screen.timer)
    screen = null
    pane.remove()
    endSound(audio)
    document.documentElement.classList.remove('in-game')
    for (const block of shelf) block.inert = false
    homeTheme.content = skyColor
    document.title = homeTitle
    homeURL.href = hallURL
    refresh()
    focus?.focus({preventScroll:true})
  }
  function showGame(card, audio, forward = false) {
    const link = card.querySelector('.launch')
    const url = link.href
    if (!canEmbed(card)) { location.assign(url); return }
    const name = card.querySelector('h2').textContent
    if (!forward) {
      try { history.pushState({ eigbitGame:card.dataset.game },'',url) }
      catch { endSound(audio); location.assign(url); return }
    }
    const pane = document.createElement('div')
    pane.className = 'game-screen'
    const loading = document.createElement('span')
    loading.setAttribute('role','status')
    const caption = document.createElement('span')
    const retry = document.createElement('button')
    const back = document.createElement('button')
    retry.type = back.type = 'button'
    retry.textContent = '重新连接'
    back.textContent = '回游戏厅'
    retry.hidden = back.hidden = true
    loading.className = 'opening'
    caption.textContent = '正在打开《' + name + '》'
    loading.append(caption,retry,back)
    const frame = document.createElement('iframe')
    frame.title = name
    frame.allow = 'autoplay; fullscreen'
    const source = new URL(url)
    source.searchParams.set('v','8')
    frame.src = source.href
    frame.style.visibility = 'hidden'
    screen = {pane, audio, focus:link}
    let available = audio
    function delay() {
      if (screen?.pane !== pane || !loading.isConnected) return
      caption.textContent = '连接较慢，可以再试一次'
      retry.hidden = back.hidden = false
    }
    retry.onclick = () => {
      clearTimeout(screen.timer)
      retry.hidden = back.hidden = true
      caption.textContent = '正在重新连接…'
      source.searchParams.set('retry',Date.now())
      screen.timer = setTimeout(delay,9000)
      try { frame.contentWindow.location.replace(source.href) }
      catch { frame.src = source.href }
    }
    back.onclick = () => history.back()
    screen.timer = setTimeout(delay,9000)
    frame.eigbitSound = {
      exit() { if (screen?.pane === pane) history.back() },
      take() {
        const ctx = available
        available = null
        return ctx && ctx.state !== 'closed' ? ctx : null
      },
      playback(on) {
        if (screen?.pane === pane) mediaSession(on)
      }
    }
    frame.addEventListener('load',() => {
      if (screen?.pane !== pane) return
      clearTimeout(screen.timer)
      const doc = frame.contentDocument
      if (!doc?.querySelector('canvas')) {
        delay()
        return
      }
      const theme = doc.querySelector('meta[name=theme-color]')?.content || skyColor
      homeTheme.content = theme
      pane.style.backgroundColor = theme
      frame.style.visibility = 'visible'
      loading.remove()
      frame.focus({preventScroll:true})
    })
    pane.append(loading,frame)
    for (const block of shelf) block.inert = true
    document.title = name
    homeURL.href = url
    document.documentElement.classList.add('in-game')
    document.body.append(pane)
  }
  document.addEventListener('click',event => {
    if (!apple || screen || !event.isTrusted || event.defaultPrevented || event.button !== 0 ||
        event.metaKey || event.shiftKey || event.altKey || event.ctrlKey) return
    const link = event.target.closest('a.launch, #cinema a.start')
    if (!link || link.target || link.hasAttribute('download')) return
    const card = cards.find(item => item.querySelector('.launch').href === link.href)
    if (!card || !canEmbed(card)) return
    event.preventDefault()
    if (dialog.open) { dialog.close(); stop() }
    showGame(card,beginSound(card))
  })
  window.addEventListener('popstate',event => {
    leaveGame()
    const card = cards.find(item => item.dataset.game === event.state?.eigbitGame)
    if (card && card.querySelector('.launch').href === location.href) showGame(card,null,true)
  })
  function filmLabel() {
    const start = player.paused && !player.currentTime && !player.muted
    const label = player.muted ? '打开声音' : start ? '有声播放' : '静音'
    filmAudio.querySelector('span').textContent = label
    filmAudio.setAttribute('aria-label',label === '静音' ? '预览静音' : label)
    filmAudio.classList.toggle('enable',player.muted || start)
  }
  function startFilm(muted, retryWhenReady = true) {
    const id = ++generation
    fallbackMuted = false
    player.muted = muted
    mediaSession(!muted)
    const current = () => generation === id && dialog.open && !document.hidden
    const denied = error => {
      if (!current() || error?.name === 'AbortError') return
      mediaSession(false)
      if (!muted && !player.error) {
        fallbackMuted = true
        player.muted = true
        // Keep the picture moving. Once the first frame is playing, retry
        // sound once at that position. Never undo a player's mute choice.
        try {
          player.play()?.then(() => {
            if (retryWhenReady && current() && fallbackMuted && !userMuted && !player.paused) {
              startFilm(false,false)
            }
          }).catch(filmLabel)
        } catch {}
      }
      filmLabel()
    }
    // Call play in the original preview tap, before awaiting metadata.
    try { player.play()?.catch(denied) } catch (e) { denied(e) }
    filmLabel()
  }
  function resumeFilmSound() {
    if (dialog.open && !document.hidden && fallbackMuted && !userMuted && !player.paused) {
      startFilm(false,false)
    }
  }
  document.addEventListener('WeixinJSBridgeReady',resumeFilmSound)
  dialog.querySelector('.film').addEventListener('touchend',event => {
    if (event.isTrusted && !event.target.closest('a,button')) resumeFilmSound()
  },{passive:true})
  filmAudio.addEventListener('click',() => {
    if (player.muted || (player.paused && !player.currentTime)) {
      userMuted = false
      startFilm(false)
    } else {
      generation++
      userMuted = true
      player.muted = true
      mediaSession(false)
      filmLabel()
    }
  })
  player.addEventListener('volumechange',() => {
    if (!dialog.open) return
    if (!player.muted) fallbackMuted = false
    if (!fallbackMuted) userMuted = player.muted
    mediaSession(!player.muted && !player.paused)
    filmLabel()
  })
  for (const type of ['play','playing','pause','ended']) {
    player.addEventListener(type,() => {
      if (!dialog.open) return
      mediaSession(!document.hidden && !player.muted && !player.paused)
      filmLabel()
    })
  }
  function stop() {
    generation++
    mediaSession(false)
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
    fallbackMuted = false
    player.muted = userMuted
    player.loop = !reduce.matches
    player.src = link.href
    player.preload = 'metadata'
    dialog.showModal()
    filmAudio.hidden = false
    if (reduce.matches) filmLabel()
    else startFilm(userMuted)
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
    dialog.addEventListener('close',() => { if (!dialog.open && player.hasAttribute('src')) stop() })
    player.addEventListener('error',() => {
      if (dialog.open && player.hasAttribute('src') && player.error) {
        mediaSession(false)
        filmAudio.hidden = true
        fallback.hidden = false
      }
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
    if (document.hidden) { generation++; player.pause(); mediaSession(false); reset() }
    else refresh()
  })
  refresh()
})()
