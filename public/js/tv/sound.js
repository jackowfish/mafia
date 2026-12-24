const copy = { enable: "Turn on sound", mute: "Mute", unmute: "Unmute", volume: "Volume" };
const loops = {
  desert: 60, night: 60, nominations: 60, runoff: 40,
  sundown: 2016000 / 44100, reveal: 2565818 / 44100,
};
const themes = { lobby: "desert", table: "night", nominating: "nominations", runoff: "runoff", verdict: "sundown" };

export function music(state) {
  if (!state) return null;
  if (state.phase === "reveal") return "reveal";
  if (state.winner) return state.winner;
  if (state.verdict?.hung) return "hung";
  return themes[state.phase] ?? null;
}

function ready(state) {
  return state.hasMayor && state.members.filter(m => !m.isHost).length >= state.minPlayers;
}

export function cues(state, previous, opened = false) {
  if (!previous && opened && state.phase === "lobby") return { reset: true, line: "open" };
  if (!previous || previous.roomId !== state.roomId) return { reset: true };
  const changed = previous.phase !== state.phase || previous.round !== state.round;
  if (state.phase === "reveal") return changed ? { reset: true, line: "reveal" } : {};
  if (state.round === previous.round && (state.winner ?? null) !== (previous.winner ?? null)) {
    const cue = { reset: true };
    if (state.winner) cue.line = state.winner;
    if (changed && state.verdict?.condemnedId) cue.effect = "hang";
    return cue;
  }
  if (state.winner) return {};
  switch (state.phase) {
    case "lobby": {
      const joined = state.members.some(m => !m.isHost && !previous.members.some(p => p.id === m.id));
      if (ready(state) && !ready(previous)) return { line: "ready", effect: "join" };
      return joined ? { line: "join", effect: "join" } : {};
    }
    case "table":
      if (state.round > previous.round) return { reset: true, line: previous.round ? "again" : "deal", effect: "deal" };
      break;
    case "nominating":
      if (changed) return { reset: true, line: "nominate", effect: "open" };
      if (state.nomsIn > previous.nomsIn) return { effect: "point" };
      break;
    case "runoff": {
      const a = state.runoff, b = previous.runoff;
      if (changed || a.attempt !== b.attempt || a.candidates.join() !== b.candidates.join()) {
        const narrowed = !changed && a.candidates.length < b.candidates.length;
        if (a.attempt > 1 || narrowed) return { reset: true, line: "runoff", repeat: true };
        return { reset: true, line: "runoff" };
      }
      if (a.picksIn > b.picksIn) return { effect: "point" };
      break;
    }
    case "trial":
      if (changed) return { reset: true, line: "trial", effect: "trial" };
      break;
    case "verdict":
      if (changed) return { reset: true, line: "vote" };
      if (state.votesIn > previous.votesIn) return { effect: "vote" };
      break;
    case "results":
      if (changed && state.verdict.hung) return { reset: true, line: "tie", effect: "tie" };
      if (changed && state.verdict.condemnedId) return { reset: true, line: "hang", effect: "hang" };
  }
  return changed ? { reset: true } : {};
}

export function reminder(state) {
  if (state.winner) return;
  if (state.phase === "nominating" && state.nomsTotal - state.nomsIn === 1) return "waiting";
  if (state.phase === "verdict" && state.votersTotal - state.votesIn === 1) return "last";
}

const path = name => "/audio/" + name + ".mp3";
const voice = "/audio/voice/";
const cache = new Map();
const last = new Map();
let manifest, ctx, master, band, host;
let current, song, speech, effect, timer, reminded;
let openingUntil = 0;
let volume = 70, muted = false, hushed = false;

function fetchAudio(url, signal) {
  return fetch(url, { signal }).then(r => {
    if (!r.ok) throw new Error();
    return r.arrayBuffer();
  });
}

function clip(url) {
  if (!cache.has(url)) {
    const data = fetchAudio(url).then(bytes => ctx.decodeAudioData(bytes)).catch(() => {
      cache.delete(url);
    });
    cache.set(url, data);
    if (cache.size > 12) cache.delete(cache.keys().next().value);
  }
  return cache.get(url);
}

