import { button, el, nameOf, portrait } from "../shared/dom.js";
import { bindPeek, burst, timeline } from "../shared/motion.js";

const titles = {
  lobby: "You’re seated", table: "Night and discussion", nominating: "Nominate 2 players",
  runoff: "Runoff", trial: "Trial", verdict: "Who hangs?", results: "Results", reveal: "Cards revealed",
};
const hold = "Hold to see your secret card";
const amount = (n, noun) => n + " " + noun + (n === 1 ? "" : "s");
const accused = (s, id) => s.accused?.some(a => a.id === id);
const winner = s => s.winner === "town" ? "Town wins" : "Mafia wins";
const panel = (...items) => el("div", "panel", ...items);

function art(name) {
  const img = el("img", name);
  img.src = "/art/" + name + ".png";
  img.alt = "";
  img.draggable = false;
  return img;
}

function rank(hand) {
  return el("span", hand.red ? "red" : "", hand.rank + hand.suit);
}

function peekCard(large, signal) {
  const back = el("span", "back", art("card-back"), el("span", "btn", hold + "."));
  const face = el("span", "face");
  face.setAttribute("aria-hidden", "true");
  const peek = el("button", "peek " + (large ? "large" : "compact"), back, face);
  back.setAttribute("aria-label", hold);
  const binding = bindPeek(peek);
  signal.addEventListener("abort", binding.dispose);
  window.addEventListener("pointerdown", event => {
    if (!event.isPrimary || !peek.contains(event.target)) binding.hide();
  }, { signal, capture: true });
  document.addEventListener("freeze", binding.hide, { signal });
  peek.addEventListener("touchstart", event => {
    if (event.touches.length > 1) binding.hide();
    if (event.cancelable) event.preventDefault();
  }, { signal, passive: false });
  peek.addEventListener("touchend", binding.hide, { signal });
  peek.addEventListener("touchcancel", binding.hide, { signal });

  function refresh(state, p) {
    const { card, partners } = p;
    const names = partners?.map(id => nameOf(state, id)).join(", ");
    face.replaceChildren(el("span", "secret", rank(card), el("span", card.role, card.title),
      names ? el("span", "partners", "Mafia partners · " + names) : null),
    el("span", "blurb", card.blurb));
  }
  return { peek, refresh };
}

function progress(s, submitted = false) {
  const suffix = submitted ? "" : " submitted";
  if (s.runoff) return `${s.runoff.picksIn}/${s.runoff.picksTotal}${suffix}`;
  if (s.phase === "nominating") return `${s.nomsIn}/${s.nomsTotal}${suffix}`;
  if (s.phase === "verdict") return `${s.votesIn}/${s.votersTotal} jury votes`;
  return "";
}

function status(s, m) {
  if (!s.round) return "Seated";
  if (!m.inRound) return "Watching";
  if (!m.alive) return "Dead";
  if (accused(s, m.id) && !s.verdict) return "Accused";
  if (progress(s)) return m.acted ? "Done" : "Deciding";
  return "Alive";
}

function rosterItem(s, m) {
  const label = status(s, m);
  return el("div", "panel " + label, el("span", "", m.name), el("small", "", label));
}

function poster(m, caption) {
  return el("div", "panel poster", portrait(m, "bust"), el("span", "", m.name), caption);
}

