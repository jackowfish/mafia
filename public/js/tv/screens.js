import { button, el, nameOf, portrait } from "../shared/dom.js";
import { burst, deal, flipAll, sentence, timeline } from "../shared/motion.js";

// QR version 4-L, byte mode, one Reed-Solomon block, mask 0.
function joinCode(url) {
  const data = new TextEncoder().encode(url);
  if (data.length > 78) return null;
  const words = new Uint8Array(100);
  words[0] = 0x40 | data.length >> 4;
  words[1] = data.length << 4;
  data.forEach((byte, i) => {
    words[i + 1] |= byte >> 4;
    words[i + 2] = byte << 4;
  });
  for (let i = data.length + 2; i < 80; i++) words[i] = (i - data.length) % 2 ? 17 : 236;

  function multiply(a, b) {
    let product = 0;
    for (; b; b >>= 1) {
      if (b & 1) product ^= a;
      a = (a << 1) ^ (a & 128 ? 0x11d : 0);
    }
    return product;
  }
  const divisor = [1];
  for (let i = 0, root = 1; i < 20; i++, root = multiply(root, 2)) {
    divisor.push(0);
    for (let j = i + 1; j > 0; j--) divisor[j] ^= multiply(root, divisor[j - 1]);
  }
  const remainder = words.slice();
  for (let i = 0; i < 80; i++) {
    const factor = remainder[i];
    divisor.forEach((v, j) => { remainder[i + j] ^= multiply(v, factor); });
  }
  words.set(remainder.subarray(80), 80);

  const grid = Array.from({ length: 33 }, () => Array(33));
  for (let i = 0; i < 33; i++) grid[6][i] = grid[i][6] = !(i % 2);
  for (const [x, y] of [[3, 3], [29, 3], [3, 29], [26, 26]]) {
    const radius = x === 26 ? 2 : 4;
    for (let j = -radius; j <= radius; j++) {
      for (let i = -radius; i <= radius; i++) {
        const d = Math.max(Math.abs(i), Math.abs(j));
        if (grid[y + j]) grid[y + j][x + i] = radius === 2 ? d !== 1 : d !== 2 && d !== 4;
      }
    }
  }
  for (let i = 0; i < 15; i++) {
    const bit = (0x77c4 >> i) & 1;
    if (i < 8) grid[i < 6 ? i : i + 1][8] = grid[8][32 - i] = bit;
    else grid[8][i === 8 ? 7 : 14 - i] = grid[18 + i][8] = bit;
  }
  grid[25][8] = true;
  let index = 0;
  let up = true;
  for (let right = 32; right > 0; right -= 2) {
    if (right === 6) right--;
    for (let row = 0; row < 33; row++) {
      const y = up ? 32 - row : row;
      for (const x of [right, right - 1]) {
        if (grid[y][x] !== undefined) continue;
        const bit = (words[index >> 3] >> (7 - index % 8)) & 1;
        grid[y][x] = bit === (x + y) % 2;
        index++;
      }
    }
    up = !up;
  }
  const code = el("canvas", "qr");
  code.width = code.height = 41;
  code.setAttribute("aria-label", url);
  const ctx = code.getContext("2d");
  ctx.fillStyle = "#241831";
  grid.forEach((row, y) => row.forEach((dark, x) => {
    if (dark) ctx.fillRect(x + 4, y + 4, 1, 1);
  }));
  return code;
}

const box = (cls, ...children) => el("div", cls, ...children);
const sign = (...children) => box("sign", ...children);
const label = text => el("span", "label", text);
const count = (n, noun) => n + " " + noun + (n === 1 ? "" : "s");

function playerName(name) {
  const chars = Array.from(name);
  if (chars.length <= 8) return label(name);
  const node = el("span", "label long", label(chars.slice(0, -2).join("")), chars.slice(-2).join(""));
  node.title = name;
  return node;
}

function art(name, cls = "") {
  const img = el("img", cls);
  img.alt = "";
  img.src = "/art/" + name + ".png";
  return img;
}

function sceneOf(s) {
  if (s.phase === "reveal") return "reveal";
  if (s.winner) return s.winner;
  return s.verdict?.hung ? "hung" : s.phase;
}

function light(scene) {
  if (["table", "mafia"].includes(scene)) return "moon";
  if (["trial", "verdict", "results", "hung"].includes(scene)) return "dusk";
  return "day";
}