function play(buffer, output, start = 0, loop = 0) {
  const node = ctx.createBufferSource();
  node.buffer = buffer;
  node.connect(output);
  if (loop) {
    node.loop = true;
    node.loopStart = 0.25;
    node.loopEnd = 0.25 + loop;
  }
  node.start(start, loop ? 0.25 : 0);
  return node;
}

let decoding = Promise.resolve();
async function score(start = 0) {
  const name = hushed ? null : music(current);
  if (!ctx || name === song?.name) return;
  song?.controller.abort();
  song?.node?.stop();
  song = null;
  if (!name || muted || !volume) return;
  const request = song = { name, controller: new AbortController() };
  try {
    const bytes = await fetchAudio(path(name), request.controller.signal);
    await decoding;
    if (song !== request) return;
    decoding = ctx.decodeAudioData(bytes).catch(() => null);
    const buffer = await decoding;
    decoding = Promise.resolve();
    if (song !== request) return;
    if (buffer) request.node = play(buffer, band, start, loops[name]);
    else song = null;
  } catch {
    if (song === request) song = null;
  }
}

function duck(active) {
  band.gain.setTargetAtTime(active ? 0.12 : 0.43, ctx.currentTime, active ? 0.025 : 0.18);
}

function quiet() {
  clearTimeout(timer);
  timer = null;
  effect?.node?.stop();
  clearTimeout(speech?.timer);
  speech?.node?.stop();
  speech = effect = null;
  if (ctx) duck(false);
}

async function hit(name) {
  if (effect && (name === "join" || performance.now() - effect.at < 100)) return;
  effect?.node?.stop();
  const request = effect = { at: performance.now() };
  const deadline = performance.now() + 500;
  const buffer = await clip(path(name));
  if (effect !== request) return;
  if (!buffer || performance.now() > deadline || ctx.state !== "running") {
    effect = null;
    return;
  }
  request.node = play(buffer, master);
  request.node.onended = () => {
    if (effect === request) effect = null;
  };
}

export function hush(on) {
  hushed = on;
  if (on) quiet();
  score();
}

const isBrief = moment => ["deal", "again", "trial"].includes(moment);

export function chooseLine(lines, moment, previousId, repeat = false) {
  const eligible = lines.filter(line => line.moment === moment && line.id !== previousId
    && (!line.repeat || repeat) && (line.first || !isBrief(moment) || line.duration <= 2.5));
  if (!previousId) {
    const first = eligible.find(line => line.first);
    if (first) return first;
  }
  const short = eligible.filter(line => !line.first);
  return short[Math.floor(Math.random() * short.length)];
}

function previousLine(key) {
  try {
    return last.get(key) ?? sessionStorage.getItem(key);
  } catch {
    return last.get(key);
  }
}

async function speak(moment, start = 0, repeat = false) {
  if (speech && moment !== "ready") return;
  clearTimeout(speech?.timer);
  speech?.node?.stop();
  const request = speech = {};
  const key = "tv-line:" + current.roomId + ":" + moment;
  const asked = performance.now();
  const line = chooseLine(await manifest, moment, previousLine(key), repeat);
  const deadline = asked + (line?.first ? 2000 : isBrief(moment) ? 350 : 900);
  if (speech !== request) return;
  const buffer = line && await clip(voice + line.file);
  if (speech !== request) return;
  if (!buffer || performance.now() > deadline || ctx.state !== "running") {
    speech = null;
    duck(false);
    return;
  }

  function begin() {
    if (speech !== request) return;
    if (ctx.state !== "running") {
      speech = null;
      return;
    }
    duck(true);
    request.node = play(buffer, host);
    request.node.onended = () => {
      if (speech !== request) return;
      speech = null;
      duck(false);
    };
    last.set(key, line.id);
    try {
      sessionStorage.setItem(key, line.id);
    } catch { /* Keep history in memory. */ }
  }

  if (start > ctx.currentTime) request.timer = setTimeout(begin, (start - ctx.currentTime) * 1000);
  else begin();
}