function ballot(box, s, actions, effects) {
  const { send } = actions;
  const count = s.runoff?.seats ?? 2;
  let picks = [];
  const grid = el("div", "choices");
  grid.setAttribute("role", "group");
  grid.setAttribute("aria-label", s.runoff ? "Pick " + count : titles.nominating);
  const confirm = button(s.runoff ? "Pick " + count : "Nominate", async () => {
    confirm.disabled = true;
    if (!await send(s.runoff ? "runoffPick" : "nominate", { picks })) paint();
  }, "btn primary");
  const others = el("div", "roll");
  box.append(grid, others, confirm);
  function paint() {
    for (const node of grid.children) node.setAttribute("aria-pressed", picks.includes(node.value));
    confirm.disabled = picks.length !== count;
  }
  function choose(id) {
    picks = picks.includes(id) ? picks.filter(p => p !== id) : [...picks, id].slice(-count);
    paint();
    effects.punch(confirm);
  }
  return (state, pool, rest, locked) => {
    picks = locked ? [] : picks.filter(id => pool.some(m => m.id === id));
    grid.hidden = !!locked;
    grid.classList.toggle("pair", !!state.runoff && pool.length <= 2);
    for (const node of [...grid.children]) {
      if (!pool.some(m => m.id === node.value)) node.remove();
    }
    for (const m of pool) {
      let node = [...grid.children].find(b => b.value === m.id);
      if (!node) {
        node = button(portrait(m, state.runoff ? "bust" : "seat"), () => choose(m.id));
        node.value = m.id;
        node.append(el("span", ""), el("small", ""));
        grid.append(node);
      }
      node.children[1].textContent = m.name;
      node.lastChild.textContent = status(state, m);
      node.setAttribute("aria-label", m.name);
      node.disabled = !!locked;
    }
    others.replaceChildren(...(locked ? state.members.filter(m => !m.isHost) : rest).map(m => rosterItem(state, m)));
    confirm.hidden = !!locked;
    paint();
  };
}

function trial(box, s, actions, live, effects) {
  const canVote = s.phase === "verdict" && live && !accused(s, actions.me.id);
  const votes = [];
  async function vote(id) {
    votes.forEach(b => b.disabled = true);
    if (!await actions.send("vote", { accusedId: id })) votes.forEach(b => b.disabled = false);
  }
  for (const { id, count } of s.accused) {
    const m = s.members.find(m => m.id === id);
    const submit = button("Vote", () => vote(id), "btn primary");
    votes.push(submit);
    const sheet = el("div", "panel wanted", portrait(m, "bust"), el("h2", "", m.name),
      el("p", "", amount(count, "nomination")), el("div", "btn", "Accused"), submit);
    box.append(sheet);
    if (actions.previous && actions.previous.phase !== s.phase && s.phase === "trial") {
      const sign = votes.length === 1 ? -1 : 1;
      effects.pose(sheet, [`translateX(${sign * 90}%) rotate(${sign * 16}deg)`, "rotate(4deg)", "none"],
        560, (votes.length - 1) * 235);
    }
  }
  return (state, p) => {
    votes.forEach((b, i) => {
      b.hidden = !canVote || !!p.votedFor;
      b.previousSibling.hidden = !b.hidden;
      const name = nameOf(state, state.accused[i].id);
      b.parentNode.querySelector("h2").textContent = name;
      b.setAttribute("aria-label", "Vote for " + name);
    });
  };
}

function reveal(s) {
  const cards = el("div", "revealed");
  for (const m of s.members) {
    if (!m.inRound) continue;
    const hand = s.allCards[m.id];
    cards.append(el("div", "panel", portrait(m, "bust"), el("span", "", m.name), rank(hand),
      el("small", hand.role, hand.title + " · " + status(s, m))));
  }
  return cards;
}

function describe(s, p, me) {
  const waiting = !me.inRound ? "Watching until the next deal." :
    !me.alive ? "You’re dead and can’t nominate or vote." : "";
  const onTrial = accused(s, me.id);
  switch (s.phase) {
    case "lobby": {
      const n = s.members.filter(m => !m.isHost).length;
      const limit = n < s.minPlayers ? "Need " + s.minPlayers + " plus the Mayor" :
        n > s.maxPlayers ? "Limit " + s.maxPlayers : "";
      return [amount(n, "player"), limit].filter(Boolean).join(" · ");
    }
    case "table": return waiting || "Follow the Mayor’s instructions.";
    case "nominating": return waiting || (p.nominated ? "Submitted · Waiting for others" :
      "The two most nominated players stand trial.");
    case "runoff": {
      const r = s.runoff;
      const pick = waiting || (p.runoffPick ? "Submitted · Waiting for others" :
        `Pick ${r.seats} from the tied players.`);
      return [r.locked.length ? nameOf(s, r.locked[0]) + " is accused." : "", pick,
        r.attempt > 1 ? "If all tie again, we draw at random." : ""].filter(Boolean).join(" ");
    }
    case "trial": return waiting || (onTrial ? "Give your defense." : "Listen to both defenses.");
    case "verdict": return waiting || (onTrial ? "The accused can’t vote." :
      p.votedFor ? "Voted · Waiting for the jury" : "Vote to hang one player.");
    case "results": return s.verdict.hung ? "Nobody hangs · Waiting for the Mayor" : waiting;
  }
}