function progress(s, scene, n) {
  switch (scene) {
    case "lobby": {
      const players = count(n, "player");
      if (n < s.minPlayers) return players + " · Need " + s.minPlayers + " plus the Mayor";
      if (n > s.maxPlayers) return players + " · Limit " + s.maxPlayers;
      return players;
    }
    case "table": return s.mafiaCount + " Mafia dealt";
    case "nominating": return s.nomsIn + "/" + s.nomsTotal + " submitted";
    case "runoff": return "Runoff · " + s.runoff.picksIn + "/" + s.runoff.picksTotal + " submitted";
    case "trial": return "Trial";
    case "verdict": return s.votesIn + "/" + s.votersTotal + " jury votes";
    case "hung": return "Hung jury";
    case "results": return s.drawnByLot ? "A random draw broke the tie." : "Results";
    case "reveal": return "Cards revealed";
    default: return "Game over";
  }
}

function status(s, m, scene) {
  if (s.round && !m.inRound) return "Watching";
  if (!m.alive) return "Dead";
  if (scene === "lobby") return m.isBot ? "Bot" : "Seated";
  if (["trial", "verdict", "hung"].includes(scene) && s.accused.some(a => a.id === m.id)) return "Accused";
  if (["nominating", "runoff", "verdict"].includes(scene)) return m.acted ? "Done" : "Deciding";
  return "Alive";
}

function roster(s, players, scene) {
  const n = players.length;
  const seats = box(scene === "nominating" ? "seats nominations" : "seats");
  const large = scene === "nominating";
  const cols = large ? Math.max(4, Math.ceil(Math.sqrt(n * 2))) : Math.min(n, Math.max(8, Math.ceil(n / 2)));
  seats.style.setProperty("--cols", cols || 1);
  seats.style.setProperty("--rows", Math.ceil(n / cols) || 1);
  if (!large && n > 8) seats.classList.add("compact");
  for (const m of players) {
    const tag = status(s, m, scene);
    const seat = box(m.inRound || !s.round ? "seat" : "seat watching", large || n <= 8 ? portrait(m, large ? "bust" : "seat") : null,
      playerName(m.name), el("small", tag, tag));
    seat.dataset.id = m.id;
    seats.append(seat);
  }
  return seats;
}

function lobby(s, n) {
  const mayor = s.members.find(m => m.isHost);
  const hint = !mayor ? "Waiting for a Mayor" : n >= s.minPlayers && n <= s.maxPlayers
    ? "Waiting for the Mayor to deal" : "Mayor " + mayor.name;
  return box("lobby", box("welcome", sign(el("h1", "", "Mafia"), label("Join at " + location.host)),
    joinCode(location.origin + "/#" + s.roomId)), sign(label(hint)));
}

function poster(s, id, caption) {
  const m = s.members.find(member => member.id === id);
  return box("poster", playerName(nameOf(s, id)), m ? portrait(m, "bust") : box("portrait"), el("small", "", caption));
}

function showdown(s, scene) {
  const r = s.runoff;
  let title, hint, posters;
  if (r) {
    title = r.locked.length ? [playerName(nameOf(s, r.locked[0])), "+ who?"] : ["Runoff"];
    hint = "Pick " + r.seats;
    const names = r.candidates.map(id => nameOf(s, id)).join(" or ");
    if (r.candidates.length === 2 && names.length <= 26) hint += " from " + names;
    posters = r.candidates.map(id => poster(s, id, "Tied"));
  } else {
    posters = s.accused.map(({ id, count: n }) => poster(s, id,
      s.verdict ? count(s.verdict.counts[id], "vote") : count(n, "nomination")));
    if (scene === "hung") {
      const votes = s.verdict.counts[s.accused[0].id];
      title = [votes + " to " + votes, "Tie"];
      hint = "Nobody hangs";
    } else if (scene === "trial") {
      title = ["Each accused", "player speaks."];
      hint = null;
    } else {
      title = ["Who", "hangs?"];
      hint = "Vote on your phone";
    }
  }
  const center = box("center", el("h2", "", ...title.map(line => box("", line))), hint ? sign(hint) : null);
  const warning = r?.attempt > 1 ? sign("If all tie again, we draw at random.") : null;
  if (warning) center.append(warning);
  if (s.drawnByLot) center.append(sign("A random draw broke the tie."));
  if (posters.length === 2) return box("duel " + scene, posters[0], center, posters[1]);
  const group = box("group", ...posters);
  const cols = Math.ceil(Math.sqrt(posters.length * 3));
  group.style.setProperty("--cols", cols);
  group.style.setProperty("--rows", Math.ceil(posters.length / cols));
  return box("many", r.locked.length ? sign(...title, " · " + hint) : sign(hint), group, warning);
}