export function sound(state, previous, event) {
  if (event) {
    if (event.detail.name === "signal-lost") quiet();
    return;
  }
  current = state;
  const cue = cues(state, previous, performance.now() < openingUntil);
  openingUntil = 0;
  if (cue.reset) {
    quiet();
    reminded = false;
  }
  const verdict = cue.effect === "hang" || cue.effect === "tie";
  // The screens name the hanged player for 3.35 seconds before the win.
  const wait = cue.effect === "hang" && state.winner ? 3.35 : 0.85;
  const start = verdict && ctx ? ctx.currentTime + wait : 0;
  score(start);
  if (hushed || muted || !volume || ctx?.state !== "running") return;
  if (cue.effect) hit(cue.effect);
  if (cue.line) speak(cue.line, start, cue.repeat);
  const pending = reminder(state);
  if (!pending) {
    clearTimeout(timer);
    timer = null;
  } else if (!reminded && !timer && previous && (cue.reset || !reminder(previous))) {
    timer = setTimeout(() => {
      reminded = true;
      speak(pending);
    }, 8000);
  }
}

function controls() {
  const css = document.createElement("link");
  css.rel = "stylesheet";
  css.href = "/css/sound.css";
  document.head.append(css);
  const box = document.createElement("div");
  box.id = "tv-sound";
  const button = document.createElement("button");
  const slider = document.createElement("input");
  slider.type = "range";
  slider.setAttribute("aria-label", copy.volume);
  try {
    volume = Number(localStorage.getItem("tv-volume") ?? 70);
    muted = localStorage.getItem("tv-muted") === "true";
  } catch { /* Storage may be disabled. */ }
  slider.value = volume;
  volume = slider.valueAsNumber;
  box.append(button, slider);
  document.body.append(box);

  function refresh() {
    const active = ctx?.state === "running";
    slider.hidden = !active && !muted;
    button.textContent = muted || !volume ? copy.unmute : active ? copy.mute : copy.enable;
    if (muted || !volume || !active) quiet();
    if (master) master.gain.value = muted ? 0 : volume / 100;
    if (active) score();
  }

  function update() {
    try {
      localStorage.setItem("tv-volume", volume);
      localStorage.setItem("tv-muted", muted);
    } catch { /* Keep settings in memory. */ }
    if (!muted && volume) {
      if (!ctx) {
        try {
          ctx = new AudioContext();
        } catch {
          box.hidden = true;
          return;
        }
        master = ctx.createGain();
        master.connect(ctx.destination);
        band = ctx.createGain();
        band.gain.value = 0.43;
        band.connect(master);
        host = ctx.createGain();
        host.gain.value = 0.78;
        host.connect(master);
        ctx.onstatechange = refresh;
        for (const name of ["join", "deal", "open"]) clip(path(name));
      }
      ctx.resume().then(refresh, refresh);
    }
    refresh();
  }

  button.onclick = () => {
    muted = !muted && volume > 0 && ctx?.state === "running";
    if (!volume) slider.value = volume = 70;
    update();
  };
  slider.oninput = () => {
    volume = slider.valueAsNumber;
    muted = false;
    update();
  };
  refresh();
  manifest = fetch(voice + "manifest.json").then(r => r.json()).catch(() => []);
  if (!muted && !location.hash) {
    const first = document.createElement("link");
    first.rel = "preload";
    first.as = "fetch";
    first.crossOrigin = "anonymous";
    first.href = path("desert");
    document.head.append(first);
  }
  document.getElementById("open").addEventListener("click", () => {
    openingUntil = performance.now() + 2500;
  });
  document.getElementById("start").addEventListener("submit", () => { openingUntil = 0; });
  const tv = document.getElementById("tv");
  const note = document.getElementById("connNote");
  const observer = new MutationObserver(() => {
    if (tv.hidden || !note.hidden) {
      current = null;
      quiet();
      score();
    }
  });
  for (const el of [tv, note]) observer.observe(el, { attributeFilter: ["hidden"] });
}

if (typeof document !== "undefined" && window.AudioContext) controls();
