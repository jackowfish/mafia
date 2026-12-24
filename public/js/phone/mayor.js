import { button, el, nameOf, portrait } from "../shared/dom.js";
import { timeline } from "../shared/motion.js";

const rules = [
  ["sheriffEnabled", "K♥", "Sheriff", "Checks one player each night."],
  ["angelEnabled", "A♥", "Angel", "Protects one player each night."],
];
const polls = {
  nominating: ["Nominations", "Close nominations", "closeNominations"],
  runoff: ["Runoff", "Close runoff", "closeRunoff"],
  verdict: ["Who hangs?", "Close voting", "closeVote"],
};
const privatePages = ["ledger", "note", "ballot"];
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
    const status = hand.title + " · " + (m.alive ? "Alive" : "Dead");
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
    content.push(box("waiting panel", chips, "Waiting for nominations"));
  }
  content.push(box("deciding panel", "Deciding · " + waiting.map(m => m.name).join(", ")));
  return content;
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
    conceal();
    await actions.copyLink();
    code.textContent = "Copied";
    clearTimeout(copyTimer);
    copyTimer = setTimeout(() => { code.textContent = s.roomId; copyTimer = null; }, 1400);
  });
  code.setAttribute("aria-label", "Copy link");
  const header = el("header", "panel", identity, code);
  const ledger = button("Show ledger", () => show("ledger"));
  const deaths = button("Mark deaths", () => show("night"));
  const done = primary("Done", () => show());
  const deal = primary("Deal", () => send("deal"));
  const nominations = primary("Open nominations", () => send("openNominations"));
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
  root.className = "";
  root.replaceChildren(header, body, controls, footer, dialog);
  let s, secret, actions, page, phase, copyTimer, privacyTimer, removing;
  let pending = false;
  let winTimer;

  function cancelWin() {
    clearTimeout(winTimer);
    winTimer = null;
  }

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
    conceal();
    const items = [el("h2", "", actions.me.name), button("Copy link", () => { close(); code.click(); })];
    if (!s.round) items.push(button("Rename", () => { close(); actions.rename(); }));
    if (s.phase === "table" || s.phase === "reveal") {
      items.push(button("Roles", () => show("rules")));
    }
    if (s.phase === "table") items.push(button("Redeal", () =>
      confirmAction("Discard every card and deal again?", "Redeal", "deal")));
    if (s.round && s.phase !== "reveal" && !winTimer) items.push(button("Reveal cards", reveal));
    items.push(button("Leave", actions.leave));
    modal(...items);
  }

  function reveal() {
    confirmAction("Show everyone’s cards to the table?", "Reveal cards", "reveal");
  }

  function show(next = "") {
    close();
    page = next;
    refresh();
  }

  function refresh() {
    if (privatePages.includes(page) && (document.hidden || connection?.hidden === false)) page = "";
    body.replaceChildren();
    controls.replaceChildren();
    footer.replaceChildren();
    mountControls();
    paint();
    body.scrollTop = footer.scrollTop = 0;
    resetPrivacy();
  }

  function conceal() {
    if (privatePages.includes(page)) show();
  }

  function resetPrivacy() {
    clearTimeout(privacyTimer);
    if (privatePages.includes(page)) privacyTimer = setTimeout(conceal, 30000);
  }

  document.addEventListener("visibilitychange", conceal, { signal });
  for (const event of ["pagehide", "blur", "offline"]) {
    window.addEventListener(event, conceal, { signal });
  }
  for (const event of ["pointerdown", "scroll", "keydown"]) {
    root.addEventListener(event, resetPrivacy, { signal, capture: true });
  }
  const connection = document.getElementById("connNote");
  const offline = new MutationObserver(() => {
    if (!connection.hidden) {
      conceal();
      clearTimeout(winTimer);
    }
  });
  if (connection) offline.observe(connection, { attributes: true, attributeFilter: ["hidden"] });
  signal.addEventListener("abort", () => {
    offline.disconnect();
    cancelWin();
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
      if (live && member(actions.previous, m.id)?.alive && !m.alive) {
        effects.pose(seat, ["none", "translateY(5px)", "none"], 235);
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

  function view() {
    if (page) return page;
    if (s.phase === "reveal") return "reveal";
    return s.winner && !winTimer ? "winner" : s.phase;
  }

  function mountControls() {
    const screen = view();
    root.dataset.phase = screen;
    if (["ledger", "note", "table", "night"].includes(screen)) root.dataset.sky = "moon";
    else if (["trial", "verdict", "results", "ballot"].includes(screen) || s.winner === "mafia") root.dataset.sky = "dusk";
    else root.dataset.sky = "day";

    if (s.isTest && ["lobby", "manage"].includes(screen)) controls.append(bots);
    if (screen === "lobby") {
      deal.textContent = "Deal";
      controls.append(button("Roles", () => show("rules")), deal);
    } else if (screen === "ledger") {
      const note = button("Private note", () => show("note"));
      const ballot = button("Show ballot", () => show("ballot"));
      controls.append(primary("Hide ledger", () => show()), s.verdict ? box("pair", note, ballot) : note);
    } else if (screen === "ballot" || screen === "note") {
      controls.append(primary("Hide " + screen, () => show()), ledger);
    } else if (screen === "table") {
      controls.append(ledger, nominations);
    } else if (polls[screen]) {
      const [, label, event] = polls[screen];
      const question = screen === "verdict" ? "Close voting early to skip missing votes?"
        : label + " early and skip missing picks?";
      controls.append(hint("Closes when everyone submits."),
        primary(label, () => confirmAction(question, label, event)), ledger);
    } else if (screen === "trial") {
      controls.append(primary("Open voting", () => send("callVote")), ledger);
    } else if (screen === "results") {
      if (s.verdict.hung) {
        controls.append(ledger, primary("Revote", () => send("revote")), button("Open nominations", () =>
          confirmAction("Replace both accused?", "Open nominations", "openNominations")));
      } else {
        controls.append(box("pair", deaths, ledger));
        if (!s.winner) controls.append(nominations);
      }
    } else if (screen === "winner") {
      controls.append(primary("Reveal cards", reveal), box("pair", deaths, ledger));
    } else if (screen === "reveal") {
      deal.textContent = "Next round";
      controls.append(deal, button("Manage seats", () => show("manage")));
    } else controls.append(done);
  }

  function settings() {
    if (!body.childElementCount) {
      body.append(heading("Roles"), hint("Changes apply at the next deal."));
      for (const [key, rank, role, text] of rules) {
        const toggle = button("", () => send("settings", { settings: { [key]: !s.settings[key] } }));
        toggle.setAttribute("aria-label", role);
        body.append(box("rule panel", box("rank", rank), role, toggle, el("p", "", text)));
      }
    }
    body.querySelectorAll("button").forEach((toggle, i) => {
      const enabled = s.settings[rules[i][0]];
      toggle.setAttribute("aria-pressed", enabled);
      toggle.textContent = enabled ? "On" : "Off";
    });
  }

  function paint(live = false) {
    identity.replaceChildren(badge(), box("", actions.me.name), box("office", "Mayor"));
    if (!copyTimer) code.textContent = s.roomId;
    const screen = view();
    root.classList.toggle("long-names", players(s).some(m => m.name.length > 12));
    const living = seated(s).filter(m => m.alive).length;
    const limit = limits(s);
    deal.disabled = !!limit;
    nominations.disabled = living < 3;
    let summary = null;
    if (screen === "rules") {
      settings();
    } else if (screen === "ledger") {
      body.replaceChildren(heading("Private ledger"), cards(s, secret.allCards));
      summary = "";
    } else if (screen === "note") {
      body.replaceChildren(heading("Private note"), hint("Only you can see this."),
        box("note panel", badge(), secret.mayorNote || "No note."));
    } else if (screen === "reveal") {
      body.replaceChildren(heading(winText(s)), cards(s, s.allCards));
      summary = limit;
    } else if (["lobby", "manage", "night", "table"].includes(screen)) {
      const remove = screen === "lobby" || screen === "manage";
      updateSeats(remove, live);
      const n = players(s).length;
      if (!body.childElementCount) body.append(heading(""), hint(""), seats);
      if (remove) {
        body.firstChild.textContent = screen === "manage" ? "Manage seats" : plural(n, "player");
        body.children[1].textContent = n ? "Tap a seat to remove a player." : "Share the table code.";
        summary = s.roomId + " · " + (limit || "Ready to deal");
      } else {
        body.firstChild.textContent = "Night and discussion";
        body.children[1].textContent = living < 3 ? "Nominations need 3 living players."
          : "Lead the night and discussion, then open nominations.";
        summary = living + " alive · " + s.mafiaCount + " Mafia dealt";
      }
    } else if (screen === "winner") {
      body.replaceChildren(box("winner panel", badge(), el("h2", "", winText(s))));
      if (s.verdict?.condemnedId) body.append(hint(nameOf(s, s.verdict.condemnedId) + " hangs"));
    } else if (polls[screen]) {
      body.replaceChildren(...poll(s));
      controls.querySelector(".advance").disabled = !(s.nomsIn ?? s.runoff?.picksIn ?? s.votesIn);
    } else if (screen === "trial") {
      body.replaceChildren(...trial(s));
    } else if (screen === "results" || screen === "ballot") {
      body.replaceChildren(...results(s, screen === "ballot" ? secret.ballot : null));
    }
    footer.className = summary === null ? "roster" : "summary";
    footer.replaceChildren(...(summary === null ? roster(s) : [summary]));
    footer.hidden = summary === "";
  }

  return (state, privateState, next) => {
    s = state;
    secret = privateState;
    actions = next;
    effects.cancel();
    const key = [s.round, s.phase, s.winner, s.verdict?.hung, s.runoff?.attempt, s.runoff?.candidates].join("/");
    const previous = actions.previous;
    if (phase !== key || (!previous && winTimer)) {
      cancelWin();
      if (previous && previous.phase !== "results" && !previous.winner &&
        s.phase === "results" && s.winner && s.verdict.condemnedId) {
        winTimer = setTimeout(() => {
          winTimer = null;
          if (!page) {
            refresh();
            effects.enter(body.querySelector("h2"), s.winner);
          }
        }, 3350);
      }
      phase = key;
      show();
      if (previous) effects.enter(body.querySelector("h2"), view() === "winner" ? s.winner : s.phase);
    } else {
      if (!previous) conceal();
      if (removing && !member(s, removing)) close();
      paint(!!previous);
      if (previous && polls[view()] && (s.nomsIn !== previous.nomsIn || s.votesIn !== previous.votesIn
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
