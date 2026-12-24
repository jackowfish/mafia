import { $, escapeHtml, hide, plural, toggle } from "./dom.js";
import { nameOf, send, session } from "./connection.js";

let picks = [];

export const clearPicks = () => { picks = []; };

export function lockPicks() {
  send(session.state.phase === "runoff" ? "runoffPick" : "nominate", { picks });
}

export function renderLobby(s) {
  const players = s.members.length - 1; // the host plays the mayor, not a hand
  let hint;
  if (players < s.minPlayers) {
    hint = `${plural(players, "player")} at the table (plus the mayor) - need at least ${s.minPlayers} to deal.`;
  } else if (s.isTest) {
    hint = `${players} players at the table. deal, then run the game solo - the bots point and vote themselves.`;
  } else {
    hint = `${players} players at the table. share the link, then deal when everyone's seated.`;
  }
  $("lobbyHint").textContent = hint;
  toggle($("botRow"), s.isTest && session.isHost);
  toggle($("dealRow"), session.isHost);
  $("dealBtn").disabled = players < s.minPlayers || players > s.maxPlayers;
  $("dealBtn").textContent = players > s.maxPlayers
    ? `too many players (max ${s.maxPlayers})`
    : "deal the cards";
}

export function renderTable() {
  $("tableLead").textContent = session.isHost
    ? "cards are out. run the nights out loud - when the town wants blood, open nominations. the game runs until the mafia all hang, or nobody's left to stop them."
    : "cards are out. keep yours close - the mayor runs the night from here.";
  toggle($("tableActions"), session.isHost);
}

function pickTile(m, selected, disabled) {
  const b = document.createElement("button");
  b.className = "pick-tile" + (selected ? " selected" : "");
  b.disabled = disabled;
  b.setAttribute("role", "option");
  b.setAttribute("aria-selected", selected ? "true" : "false");
  b.innerHTML = `<span class="pick-name">${escapeHtml(m.name)}</span>`;
  return b;
}

export function renderNoms(s, alive, phase) {
  const runoff = phase === "runoff";
  const seats = runoff ? s.runoff.seats : 2;
  const pool = s.members.filter((m) =>
    runoff ? s.runoff.candidates.includes(m.id) : m.inRound && m.alive
  );
  // A narrowed runoff has fewer candidates, so an old pick can be out of the pool.
  picks = picks.filter((id) => pool.some((m) => m.id === id)).slice(0, seats);

  if (runoff) {
    $("nomHead").textContent = s.runoff.attempt > 1 ? "still deadlocked" : "dead heat for the gallows";
    $("nomPrompt").innerHTML =
      (s.runoff.attempt > 1 ? "nobody budged. " : "") +
      `${s.runoff.candidates.length} tied for ${seats === 1 ? "the last poster" : "the posters"}. ` +
      `point <b>${seats === 1 ? "one finger" : "two fingers"}</b> - among the tied only.` +
      (s.runoff.attempt > 1 ? " tie again and the deck decides." : "");
  } else {
    $("nomHead").textContent = "point two fingers";
    $("nomPrompt").innerHTML = "nominate <b>two</b> players you don't trust. the two most-accused stand trial.";
  }
  $("closeNomsBtn").textContent = runoff ? "close the runoff" : "close nominations";

  const grid = $("nomGrid");
  grid.innerHTML = "";
  const locked = runoff ? !!session.secret?.runoffPick : !!session.secret?.nominated;

  toggle($("closeNomsRow"), session.isHost);
  if (!alive) { hide($("nomLock")); hide($("nomDone")); return; }

  const chosen = locked ? (runoff ? session.secret.runoffPick : session.secret.nominated) : picks;
  for (const m of pool) {
    if (m.id === session.memberId) continue;
    const isSel = chosen.includes(m.id);
    const tile = pickTile(m, isSel, locked);
    tile.addEventListener("click", () => {
      if (picks.includes(m.id)) picks = picks.filter((x) => x !== m.id);
      else if (picks.length < seats) picks = [...picks, m.id];
      else picks = [...picks.slice(1), m.id];
      renderNoms(s, alive, phase);
    });
    grid.appendChild(tile);
  }
  toggle($("nomLock"), !locked);
  $("nomLock").disabled = picks.length !== seats;
  toggle($("nomDone"), locked);
}

