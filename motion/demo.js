import { burst, timeline, bindPeek, deal, flipAll, sentence } from './motion.js'

const $ = (s) => document.querySelector(s)
const tv = $('#tv article'),
  phone = $('#phone article')
const names =
  'Dot Clem Pearl Nell Otis Wyatt Hank June Kit Rose Bo Walt Roy Eve Lee Finn Max Bea Art Wes Gus Lou Cal Moe May Jo Ty Ben Doc Kay'.split(
    ' ',
  )
const steps = {
  lobby: 'Lobby',
  join: 'Join',
  deal: 'Deal',
  peek: 'Peek',
  night: 'Night',
  death: 'Night death',
  point: 'Point fingers',
  lock: 'Lock two',
  runoff: 'Runoff',
  trial: 'Trial',
  vote: 'Vote',
  cast: 'Cast chip',
  hung: 'Hung jury',
  verdict: 'Verdict',
  town: 'Town wins',
  mafia: 'Mafia wins',
  reveal: 'Reveal',
  lost: 'Lost signal',
  back: 'Reconnect',
}
const script = [
  'lobby',
  'join',
  'deal',
  'peek',
  'night',
  'death',
  'point',
  'lock',
  'runoff',
  'trial',
  'vote',
  'cast',
  'hung',
  'vote',
  'cast',
  'verdict',
  'town',
  'reveal',
]
const dwell = {
  join: 850,
  deal: 1400,
  peek: 1650,
  trial: 2050,
  verdict: 2900,
  reveal: 3650,
}
let stage,
  t,
  peek,
  timer,
  picks = [],
  count,
  playing = false,
  alternate = false,
  ballot = 1
const speed = () => ($('#slow').checked ? 0.25 : 1)
const img = (name, cls = '') =>
  `<img alt="" class="${cls}" src="art/${name}.png">`
const portrait = (i, type = 'outlaw') =>
  img(type + '-' + names[i % 8].toLowerCase())
const title = (text, sub) =>
  `<div class="sign"><div class="headline">${text}</div><div class="tag">${sub}</div></div>`
const hand = (big) =>
  `<button class="hand ${big ? 'big' : ''}" aria-label="Hold to peek"><span class="sway"><span class="back"></span><span class="face" aria-hidden="true">K ♥<small>Sheriff</small></span></span><span>Your card<small>Hold to peek</small></span></button>`
function posters(mobile, voting, winner) {
  return [1, 2].map(
    (
      i,
    ) => `<div class="poster">${mobile ? '' : `<span>${names[i]}</span>`}${portrait(i, 'bust')}
    <div>${mobile ? `<span>${names[i]}</span>` : ''}<small>${winner ? winner[i - 1] + ' votes' : (i === 1 ? '3' : '2') + ' fingers pointed'}</small>
    ${mobile && voting ? `<button data-vote="${i}">Guilty</button>` : ''}</div>
    ${winner && stage === 'verdict' && i === 1 ? '<div class="stamp">HANGED</div>' : ''}</div>`,
  )
}
function wall() {
  const cols = count <= 8 ? 4 : Math.ceil(Math.sqrt(count * 2.2))
  const rows = Math.ceil(count / cols)
  const height = Math.min(43 / rows - 1, 113 / cols - 1.5)

  return `<div class="wall" style="--height:${height}cqw;--width:${height * 0.76}cqw;font-size:${height * 0.19}cqw">${names
    .slice(0, count)
    .map((name, i) => {
      const mafia = [alternate ? 2 : 1, 7, 10]
        .slice(0, count < 9 ? 1 : count < 13 ? 2 : 3)
        .includes(i)
      const j = i
      const face = mafia
        ? 'A ' + (i === 7 ? '♣' : i === 10 ? '♦' : '♠')
        : i === 0
          ? 'K ♥'
          : i === 3
            ? 'A ♥'
            : 2 + (j % 9) + ' ' + ['♣', '♦', '♥', '♠'][Math.floor(j / 9)]
      return `<div class="tile ${mafia ? 'mafia' : ''}"><div><div class="face">${face}<small>${mafia ? 'Mafia' : i === 0 ? 'Sheriff' : i === 3 ? 'Angel' : 'Town'}</small></div><div class="back"></div></div><span>${portrait(i)} ${name}</span></div>`
    })
    .join('')}</div>`
}

