import { button, el, nameOf, portrait } from "../shared/dom.js";
import { timeline } from "../shared/motion.js";

const rules = [
  ["sheriffEnabled", "K♥", "Sheriff", "Checks one player each night."],
  ["angelEnabled", "A♥", "Angel", "Protects one player each night."],
];
const polls = {
  nominating: ["Nominations", "Close nominations", "closeNominations"],
  runoff: ["Runoff", "Close runoff", "closeRunoff"],
  verdict: ["Voting", "Close voting", "closeVote"],
};
const roles = { town: "Townsperson", angel: "Angel", sheriff: "Sheriff", mafia: "Mafia" };
const plural = (n, word) => n + " " + word + (n === 1 ? "" : "s");
const box = (style, ...items) => el("div", style, ...items);
const hint = text => el("p", "hint panel", text);
const heading = text => el("h2", "panel", text);
const badge = () => Object.assign(el("img", "badge"), { src: "/art/badge.png", alt: "" });
const primary = (label, click) => button(label, click, "btn advance");
const players = s => s.members.filter(m => !m.isHost);
const seated = s => players(s).filter(m => !s.round || m.inRound);
const member = (s, id) => s.members.find(m => m.id === id);

function limits(s) {
  const n = players(s).length;
  if (n < s.minPlayers) return "Need " + s.minPlayers + " plus the Mayor";
  if (n > s.maxPlayers) return "Limit " + s.maxPlayers;
  return "";
}

function cards(s, hands) {
  const grid = box("pairs hands");
  for (const m of seated(s)) {
    const hand = hands[m.id];
    if (!hand) continue;
    const rank = box(hand.red ? "red" : "", hand.rank + hand.suit);
    const status = roles[hand.role] + " · " + (m.alive ? "Alive" : "Dead");
    grid.append(box("paper panel", portrait(m, "bust"), box("", m.name, rank),
      box(hand.role === "mafia" ? "strip mafia" : "strip", status)));
  }
  return grid;
}

function roster(s) {
  return players(s).map(m => {
    const accused = s.accused?.some(a => a.id === m.id) || s.runoff?.locked.includes(m.id);
    let status = s.round ? "Alive" : "Seated";
    if (s.round && !m.inRound) status = "Watching";
    else if (!m.alive) status = "Dead";
    else if (accused && (s.phase !== "results" || s.verdict.hung) && (!s.runoff || m.acted)) status = "Accused";
    else if (polls[s.phase]) status = m.acted ? "Done" : "Deciding";
    return box("panel", m.name, box(status, status));
  });
}

function candidates(s, ids) {
  const grid = box("pairs candidates");
  for (const id of ids) {
    const m = member(s, id);
    if (m) grid.append(box("panel", portrait(m, "bust"), box("", m.name)));
  }
  return grid;
}

function poll(s) {
  const r = s.runoff;
  const count = s.nomsIn ?? r?.picksIn ?? s.votesIn;
  const total = s.nomsTotal ?? r?.picksTotal ?? s.votersTotal;
  const waiting = seated(s).filter(m => !m.acted);
  const info = count + "/" + total + (s.phase === "verdict" ? " jury votes" : " submitted");
  const content = [heading(polls[s.phase][0]), hint(r ? info + " · Living players pick " + r.seats + "." : info)];
  if (r) {
    if (r.attempt > 1) content.push(hint("Another full tie means a random draw."));
    content.push(candidates(s, r.candidates));

  } else if (s.accused) {
    content.push(candidates(s, s.accused.map(a => a.id)));
  } else {
    const chips = box("chips");
    for (let i = 0; i < total; i++) {
      const chip = el("img", "");
      chip.src = i < count ? "/art/chip.png" : "/art/empty.png";
      chip.alt = "";
      chips.append(chip);
    }
    content.push(box("waiting panel", chips, "Waiting for " + plural(total - count, "player")));
  }
  content.push(box("deciding panel", "Deciding · " + waiting.map(m => m.name).join(", ")));
  return { content, count };
}

function trial(s) {
  const posters = s.accused.map(({ id, count }) => {
    const m = member(s, id);
    return box("poster panel", portrait(m, "bust"),
      box("", el("h2", "", m.name), plural(count, "nomination"), hint("Accused")));
  });
  return [heading("Trial"), hint("Let both accused players speak, then open voting."),
    s.drawnByLot ? hint("Random draw broke the tie.") : null, ...posters].filter(Boolean);
}