function results(s) {
  const { condemnedId, counts } = s.verdict;
  const tally = s.accused.map(({ id }) => box("tally", playerName(nameOf(s, id)), count(counts[id], "vote")));
  return box("results", box("swing", poster(s, condemnedId, count(counts[condemnedId], "vote"))),
    box("sentence", sign(playerName(nameOf(s, condemnedId)), "hangs"), sign(...tally)));
}

function reveal(s, players) {
  const wall = box(players.length <= 4 ? "wall short" : "wall");
  const cols = players.length <= 4 ? 2 : players.length <= 6 ? 3 : Math.ceil(Math.sqrt(players.length * 2));
  wall.style.setProperty("--cols", cols);
  wall.style.setProperty("--rows", Math.ceil(players.length / cols));
  for (const m of players) {
    const hand = s.allCards[m.id];
    const pip = el("span", hand.red ? "red" : "", hand.rank + hand.suit);
    const face = box("face", box("rank", pip, playerName(m.name)), portrait(m, "bust"),
      el("small", "", hand.title));
    face.setAttribute("aria-label", hand.title + " " + hand.rank + hand.suit + " " + m.name);
    const back = art("card-back", "back");
    back.alt = "Face down";
    wall.append(box("hand " + hand.role, back, face));
  }
  return wall;
}

function stage(s, players, scene) {
  switch (scene) {
    case "lobby": return lobby(s, players.length);
    case "table": return box("night", art("card-back", "deck"), el("h2", "", "Night and discussion"),
      art("silver", "star"), sign(label((s.members.find(m => m.isHost)?.name ?? "The Mayor") + " runs the night.")));
    case "nominating": return box("point", sign("Nominate 2 players"), sign("Choose two other living players on your phone and tap Nominate."));
    case "results": return results(s);
    case "mafia":
    case "town": return box("win " + scene, art(scene === "town" ? "badge" : "silver", "star"),
      sign(scene === "town" ? "Town wins" : "Mafia wins"), sign("The Mayor will reveal the cards"));
    case "reveal": return reveal(s, players);
    default: return showdown(s, scene);
  }
}

function board(s, scene) {
  const players = s.members.filter(m => !m.isHost && (scene !== "reveal" || m.inRound));
  const counter = sign(label(progress(s, scene, players.length)));
  if (scene === "verdict" && s.votersTotal <= 6) {
    counter.append(box("chips", ...Array.from({ length: s.votersTotal }, (_, i) =>
      i < s.votesIn ? art("chip", "paid") : art("empty"))));
  }
  const header = el("header", "", sign(s.round ? "Round " + s.round : "Lobby"), counter, sign("Table " + s.roomId));
  const seats = scene === "reveal" ? null : roster(s, players, scene);
  return box("board" + (players.length > 8 ? " large" : ""), header, stage(s, players, scene), seats);
}

function fadeOut(t, node, delay, duration = 100) {
  const animation = t.play(node, [{ opacity: 1 }, { opacity: 0 }], duration, delay);
  animation.finished.then(() => node.remove(), () => node.remove());
  return animation;
}

function impact(t, view, scene) {
  const title = view.querySelector(".win .sign");
  burst(t, title, 260);
  t.enter(title, scene);
  view.querySelectorAll(".seat").forEach((seat, i) => t.punch(seat, 200 + i * 30));
}