function show(key, animate = true, voted = ballot) {
  peek?.dispose()
  t?.cancel()
  t = timeline(document.body, speed())
  if (key === 'lost' || key === 'back') {
    show(stage, false, ballot)
    const notice = document.createElement('div')
    notice.className = 'box signal'
    notice.textContent =
      key === 'lost' ? 'Signal lost · Reconnecting…' : 'Back online'
    phone.append(notice)
    t.punch(notice)
    t.cue('signal-' + key)
    if (key === 'back') setTimeout(() => notice.remove(), 1000)
    return
  }
  stage = key
  ballot = voted
  count = Math.max(4, Math.min(30, Math.trunc(+$('#size').value) || 7))
  if (key !== 'reveal') alternate = key === 'mafia'
  document
    .querySelectorAll('nav button')
    .forEach((b) => b.setAttribute('aria-current', b.dataset.key === key))
  const is = (...keys) => keys.includes(key)
  const lobby = is('lobby', 'join')
  const big = is('deal', 'peek', 'night', 'death', 'town', 'mafia', 'reveal')
  const jury = is('trial', 'vote', 'cast', 'hung', 'verdict')
  const voting = is('vote', 'cast')
  const pointing = is('point', 'lock', 'runoff')
  const died = !lobby && !is('deal', 'peek', 'night')
  const total = count - +died - (jury ? 2 : 0)
  const submitted = Math.min(total, Math.floor(total / 2) + +is('cast', 'lock'))
  const status = voting
    ? 'Votes in'
    : pointing
      ? 'Picks in'
      : lobby
        ? 'At the table'
        : is('reveal')
          ? 'All hands'
          : is('night', 'peek', 'deal', 'mafia')
            ? 'After sundown'
            : 'High noon'
  const chips =
    voting && total > 10
      ? img('chip', 'new')
      : voting
        ? `<span class="chips">${Array.from({ length: total }, (_, i) => img(i < submitted ? 'chip' : 'empty', i === submitted - 1 ? 'new' : '')).join('')}</span>`
        : ''
  const progress =
    voting || pointing ? `${submitted} / ${total}` : lobby ? count : ''
  const light = is('night', 'mafia', 'peek')
    ? 'moon'
    : is('death', 'point', 'lock', 'runoff', 'town')
      ? 'day'
      : 'dusk'
  for (const el of document.querySelectorAll('.screen')) {
    el.style.setProperty(
      '--fade',
      animate && !t.reduced ? 720 / speed() + 'ms' : '0s',
    )
    el.dataset.light = light
  }
  const roster = names
    .slice(0, count)
    .map((name, i) => {
      const dead =
        died && (i === count - 1 || (i === 1 && is('verdict', 'town', 'mafia')))
      const done =
        i === 0
          ? is('cast', 'lock')
          : i > (jury ? 2 : 0) && i <= Math.floor(total / 2) + (jury ? 2 : 0)
      const label = dead
        ? 'Dead'
        : lobby
          ? 'Ready'
          : voting
            ? done
              ? 'Voted'
              : 'Deciding'
            : pointing
              ? done
                ? 'Locked'
                : 'Picking'
              : 'Alive'
      return jury && [1, 2].includes(i)
        ? ''
        : `<div class="seat ${dead ? 'dead' : ''}">${portrait(i)}<span>${name}<small>${label}</small></span>${is('deal') ? '<div class="dealt"><div class="back"></div></div>' : ''}</div>`
    })
    .join('')
  const messages = {
    lobby: ['Mafia', 'Waiting for the mayor'],
    join: ['Mafia', 'Welcome, ' + names[count - 1]],

    deal: ['The deal', 'One card each'],
    peek: ['Lights out', 'Check your card'],
    night: ['Night falls', 'Close your eyes'],
    death: ['At dawn', names[count - 1] + ' didn’t make it'],
    point: ['Point fingers', 'Choose two suspects'],
    lock: ['Point fingers', 'Choose two suspects'],
    runoff: ['Tie break', 'One spot left'],
    trial: ['On trial', 'Make your case'],
    vote: ['Who hangs?', 'Vote on your phone'],
    cast: ['Who hangs?', 'Vote on your phone'],
    hung: ['Hung jury', 'Vote again'],
    verdict: ['Clem swings', 'Case closed'],
    town: ['Town wins', 'The street is safe'],
    mafia: ['Mafia wins', 'Outlaws own the town'],
    reveal: ['Showdown', 'All cards are up'],
  }
  const [headline, sub] = messages[key]
  const results = is('hung')
    ? [Math.floor(total / 2), Math.floor(total / 2)]
    : is('verdict')
      ? [Math.floor(total / 2) + 1, Math.ceil(total / 2) - 1]
      : null
  const [left, right] = posters(false, false, results)
  const center = jury
    ? left + '<div class="center">' + title(headline, sub) + '</div>' + right
    : (key === 'deal' ? '<div class="deck"></div>' : '') + title(headline, sub)
  tv.className = count > 20 ? 'dense crowd' : count > 8 ? 'crowd' : ''
  tv.style.setProperty(
    '--seat',
    96 /
      Math.min(
        count,
        count > 20 ? 10 : count > 8 ? Math.max(8, Math.ceil(count / 2)) : 8,
      ) -
      0.8 +
      'cqw',
  )
  tv.innerHTML = `<div class="rail"><div class="box">Round <b>1</b></div><div class="box">${status} ${chips}${progress ? `<b class="counter">${progress}</b>` : ''}</div><div class="box">Table <b>T9MB</b></div></div>
    ${is('reveal') ? wall() : `<div class="stage">${center}</div><div class="roster">${roster}</div>`}`
  const candidates = is('runoff')
    ? [2, 3, 4].filter((i) => i < count - 1)
    : names.slice(1, count - 1).map((_, i) => i + 1)
  picks = is('lock') ? [1, 2] : []
  const choices = pointing
    ? `<div class="pick">${candidates.map((i) => `<button data-pick="${i}">${portrait(i)}${names[i]}</button>`).join('')}</div><button class="lock">Lock in</button>`
    : jury
      ? posters(true, is('vote'), results).join('')
      : ''
  const hint = is('cast')
    ? 'Voted for ' + names[voted]
    : is('vote')
      ? 'Tap Guilty to cast your vote'
      : is('lock')
        ? 'Locked in'
        : sub
  phone.innerHTML = `<div class="rail"><div class="box">${portrait(0)} Dot <b>Round 1</b> ${progress || 'T9MB'}</div></div>
    <div class="stage"><div class="headline">${headline}</div><div class="tag">${hint}</div>${choices}</div>
    ${lobby ? `<div class="stage" style="top:42%"><div class="poster"><span>Dot</span>${portrait(0, 'bust')}<small>Ready</small></div></div>` : hand(big)}`
  if (!lobby) peek = bindPeek($('.hand'), speed())
  if (pointing) updateChoices()
  $('#tip').textContent = lobby
    ? 'Use the controls to jump to any moment.'
    : is('point', 'runoff')
      ? 'Pick suspects on the phone, then lock in.'
      : is('vote')
        ? 'Choose either Guilty button.'
        : 'Hold the card on the phone to peek. Release to hide.'
  if (!animate) return
  if (is('deal'))
    deal(t, $('.deck'), tv.querySelectorAll('.dealt .back'), $('.hand'))
  else if (is('reveal')) flipAll(t, tv.querySelectorAll('.tile'))
  else if (is('join', 'death')) {
    const el = $('.seat:last-child')
    t.pose(
      el,
      is('death')
        ? ['translateY(-18%) rotate(-8deg)', 'translateY(6%)', 'none']
        : ['scale(.2)', 'scale(1.12)', 'none'],
      235,
    )
    t.cue(key === 'join' ? 'player-joined' : 'night-death', 130)
    if (is('death')) t.enter($('.sign'), 'dawn')
    else t.punch($('.counter'))
  } else if (is('trial')) {
    tv.querySelectorAll('.poster').forEach((el, i) => {
      t.pose(
        el,
        [
          `translate(${i ? 140 : -140}%,-90%) rotate(${i ? 23 : -23}deg)`,
          'translateY(4%) rotate(6deg)',
          'rotate(-3deg)',
          'none',
        ],
        560,
        i * 235,
      )
      t.cue('poster-hit', 185 + i * 235)
    })
    t.enter($('.sign'), 'trial')
  } else if (is('verdict')) {
    sentence(t, $('.poster'), $('.stamp'))
    const suspense = document.createElement('div')
    suspense.className = 'suspense'
    suspense.textContent = '• • •'
    $('.center').append(suspense)
    t.play(
      suspense,
      [
        { opacity: 1, transform: 'scale(.65)' },
        { opacity: 1, transform: 'scale(1.15)', offset: 0.84 },
        { opacity: 0 },
      ],
      1020,
    )
    t.play($('#phone .stage'), [{ opacity: 0 }, { opacity: 1 }], 200, 1100)
    t.play(
      $('.sign'),
      [
        { opacity: 0, transform: 'scale(.64)' },
        { opacity: 1, transform: 'scale(1.14)' },
        { transform: 'none' },
      ],
      370,
      990,
    )
  } else if (is('cast', 'lock')) {
    t.pose(
      $('.new'),
      [
        'translateY(320%) rotate(-160deg) scale(2)',
        'translateY(-10%) rotate(6deg)',
        'none',
      ],
      230,
    )
    if (is('cast')) burst(t, $('.new') || $('.counter'), 105)
    t.punch($('.counter'), is('cast') ? 100 : 0)
    t.punch($('.seat'))
    t.punch($('#phone .tag'))
    t.cue(key === 'cast' ? 'chip-landed' : 'picks-locked', 115)
  } else {
    t.enter($('.sign'), key)
    if (is('town', 'mafia')) {
      burst(t, $('.sign'), 260, is('town') ? '#67fce4' : '#ff6254')
      tv.querySelectorAll('.seat:not(.dead)').forEach((el, i) =>
        t.punch(el, 250 + i * 12),
      )
    }
    if (is('hung'))
      tv.querySelectorAll('.poster').forEach((el, i) =>
        t.pose(
          el,
          ['none', 'rotate(' + (i ? 9 : -9) + 'deg)', 'rotate(2deg)', 'none'],
          600,
        ),
      )
  }
  if (!is('cast', 'lock', 'join', 'verdict'))
    t.play(
      $('#phone .stage'),
      [
        { opacity: 0, transform: 'translateY(5%)' },
        { opacity: 1, transform: 'none' },
      ],
      320,
    )
}