function results(s, ballot) {
  const { condemnedId, hung, counts } = s.verdict;
  const title = hung ? "Hung jury" : nameOf(s, condemnedId) + " hangs";
  const rows = s.accused.map(({ id }) => {
    const voters = ballot && Object.keys(ballot).filter(v => ballot[v] === id).map(v => nameOf(s, v));
    const m = member(s, id);
    return box("tally panel", m && portrait(m), box("", el("h2", "", nameOf(s, id)),
      plural(counts[id], "vote"), voters && box("", voters.join(", "))));
  });
  return [heading(title), ballot ? hint("Private ballot") : null, ...rows,
    hung ? hint("Revote on the same two or open new nominations.") : null].filter(Boolean);
}

function mount(root, signal) {
  const effects = timeline(root);
  const identity = button("", menu, "identity");
  identity.setAttribute("aria-haspopup", "dialog");
  const code = button("", async () => {
    await actions.copyLink();
    code.textContent = "Copied";
    clearTimeout(copyTimer);
    copyTimer = setTimeout(() => { code.textContent = s.roomId; }, 1400);
  });
  code.setAttribute("aria-label", "Copy link");
  const header = el("header", "panel", identity, code);
  const body = box("board");
  const seats = box("pairs seats");
  const controls = box("controls");
  const footer = el("footer", "");
  const dialog = el("dialog", "stack");
  const count = Object.assign(el("input", ""), { type: "number", min: 1, max: 20, value: 6 });
  count.setAttribute("aria-label", "Bots to add");
  const bots = box("bots", count, button("Add bots", () => {
    if (count.reportValidity()) send("addBots", { count: count.value });
  }));
  count.required = true;
  root.className = "desk";
  root.replaceChildren(header, body, controls, footer, dialog);
  let s, secret, actions, page, phase, copyTimer, privacyTimer, removing;
  let pending = false;

  async function send(event, data) {
    if (pending) return;
    pending = true;
    try {
      await actions.send(event, data);
    } finally {
      pending = false;
    }
  }

  function close() {
    dialog.close();
    removing = null;
  }

  function modal(...items) {
    dialog.replaceChildren(...items, button("Cancel", close));
    if (!dialog.open) dialog.showModal();
  }

  function confirmAction(question, label, event, data, extra) {
    modal(...(extra ? [extra] : []), el("h2", "", question), primary(label, () => {
      close();
      send(event, data);
    }));
    dialog.lastChild.focus({ preventScroll: true });
  }

  function menu() {
    const items = [el("h2", "", actions.me.name), button("Copy link", () => { close(); code.click(); })];
    if (!s.round) items.push(button("Rename", () => { close(); actions.rename(); }));
    if (s.phase === "table" || s.phase === "reveal") {
      items.push(button("Roles", () => show("rules")));
    }
    if (s.phase === "table") items.push(button("Redeal", () =>
      confirmAction("Discard every card and deal again?", "Redeal", "deal")));
    if (s.round && s.phase !== "reveal") items.push(button("Reveal cards", reveal));
    items.push(button("Leave", actions.leave));
    modal(...items);
  }

  function reveal() {
    confirmAction("Show everyone’s cards to the table?", "Reveal cards", "reveal");
  }

  function show(next = "") {
    close();
    page = next;
    body.replaceChildren();
    controls.replaceChildren();
    footer.replaceChildren();
    paint();
    body.scrollTop = footer.scrollTop = 0;
    resetPrivacy();
  }

  function conceal() {
    if (["ledger", "note", "ballot"].includes(page)) show();
  }

  function resetPrivacy() {
    clearTimeout(privacyTimer);
    if (["ledger", "note", "ballot"].includes(page)) privacyTimer = setTimeout(conceal, 30000);
  }

  for (const event of ["pagehide", "blur", "offline", "visibilitychange"]) {
    window.addEventListener(event, conceal, { signal });
  }
  for (const event of ["pointerdown", "scroll", "keydown"]) {
    root.addEventListener(event, resetPrivacy, { signal, capture: true });
  }
  const offline = new MutationObserver(() => {
    if (!document.getElementById("connNote").hidden) conceal();
  });
  offline.observe(document.getElementById("connNote"), { attributes: true, attributeFilter: ["hidden"] });
  signal.addEventListener("abort", () => {
    offline.disconnect();
    clearTimeout(privacyTimer);
    clearTimeout(copyTimer);
    effects.cancel();
    close();
    screens.delete(root);
  });

  function updateSeats(lobby, live) {
    const list = lobby ? players(s) : seated(s);
    for (const node of [...seats.children]) {
      if (!list.some(m => m.id === node.dataset.id)) node.remove();
    }
    for (const m of list) {
      let seat = [...seats.children].find(node => node.dataset.id === m.id);
      if (!seat) {
        seat = button("", null, "btn seat");
        seat.dataset.id = m.id;
        seats.append(seat);
        if (live && !member(actions.previous, m.id)) effects.punch(seat);
      }
      const label = lobby ? "Remove" : m.alive ? "Mark dead" : "Revive";
      seat.replaceChildren(portrait(m), box("", m.name, box("verb", label)));
      seat.classList.toggle("lost", !m.alive);
      seat.setAttribute("aria-label", !lobby && m.alive ? "Mark " + m.name + " dead" : label + " " + m.name);
      seat.onclick = () => {
        const memberId = m.id;
        if (lobby) {
          removing = m.id;
          confirmAction("Remove " + m.name + " from the table?", "Remove", "dropMember", { memberId }, portrait(m, "bust"));
        } else send("setAlive", { memberId, alive: !m.alive });
      };
    }
  }

  function paint(live = false) {
    const lobby = !s.round;
    const win = s.phase !== "reveal" && s.winner;
    const sky = page === "ledger" || page === "note" || s.phase === "table" && !win ? "moon"
      : win === "mafia" || !win && ["trial", "verdict", "results"].includes(s.phase) ? "dusk" : "day";
    root.dataset.sky = sky;
    root.dataset.phase = page || (win ? "winner" : s.phase);
    identity.replaceChildren(badge(), box("", actions.me.name), box("office", "Mayor"));
    if (!copyTimer || code.textContent !== "Copied") code.textContent = s.roomId;
    const ledger = button("Show ledger", () => show("ledger"));
    const nominations = primary("Open nominations", () => send("openNominations"));
    const living = seated(s).filter(m => m.alive).length;
    nominations.disabled = living < 3;
    const ballot = button("Show ballot", () => show("ballot"));
    const deaths = button("Mark deaths", () => show("night"));
    const done = primary("Done", () => show());
    const limit = limits(s);
    let content = [], buttons = [], summary = "", showRoster = true;

    if (page === "rules") {
      if (!body.childElementCount) {
        body.append(heading("Roles"), hint("Changes apply at the next deal."));
        for (const [key, rank, role, text] of rules) {
          const toggle = button("", () => send("settings", { settings: { [key]: !s.settings[key] } }));
          toggle.setAttribute("aria-label", role);
          body.append(box("rule panel", box("rank", rank), role, toggle, el("p", "", text)));
        }
      }
      rules.forEach(([key], i) => {
        const toggle = body.querySelectorAll("button")[i];
        toggle.setAttribute("aria-pressed", s.settings[key]);
        toggle.textContent = s.settings[key] ? "On" : "Off";
      });
      buttons = [done];
    } else if (page === "ledger") {
      content = [heading("Private ledger"), cards(s, secret.allCards)];
      buttons = [primary("Hide ledger", () => show()), button("Private note", () => show("note"))];
      showRoster = false;
    } else if (page === "note") {
      content = [heading("Private note"), hint("Only you can see this."), box("note panel", badge(),
        secret.mayorNote ? "The Angel is alive, so Mafia hasn't won yet." : "No note.")];
      buttons = [primary("Hide note", () => show()), ledger];
    } else if (page === "ballot") {
      content = results(s, secret.ballot);
      buttons = [primary("Hide ballot", () => show()), ledger];
    } else if (page === "manage") {
      updateSeats(true, live);
      if (!body.childElementCount) body.append(heading("Manage seats"), hint("Tap a seat to remove a player."), seats);
      buttons = [done];
      showRoster = false;
    } else if (s.phase === "reveal") {
      content = [heading(winText(s)), cards(s, s.allCards)];
      const deal = primary("Next round", () => send("deal"));
      deal.disabled = !!limit;
      buttons = [deal, button("Manage seats", () => show("manage"))];
      summary = limit;
      showRoster = false;
    } else if (page === "night" || !win && (lobby || s.phase === "table")) {
      updateSeats(lobby, live);
      const n = players(s).length;
      const title = lobby ? plural(n, "player") : "Night and discussion";
      const help = lobby ? n ? "Tap a seat to remove a player." : "Share the table code."
        : living < 3 ? "Nominations need 3 living players." : "Lead the night and discussion, then open nominations.";
      if (!body.childElementCount) body.append(heading(title), hint(help), seats);
      body.firstChild.textContent = title;
      body.children[1].textContent = help;
      if (lobby) {
        const deal = primary("Deal", () => send("deal"));
        deal.disabled = !!limit;
        buttons = [button("Roles", () => show("rules")), deal];
        summary = s.roomId + " · " + (limit || "Ready to deal");
      } else {
        buttons = page ? [done] : [ledger, nominations];
        summary = living + " alive · " + s.mafiaCount + " Mafia dealt";
      }
      showRoster = false;
    } else if (win) {
      content = [box("winner panel", badge(), el("h2", "", winText(s)))];
      if (s.verdict?.condemnedId) content.push(hint(nameOf(s, s.verdict.condemnedId) + " hangs"));
      buttons = [primary("Reveal cards", reveal), box("pair", deaths, s.verdict ? ballot : ledger)];
    } else if (polls[s.phase]) {
      const [, label, event] = polls[s.phase];
      const view = poll(s);
      content = view.content;
      const question = s.phase === "verdict" ? "Close voting early to skip missing votes?"
        : label + " early and skip missing picks?";
      const early = primary(label, () => confirmAction(question, label, event));
      early.disabled = !view.count;
      buttons = [hint("Closes when everyone submits."), early, ledger];
    } else if (s.phase === "trial") {
      content = trial(s);
      buttons = [primary("Open voting", () => send("callVote")), ledger];
    } else if (s.phase === "results") {
      content = results(s);
      buttons = [box("pair", ballot, ledger), deaths, nominations];
      if (s.verdict.hung) {
        nominations.classList.remove("advance");
        nominations.onclick = () => confirmAction("Replace both accused?", "Open nominations", "openNominations");
        buttons = [box("pair", ballot, ledger), primary("Revote", () => send("revote")), nominations];
      }
    }
    if (content.length) body.replaceChildren(...content);
    if (s.isTest && (lobby && !page || page === "manage")) buttons.unshift(bots);
    if (!controls.childElementCount) controls.append(...buttons);
    else buttons.forEach((node, index) => {
      if (node.matches("button")) controls.children[index].disabled = node.disabled;
    });
    footer.className = showRoster ? "roster" : "summary";
    footer.replaceChildren(...(showRoster ? roster(s) : [summary]));
    footer.hidden = !showRoster && !summary;
  }

  return (state, privateState, next) => {
    s = state;
    secret = privateState;
    actions = next;
    effects.cancel();
    const key = [s.round, s.phase, s.winner, s.verdict?.hung, s.runoff?.attempt, s.runoff?.candidates].join("/");
    const previous = actions.previous;
    if (phase !== key) {
      phase = key;
      show();
      if (previous) effects.enter(body.querySelector("h2"), s.winner || s.phase);
    } else {
      if (!previous) conceal();
      if (removing && !member(s, removing)) close();
      paint(!!previous);
      if (previous && polls[s.phase] && (s.nomsIn !== previous.nomsIn || s.votesIn !== previous.votesIn
        || s.runoff?.picksIn !== previous.runoff?.picksIn)) effects.punch(body.querySelector(".hint"));
    }
  };
}

function winText(s) {
  return s.winner === "town" ? "Town wins" : s.winner === "mafia" ? "Mafia wins" : "Cards revealed";
}

const screens = new WeakMap();

export function render(root, s, secret, actions) {
  if (!root.firstChild || !screens.has(root)) screens.set(root, mount(root, actions.signal));
  screens.get(root)(s, secret, actions);
}