function changePhase(t, view, s, scene, previous) {
  const title = view.querySelector("header .sign:nth-child(2)");
  switch (scene) {
    case "table": {
      t.enter(view.querySelector("h2"), "night");
      if (s.round === previous.round || t.reduced) break;
      const cards = Array.from(view.querySelectorAll(".seat:not(.watching)"), seat => {
        const card = art("card-back", "dealt");
        seat.append(box("flight", card));
        return card;
      });
      deal(t, view.querySelector(".deck"), cards);
      cards.forEach(card => fadeOut(t, card.parentNode, 850, 170));
      break;
    }
    case "nominating":
      t.cue("dawn");
      t.enter(view.querySelector(".point .sign"), "point");
      break;
    case "trial":
    case "hung":
      view.querySelectorAll(".poster").forEach((poster, i) => {
        const side = i ? 1 : -1;
        if (scene === "hung") {
          t.pose(poster, ["none", "rotate(" + side * 15 + "deg)", "none"], 600);
        } else {
          t.pose(poster, ["translate(" + side * 140 + "%,-90%) rotate(" + side * 23 + "deg)",
            "translateY(4%) rotate(6deg)", "rotate(-3deg)", "none"], 560, i * 235);
          t.cue("poster-hit", 185 + i * 235);
        }
      });
      t.enter(view.querySelector("h2"), scene);
      break;
    case "reveal":
      flipAll(t, view.querySelectorAll(".hand"));
      break;
    case "town":
    case "mafia":
      impact(t, view, scene);
      break;
    case "verdict":
      t.enter(view.querySelector("h2"), "vote");
      break;
    default:
      t.enter(title, scene);
  }
}

function updateCount(t, view, s, previous) {
  const counter = view.querySelector("header .label");
  if (s.votesIn > previous.votesIn) {
    let chip = view.querySelectorAll(".paid")[s.votesIn - 1];
    if (!chip) {
      chip = art("chip", "flying");
      view.append(chip);
      fadeOut(t, chip, 230);
    }
    t.pose(chip, ["translateY(400%) rotate(-120deg) scale(2)", "translateY(-10%)", "none"], 230);
    t.punch(counter, 100);
    t.cue("chip-landed", 190);
  }
  if (s.nomsIn > previous.nomsIn || s.runoff?.picksIn > previous.runoff?.picksIn) {
    t.punch(counter);
    t.cue("picks-locked");
  }
  view.querySelectorAll(".seat").forEach(seat => {
    const before = previous.members.find(m => m.id === seat.dataset.id);
    if (!before && s.phase === "lobby") {
      t.pose(seat, ["scale(.2)", "scale(1.12)", "none"], 235);
      t.punch(counter);
      t.cue("player-joined", 130);
    } else if (before?.alive && seat.querySelector(".Dead")) {
      t.pose(seat, ["translateY(-18%) rotate(-8deg)", "translateY(6%)", "none"], 235);
      t.cue("night-death", 130);
    }
  });
}

function verdict(t, root, view, s, scene) {
  const final = scene !== "results";
  const result = final ? board(s, "results") : view;
  if (final) {
    root.append(result);
    result.classList.add("sunset");
    fadeOut(t, result, 3000, 350).finished.then(() => impact(t, view, scene), () => {});
  }
  sentence(t, result.querySelector(".poster"), result.querySelector(".sentence .sign"));
  if (!t.reduced) {
    const suspense = box("suspense dusk", sign("• • •"));
    root.append(suspense);
    t.pose(suspense.firstChild, ["scale(.65)", "scale(1.15)"], 1020);
    fadeOut(t, suspense, 915, 105);
  }
}

let effects;
export function render(root, state, secret, { previous, signal, exit }) {
  if (previous && JSON.stringify(previous) === JSON.stringify(state)) return;
  effects?.cancel();
  const scene = sceneOf(state);
  const view = board(state, scene);
  if (!root.firstChild) {
    root.append(button("Stop watching", () => exit(), "stop"));
    signal.addEventListener("abort", () => effects?.cancel(), { once: true });
  }
  root.querySelectorAll(":scope > :not(.stop)").forEach(node => node.remove());
  root.className = light(scene);
  root.append(view);
  if (!previous || !root.animate) return;

  const t = timeline(root);
  effects = t;
  const before = sceneOf(previous);
  if (state.phase === "results" && previous.phase !== "results" && !state.verdict.hung) {
    verdict(t, root, view, state, scene);
    return;
  }
  if (light(before) !== light(scene)) {
    const old = box("sky " + light(before));
    root.prepend(old);
    fadeOut(t, old, 0, 720);
  }
  const runoffChanged = state.runoff && (state.runoff.attempt !== previous.runoff?.attempt ||
    state.runoff.candidates.length !== previous.runoff?.candidates.length);
  if (scene !== before || state.round !== previous.round || runoffChanged) {
    changePhase(t, view, state, scene, previous);
  } else {
    updateCount(t, view, state, previous);
  }
}
