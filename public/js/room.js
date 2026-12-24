import { $, escapeHtml, hide, reducedMotion, show, toggle } from "./dom.js";
import { memberById, nameOf, send, session } from "./connection.js";
import { closeSettings } from "./settings.js";
import {
  clearPicks, miniCard, renderLobby, renderNoms, renderResults, renderReveal, renderTable, renderTrial,
} from "./stages.js";

let renderedPhase = null;
let renderedRound = null;

const PHASE_LABELS = {
  lobby: "gathering",
  table: "cards out",
  nominating: "nominations",
  runoff: "runoff",
  trial: "the trial",
  verdict: "the vote",
  results: "judgment",
  reveal: "cards up",
};

const STAGES = {
  lobby: "stageLobby",
  table: "stageTable",
  nominating: "stageNoms",
  runoff: "stageNoms",
  trial: "stageTrial",
  verdict: "stageTrial",
  results: "stageResults",
  reveal: "stageReveal",
};

export function resetRoom() {
  renderedPhase = null;
  renderedRound = null;
}

export function render() {
  if (!session.state) return;
  const s = session.state;
  const phase = s.phase;
  const myself = memberById(session.memberId);
  const inRound = !!myself?.inRound;
  const alive = inRound && myself.alive;

  if (phase === "table" && renderedRound !== null && s.round !== renderedRound) {
    runShuffle();
  }

  if (phase !== renderedPhase || s.round !== renderedRound) {
    clearPicks();
    renderedPhase = phase;
    renderedRound = s.round;
  }

  $("phaseLabel").textContent = PHASE_LABELS[phase];
  $("phaseLabel").dataset.phase = phase;
  const waitBits = [];
  if (s.round > 0) waitBits.push(`round ${s.round}`);
  if (s.mafiaCount > 0) waitBits.push(`${s.mafiaCount} mafia dealt`);
  if (phase === "nominating") waitBits.push(`${s.nomsIn}/${s.nomsTotal} accusations in`);
  if (phase === "runoff") waitBits.push(`${s.runoff.picksIn}/${s.runoff.picksTotal} runoff picks in`);
  if (phase === "verdict") waitBits.push(`${s.votesIn}/${s.votersTotal} votes in`);
  $("waitLabel").textContent = waitBits.join(" · ");

  $("setSheriff").checked = !!s.settings.sheriffEnabled;
  $("setAngel").checked = !!s.settings.angelEnabled;

  toggle($("renameBtn"), phase === "lobby");
  toggle($("settingsBtn"), session.isHost && phase === "lobby");
  if (phase !== "lobby") closeSettings();

  for (const id of new Set(Object.values(STAGES))) toggle($(id), id === STAGES[phase]);

  if (phase !== "lobby" && session.secret?.card) {
    show($("myCardBox"));
    paintCard("cardImg", "cardTitle", session.secret.card);
  } else {
    hide($("myCardBox"));
  }

  if (s.winner) {
    $("winnerText").textContent = s.winner === "town"
      ? "☀️ every last mafia is in the ground. the town wins."
      : "🔫 the mafia has the town outnumbered. nothing left to stop them - mafia wins.";
    toggle($("winnerActions"), session.isHost && phase !== "reveal");
    show($("winnerBox"));
  } else {
    hide($("winnerBox"));
  }

  const notes = [];
  if (inRound && session.secret?.partners?.length) {
    notes.push(`🔫 Your partner${session.secret.partners.length === 1 ? "" : "s"} in crime: ${session.secret.partners.map(nameOf).join(", ")}.`);
  }
  if (session.isHost && session.secret?.mayorNote) notes.push(`🎩 ${session.secret.mayorNote}`);
  $("privateNote").textContent = notes.join(" ");
  toggle($("privateNote"), notes.length > 0);

  if (session.isHost && session.secret?.allCards && phase !== "lobby") {
    renderLedger(session.secret.allCards);
    show($("ledgerBox"));
  } else {
    hide($("ledgerBox"));
  }

  let ghost = "";
  if (!inRound && !session.isHost && phase !== "lobby") {
    ghost = "you're watching this round from the bar. you'll be dealt in at the next shuffle.";
  } else if (inRound && !alive) {
    ghost = "☠ you're dead. enjoy the show - no pointing, no voting.";
  }
  $("ghostNote").textContent = ghost;
  toggle($("ghostNote"), ghost);

  if (phase === "lobby") renderLobby(s);
  if (phase === "table") renderTable();
  if (phase === "nominating" || phase === "runoff") renderNoms(s, alive, phase);
  if (phase === "trial" || phase === "verdict") renderTrial(s, alive, phase);
  if (phase === "results") renderResults(s);
  if (phase === "reveal") renderReveal(s);

  renderMembers(s, phase);
}

