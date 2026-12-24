// Apply these effects after rendering the authoritative DOM. Cancel to settle.
export function timeline(root, speed = 1) {
  const media = matchMedia('(prefers-reduced-motion: reduce)')
  const active = new Set()
  const pending = new Set()
  function cancel() {
    active.forEach((a) => a.cancel())
    pending.forEach(clearTimeout)
    active.clear()
    pending.clear()
  }
  function cue(name, at = 0) {
    const id = setTimeout(
      () => {
        pending.delete(id)
        root.dispatchEvent(
          new CustomEvent('saloon', { bubbles: true, detail: { name } }),
        )
      },
      media.matches ? Math.min(at, 60) : at / speed,
    )
    pending.add(id)
  }
  function play(el, frames, ms, delay = 0, easing = 'ease-out') {
    if (!el) return
    if (media.matches) {
      frames = [{ opacity: 0.45 }, { opacity: 1 }]
      ms = 100
      delay = 0
    }
    const a = el.animate(frames, {
      duration: media.matches ? ms : ms / speed,
      delay: delay / speed,
      easing,
      fill: 'backwards',
    })
    active.add(a)
    a.onfinish = a.oncancel = () => active.delete(a)
    return a
  }
  function pose(el, transforms, ...args) {
    return play(
      el,
      transforms.map((transform) => ({ transform })),
      ...args,
    )
  }
  function punch(el, delay = 0) {
    pose(
      el,
      ['scale(.85)', 'scale(1.22) rotate(-4deg)', 'scale(.97)', 'none'],
      195,
      delay,
    )
  }
  function enter(el, name) {
    play(
      el,
      [
        { opacity: 0, transform: 'translateY(28%) scale(.74) rotate(-6deg)' },
        {
          opacity: 1,
          transform: 'translateY(-4%) scale(1.05) rotate(1deg)',
          offset: 0.55,
        },
        { transform: 'none' },
      ],
      620,
    )
    cue(name, 240)
  }
  return { cancel, cue, play, pose, punch, enter, reduced: media.matches }
}

// No 3D backfaces. Both sides are always right-reading, including in WebKit.
export function bindPeek(button, speed = 1) {
  const life = new AbortController()
  const t = timeline(button, speed)
  const back = button.querySelector('.back')
  const face = button.querySelector('.face')
  let held = null
  function hide() {
    if (held === null) return
    held = null
    button.classList.remove('held')
    const returning =
      face.style.visibility === 'visible'
        ? 'scaleX(.42) rotate(5deg)'
        : getComputedStyle(back).transform
    face.style.visibility = 'hidden'
    face.setAttribute('aria-hidden', 'true')
    back.style.visibility = 'visible'
    t.cancel()
    t.pose(back, [returning, 'scaleX(1.04)', 'none'], 155)
    t.cue('peek-hide')
  }
  function hold(id) {
    if (held !== null || document.hidden) return
    held = id
    button.classList.add('held')
    t.cancel()
    const turn = t.pose(
      back,
      ['none', 'perspective(500px) rotateY(-86deg) scale(1.08)'],
      84,
      0,
      'ease-in',
    )
    turn.finished.then(
      () => {
        if (held !== id) return
        back.style.visibility = 'hidden'
        face.style.visibility = 'visible'
        face.setAttribute('aria-hidden', 'false')
        t.pose(
          face,
          [
            'perspective(500px) rotateY(86deg)',
            'scale(1.065) rotate(3deg)',
            'none',
          ],
          153,
        )
        t.cue('peek-open')
      },
      () => {},
    )
  }
  function on(target, type, fn) {
    target.addEventListener(type, fn, { signal: life.signal })
  }
  on(button, 'pointerdown', (e) => {
    if (e.button || !e.isPrimary) return
    button.setPointerCapture(e.pointerId)
    hold(e.pointerId)
  })
  on(button, 'keydown', (e) => {
    if ([' ', 'Enter'].includes(e.key)) {
      e.preventDefault()
      if (!e.repeat) hold('key')
    }
  })
  on(window, 'keyup', hide)
  on(button, 'lostpointercapture', hide)
  for (const event of [
    'pointerup',
    'pointercancel',
    'lostpointercapture',
    'blur',
    'pagehide',
  ])
    on(window, event, hide)
  on(button, 'blur', hide)
  on(document, 'visibilitychange', hide)
  on(button, 'contextmenu', (e) => e.preventDefault())
  return {
    hide,
    hold,
    dispose() {
      hide()
      t.cancel()
      life.abort()
    },
  }
}