function tally(s) {
  return s.accused.map(({ id }) => nameOf(s, id) + " " + amount(s.verdict.counts[id], "vote")).join(" · ");
}

function results(box, s) {
  const { condemnedId, counts, hung } = s.verdict;
  const pair = el("div", "pairing");
  for (const { id } of s.accused) {
    const m = s.members.find(m => m.id === id);
    const votes = amount(counts[id], "vote");
    if (hung || condemnedId === id) pair.append(poster(m, hung ? el("div", "btn", votes) : null));
  }
  box.append(pair);
  if (!hung) box.append(panel(tally(s)));
}

let view;
function build(root, s, p, actions, key) {
  view?.dispose();
  const life = new AbortController();
  const { signal } = life;
  const effects = timeline(root);
  function dispose() {
    effects.cancel();
    life.abort();
  }
  actions.signal.addEventListener("abort", dispose, { signal });
  const { me, offline, previous } = actions;
  const live = me.inRound && me.alive;
  const hanging = !offline && previous && previous.phase !== "results" && !previous.winner &&
    s.phase === "results" && s.winner && s.verdict.condemnedId;
  const phase = offline ? "offline" : s.phase === "reveal" ? "reveal" : s.winner && !hanging ? "win" : s.phase;
  let latest;
  if (hanging) {
    const timer = setTimeout(() => {
      const { state, secret, actions } = latest;
      view = build(root, state, secret, { ...actions, previous: state }, key);
    }, 3350);
    signal.addEventListener("abort", () => clearTimeout(timer));
  }
  const choosing = phase === "nominating" || phase === "runoff";
  const code = button(s.roomId, async () => {
    await actions.copyLink();
    code.textContent = "Copied";
    setTimeout(() => code.textContent = s.roomId, 1500);
  });
  code.setAttribute("aria-label", "Table " + s.roomId + ". Copy link");
  const name = el("span", "", me.name);
  const header = el("header", "panel", portrait(me), name,
    el("small", "", s.round ? "Round " + s.round : "Lobby"), code);
  const title = el("h1", "panel");
  const note = el("p", "panel");
  const box = el("section", "scene");
  const roll = el("div", "roll");
  title.tabIndex = -1;
  note.setAttribute("role", "status");
  root.className = "player";
  root.dataset.phase = phase;
  root.replaceChildren(header, title, note, box, roll);
  if (s.round && !offline) {
    const leave = button("Leave", actions.leave);
    root.append(leave);
  }
  const large = phase === "table";
  const hand = p.card && !["offline", "reveal", "win"].includes(phase) ?
    peekCard(large, signal) : null;
  const choose = choosing && live && ballot(box, s, actions, effects);
  const voting = ["trial", "verdict"].includes(phase) && trial(box, s, actions, live, effects);
  if (phase === "lobby") box.append(poster(me), panel(), button("Rename", actions.rename), button("Leave", actions.leave));
  if (phase === "offline") box.append(art("waiting"), panel("Your seat is saved"), panel("Last seen · " + (progress(s) || titles[s.phase])));
  if (phase === "win") {
    const result = el("h1", "panel", winner(s));
    result.tabIndex = -1;
    box.append(art("badge"), result);
    if (s.verdict?.condemnedId) {
      box.append(panel(nameOf(s, s.verdict.condemnedId) + " hangs", el("p", "", tally(s))));
    }
    box.append(panel("Waiting for the Mayor to reveal cards"));
  }
  if (phase === "results") results(box, s);
  if (hand) box.append(hand.peek);
  if (phase === "table" && !hand) box.append(poster(me));
  if (phase === "reveal") box.append(panel("Waiting for the next deal"));

  function update(state, secret, a) {
    if (hanging) latest = { state, secret, actions: a };
    name.textContent = a.me.name;
    header.classList.toggle("long", a.me.name.length > 10);
    let heading = titles[phase];
    let message = describe(state, secret, a.me);
    if (phase === "offline") {
      heading = "Connection lost";
      message = "Reconnecting to table " + state.roomId + "…";
    } else if (phase === "win" || phase === "reveal") {
      heading = phase === "win" ? "" : state.winner ? winner(state) : titles.reveal;
      if (phase === "reveal") {
        box.querySelector(".revealed")?.remove();
        box.prepend(reveal(state));
      }
      message = "";
    } else {
      if (phase === "lobby") {
        box.firstChild.lastChild.textContent = a.me.name;
        box.children[1].textContent = state.hasMayor ? "Waiting for the Mayor to deal" : "Waiting for a Mayor";
      }
      if (phase === "nominating" && secret.nominated) heading = "Nominations";
      if (phase === "results") heading = state.verdict.hung ? "Hung jury" : nameOf(state, state.verdict.condemnedId) + " hangs";
      if (phase === "runoff") heading = state.runoff.attempt > 1 ? "Still tied" : state.runoff.candidates.length + " tied";
      if (phase === "nominating" && !live) heading = "Waiting for nominations";
      if (state.drawnByLot && voting) message += " A random draw broke the tie.";
      const submitted = choosing && (state.runoff ? secret.runoffPick : secret.nominated);
      const count = progress(state, submitted);
      message = [count, message].filter(Boolean).join(" · ");
    }
    title.hidden = !heading;
    title.textContent = heading;
    note.hidden = !message;
    if (note.textContent !== message) note.textContent = message;
    if (hand) hand.refresh(state, secret);
    if (voting) voting(state, secret);
    const players = state.members.filter(m => !m.isHost);
    if (choose) {
      const pool = players.filter(m => m.inRound && m.alive && m.id !== me.id &&
        (!state.runoff || state.runoff.candidates.includes(m.id)));
      choose(state, pool, players.filter(m => !pool.includes(m)), state.runoff ? secret.runoffPick : secret.nominated);
    }
    roll.hidden = !!choose || phase === "reveal";
    if (!roll.hidden) roll.replaceChildren(...players.map(m => rosterItem(state, m)));
    if (!offline && a.previous && progress(state) !== progress(a.previous)) effects.punch(note);
  }
  update(s, p, actions);
  if (previous && !offline) {
    (title.hidden ? box.children[1] : title).focus({ preventScroll: true });
    window.scrollTo(0, 0);
    if (phase === "reveal" && previous.phase !== phase) {
      for (const [i, card] of [...box.firstChild.children].entries()) {
        effects.pose(card, ["rotateY(-88deg)", "rotateY(5deg)", "none"], 280, i * 55);
      }
    } else if (phase === "win") {
      effects.enter(box.children[1], s.winner);
      burst(effects, box.firstChild, 260);
    } else if (large && hand && s.round !== previous.round) {
      effects.pose(hand.peek.querySelector(".card-back"),
        ["translateY(-165%) rotate(-32deg)", "translateY(4%) rotate(4deg)", "none"], 510, 115);
    } else if (phase !== previous.phase) effects.enter(title, phase);
  }
  return { key, update, dispose, signal, effects };
}

export function render(root, s, p, actions) {
  const { me } = actions;
  const key = JSON.stringify([s.roomId, me.id, me.alive, me.inRound, s.round, s.phase, s.winner,
    s.runoff?.attempt, s.runoff?.candidates, s.accused, actions.offline]);
  if (actions.previous && view?.key === key && !view.signal.aborted) {
    view.effects.cancel();
    view.update(s, p, actions);
  } else view = build(root, s, p, actions, key);
}