export function renderTrial(s, alive, phase) {
  const voting = phase === "verdict";
  const box = $("posters");
  box.innerHTML = "";
  const iAmAccused = (s.accused || []).some((a) => a.id === session.memberId);
  const canVote = voting && alive && !session.isHost && !iAmAccused;

  for (const a of s.accused || []) {
    const div = document.createElement("div");
    div.className = "poster";
    const votedThis = session.secret?.votedFor === a.id;
    div.innerHTML = `
      <span class="poster-wanted">WANTED</span>
      <span class="poster-name">${escapeHtml(nameOf(a.id))}</span>
      <span class="poster-sub">${plural(a.count, "finger")} pointed</span>
    `;
    if (voting && !session.isHost) {
      const btn = document.createElement("button");
      btn.className = "btn btn-accent poster-vote" + (votedThis ? " voted" : "");
      btn.textContent = votedThis ? "your vote ✓" : "guilty";
      btn.disabled = !canVote || session.secret?.votedFor !== undefined;
      btn.addEventListener("click", () => {
        send("vote", { accusedId: a.id });
      });
      div.appendChild(btn);
    }
    box.appendChild(div);
  }

  const drawnNote = s.drawnByLot ? "the runoff wouldn't break, so the deck drew the posters. " : "";
  $("trialLead").textContent = drawnNote + (voting
    ? (iAmAccused ? "the town votes on your fate. sit tight." : session.isHost ? "the vote is open. chase the stragglers, then close it." : "pick who hangs. choose well.")
    : "each gives their speech. then the mayor calls the vote.");
  toggle($("callVoteRow"), session.isHost && !voting);
  toggle($("closeVoteRow"), session.isHost && voting);
  toggle($("voteDone"), voting && session.secret?.votedFor !== undefined);
}

export function renderResults(s) {
  const v = s.verdict;
  const [a, b] = (s.accused || []).map((x) => x.id);

  if (v.hung) {
    $("resultsHead").textContent = "the jury hangs.";
    $("resultsLead").textContent = "dead heat. talk it out - then the town votes again. same two on the posters.";
  } else {
    $("resultsHead").textContent = "the town has spoken.";
    $("resultsLead").textContent = `${nameOf(v.condemnedId)} swings. whether the town chose well, only the mayor knows.`;
  }

  const box = $("tallyBox");
  box.innerHTML = "";
  const voters = {};
  for (const [voter, target] of Object.entries(session.secret?.ballot || {})) {
    (voters[target] = voters[target] || []).push(voter);
  }
  for (const id of [a, b].sort((x, y) => v.counts[y] - v.counts[x])) {
    const row = document.createElement("div");
    row.className = "tally-row" + (!v.hung && v.condemnedId === id ? " top" : "");
    const voterLine = session.isHost
      ? `<span class="tally-voters">${(voters[id] || []).map((x) => escapeHtml(nameOf(x))).join(", ")}</span>`
      : "";
    row.innerHTML = `
      <span class="tally-name">${escapeHtml(nameOf(id))}</span>
      <span class="tally-count">${plural(v.counts[id], "vote")}</span>
      ${voterLine}
    `;
    box.appendChild(row);
  }

  toggle($("resultsActions"), session.isHost);
  toggle($("revoteBtn"), v.hung);
  $("openNomsBtn2").classList.toggle("btn-accent", !v.hung);
  $("openNomsBtn2").classList.toggle("btn-secondary", v.hung);
}

export function renderReveal(s) {
  const all = $("allCards");
  all.innerHTML = "";
  for (const [id, card] of Object.entries(s.allCards || {})) {
    all.appendChild(miniCard(id, card));
  }
  toggle($("nextRow"), session.isHost);
}

export function miniCard(id, card) {
  const div = document.createElement("div");
  div.className = "mini-card" + (card.role === "mafia" ? " mafia" : "");
  div.innerHTML = `
    <img src="/cards/${card.code}.svg" alt="${card.rank}${card.suit}" draggable="false" />
    <span class="mini-name">${escapeHtml(nameOf(id))}</span>
    <span class="mini-title">${escapeHtml(card.title)}</span>
  `;
  return div;
}