export function deal(t, deck, cards, phone) {
  const d = deck.getBoundingClientRect()
  const width = deck.offsetWidth
  const widths = Array.from(cards, (el) => el.offsetWidth)
  const seats = Array.from(cards, (card) =>
    card.parentElement.getBoundingClientRect(),
  )
  cards.forEach((card, i) => {
    const r = seats[i]
    const x = d.x + d.width / 2 - r.x - r.width / 2
    const y = d.y + d.height / 2 - r.y - r.height / 2
    const delay = (450 * i) / Math.max(cards.length - 1, 1)
    t.play(
      card,
      [
        {
          opacity: 0,
          transform: `translate(${x}px,${y}px) scale(${width / widths[i]}) rotate(-17deg)`,
        },
        {
          opacity: 1,
          transform: `translate(${x * 0.58}px,${y * 0.96}px) scale(${Math.sqrt(width / widths[i])}) rotate(15deg)`,
          offset: 0.32,
        },
        { transform: 'scale(.88) rotate(-5deg)', offset: 0.78 },
        { transform: 'none' },
      ],
      380,
      delay,
      'linear',
    )
    t.cue('card-landed', delay + 296)
  })
  t.pose(deck, ['none', 'rotate(-5deg)', 'rotate(4deg)', 'none'], 650)
  t.pose(
    phone,
    [
      'translateY(-165%) rotate(-32deg)',
      'translateY(4%) rotate(4deg)',
      'rotate(-2deg)',
      'none',
    ],
    510,
    115,
  )
  t.cue('hand-received', 330)
}

export function flipAll(t, cards) {
  const ordered = [...cards].sort(
    (a, b) => a.matches('.mafia') - b.matches('.mafia'),
  )
  ordered.forEach((card, i) => {
    const last = card.matches('.mafia')
    const at = 110 + i * Math.min(185, 1950 / ordered.length) + (last ? 480 : 0)
    const back = card.querySelector('.back')
    const face = card.querySelector('.face')
    if (!t.reduced) {
      t.play(
        back,
        [
          { opacity: 1, transform: 'none' },
          { opacity: 1, transform: 'rotateY(88deg)' },
        ],
        130,
        at,
        'ease-in',
      )
      t.play(
        face,
        [
          { opacity: 0, transform: 'rotateY(-88deg)' },
          { opacity: 1, offset: 0.04 },
          { transform: 'none' },
        ],
        150,
        at + 130,
      )
      t.pose(
        card,
        ['none', 'translateY(-5%) scale(1.055)', 'scale(.96)', 'none'],
        410,
        at,
      )
      if (last)
        t.pose(
          card,
          ['none', 'rotate(-5deg)', 'rotate(4deg)', 'none'],
          380,
          at - 380,
        )
    } else t.play(face, [], 100)
    if (last) burst(t, card, at + 170, '#ff693e')
    t.cue(last ? 'mafia-revealed' : 'card-turned', at + 150)
  })
}

export function sentence(t, poster, stamp) {
  t.pose(
    poster.parentNode,
    ['none', 'scale(1.04)', 'none'],
    1360,
    0,
    'ease-in-out',
  )
  t.play(
    poster,
    [
      { transform: 'none', offset: 0 },
      { transform: 'translateY(9%) rotate(-13deg)', offset: 0.17 },
      { transform: 'rotate(8deg)', offset: 0.43 },
      { transform: 'rotate(-4deg)', offset: 0.67 },
      { transform: 'rotate(2deg)', offset: 0.86 },
      { transform: 'none' },
    ],
    1050,
    1000,
    'linear',
  )
  t.play(
    stamp,
    [
      { opacity: 0, transform: 'scale(2.2)' },
      { opacity: 1, transform: 'scale(.9)', offset: 0.58 },
      { transform: 'none' },
    ],
    325,
    990,
  )
  t.cue('verdict-drum', 120)
  burst(t, poster, 1150)
  t.cue('verdict-hit', 1180)
}

// A tiny transparent pixel layer. No work between bursts.
export function burst(t, anchor, delay, color = '#ffce66') {
  if (t.reduced) return
  const screen = anchor.closest('.screen')
  const box = screen.getBoundingClientRect()
  const r = anchor.getBoundingClientRect()
  const canvas = document.createElement('canvas')
  canvas.width = 320
  canvas.height = Math.round((320 * box.height) / box.width)
  const ctx = canvas.getContext('2d')
  const x = ((r.left + r.width / 2 - box.left) * 320) / box.width
  const y = ((r.top + r.height / 2 - box.top) * 320) / box.width
  const radius = Math.min(44, (0.55 * r.width * 320) / box.width)
  screen.querySelector('article').append(canvas)
  const a = t.play(
    canvas,
    [
      { opacity: 0 },
      { opacity: 1, offset: 0.06 },
      { opacity: 1, offset: 0.65 },
      { opacity: 0 },
    ],
    440,
    delay,
  )
  function frame() {
    if (!a.effect || a.playState === 'idle' || a.playState === 'finished') {
      canvas.remove()
      return
    }
    const p = a.effect.getComputedTiming().progress
    if (p > 0) {
      ctx.clearRect(0, 0, canvas.width, canvas.height)
      for (let i = 0; i < 22; i++) {
        const angle = i * 2.4
        const d = radius + ((i % 5) + 3) * 5 * (1 - (1 - p) ** 3)
        ctx.fillStyle = i % 3 ? color : '#fff8ce'
        ctx.fillRect(
          Math.round(x + Math.cos(angle) * d),
          Math.round(y + Math.sin(angle) * d * 0.68 + p * p * 16),
          2 + (i % 3),
          2,
        )
      }
    }
    requestAnimationFrame(frame)
  }
  frame()
}