function renderLedger(allCards) {
  const box = $("ledgerCards");
  box.innerHTML = "";
  for (const [id, card] of Object.entries(allCards)) {
    const div = miniCard(id, card);
    const m = memberById(id);
    if (m && m.inRound && !m.alive) div.classList.add("dead-hand");
    box.appendChild(div);
  }
}

function paintCard(imgId, titleId, card) {
  $(imgId).src = `/cards/${card.code}.svg`;
  $(titleId).textContent = card.title;
  $(titleId).dataset.role = card.role;
}

let shuffleTimer = null;
function runShuffle() {
  if (reducedMotion()) return;
  const el = $("shuffleOverlay");
  clearTimeout(shuffleTimer);
  el.classList.remove("hidden", "run");
  void el.offsetWidth; // Restarts the animation.
  el.classList.add("run");
  shuffleTimer = setTimeout(() => el.classList.add("hidden"), 1500);
}

function renderMembers(s, phase) {
  const ul = $("members");
  ul.innerHTML = "";
  const showStatus = ["nominating", "runoff", "verdict"].includes(phase);
  for (const m of s.members) {
    const li = document.createElement("li");
    const dead = m.inRound && !m.alive;
    if (dead) li.classList.add("dead");
    if (showStatus && m.acted && m.alive && m.inRound) li.classList.add("acted");
    const tags = [];
    if (m.id === session.memberId) tags.push(`<span class="you-tag">you</span>`);
    if (m.isHost) tags.push(`<span class="mayor-tag">🎩 mayor</span>`);
    if (m.isBot) tags.push(`<span class="bot-tag">🤖 bot</span>`);
    let status = "";
    if (phase !== "lobby" && !m.inRound && !m.isHost) status = "at the bar";
    else if (dead) status = "☠ dead";
    else if (showStatus && m.inRound) status = m.acted ? "done ✓" : "deciding…";
    li.innerHTML = `
      <div class="m-name">${escapeHtml(m.name)} ${tags.join(" ")}</div>
      <div class="m-status">${status}</div>
    `;
    if (session.isHost && phase !== "lobby" && m.inRound) {
      const sk = document.createElement("button");
      sk.className = "skull-btn";
      sk.textContent = m.alive ? "☠" : "↺";
      sk.title = m.alive ? `mark ${m.name} dead` : `revive ${m.name}`;
      sk.setAttribute("aria-label", sk.title);
      sk.addEventListener("click", () => {
        send("setAlive", { memberId: m.id, alive: !m.alive });
      });
      li.appendChild(sk);
    }
    if (session.isHost && !m.isHost && phase === "lobby") {
      const x = document.createElement("button");
      x.className = "drop-btn";
      x.title = `drop ${m.name}`;
      x.setAttribute("aria-label", `drop ${m.name}`);
      x.textContent = "✕";
      x.addEventListener("click", () => {
        if (confirm(`show ${m.name} the door?`)) {
          send("dropMember", { memberId: m.id });
        }
      });
      li.appendChild(x);
    }
    ul.appendChild(li);
  }
}