function updateChoices() {
  const locked = stage === 'lock'
  document.querySelectorAll('[data-pick]').forEach((b) => {
    b.classList.toggle('chosen', picks.includes(+b.dataset.pick))
    b.disabled = locked
  })
  $('.lock').disabled = locked || picks.length !== (stage === 'runoff' ? 1 : 2)
  $('.lock').textContent = locked ? 'Locked in' : 'Lock in'
}
function pick(i) {
  const max = stage === 'runoff' ? 1 : 2
  picks = picks.includes(i)
    ? picks.filter((n) => n !== i)
    : [...picks.slice(Math.max(0, picks.length - max + 1)), i]
  updateChoices()
  t.punch($(`[data-pick="${i}"]`))
  t.cue('finger-pointed')
}
function stop() {
  if (playing) {
    peek?.hide()
    $('.hand')?.classList.remove('demo-hold')
  }
  playing = false
  clearTimeout(timer)
  $('#round').textContent = '▶ Play whole round'
}
phone.addEventListener('click', (e) => {
  const b = e.target.closest('button')
  if (!b || b.matches('.hand')) return
  stop()
  if (b.dataset.vote) show('cast', true, +b.dataset.vote)
  if (b.dataset.pick) pick(+b.dataset.pick)
  if (b.matches('.lock')) show(stage === 'runoff' ? 'trial' : 'lock')
})
function run(i = 0) {
  if (i === script.length) return stop()
  playing = true
  $('#round').textContent = '■ Stop round'
  const key = script[i]
  show(key)
  const current = t
  function later(fn, ms) {
    setTimeout(() => {
      if (playing && current === t) fn()
    }, ms / speed())
  }
  if (key === 'peek') {
    later(() => {
      $('.hand').classList.add('demo-hold')
      peek.hold('demo')
    }, 250)
    later(() => {
      $('.hand').classList.remove('demo-hold')
      peek.hide()
    }, 1280)
  }
  if (key === 'point') {
    later(() => pick(1), 520)
    later(() => pick(2), 970)
  }
  timer = setTimeout(() => run(i + 1), (dwell[key] || 1550) / speed())
}
for (const [key, label] of Object.entries(steps)) {
  const b = document.createElement('button')
  b.textContent = label
  b.dataset.key = key
  b.onclick = () => {
    stop()
    show(key)
  }
  $('nav').append(b)
}
$('#round').onclick = () => {
  if (playing) {
    stop()
    peek?.hide()
  } else run()
}
$('#replay').onclick = () => {
  stop()
  show(stage)
}
$('#size').onchange = () => {
  stop()
  show(stage, false)
  $('#size').value = count
}
$('#slow').onchange = () => {
  stop()
  show(stage)
}
document.addEventListener('pointerdown', (e) => {
  if (e.target.closest('button:not(:disabled)')) t.cue('button-press')
})
document.addEventListener(
  'saloon',
  (e) => ($('output').textContent = e.detail.name),
)
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    stop()
    t.cancel()
  }
})
const saved = JSON.parse(sessionStorage.getItem('motion-preview') || '{}')
$('#size').value = saved.count || 7
alternate = saved.alternate
show(
  Object.hasOwn(steps, saved.stage) ? saved.stage : 'lobby',
  false,
  saved.voted,
)
window.addEventListener('pagehide', () =>
  sessionStorage.setItem(
    'motion-preview',
    JSON.stringify({ stage, count, alternate, voted: ballot }),
  ),
)
