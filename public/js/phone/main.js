import { $, button, el } from "../shared/dom.js";
import { connect } from "../shared/socket.js";
import { forgetSeat, loadSeat, saveSeat } from "../shared/seats.js";
import { render as player } from "./player.js";
import { render as mayor } from "./mayor.js";

const code = () => $("joinCode").value.trim().toUpperCase();
let connection;
let life;
let busy = false;

const lobby = $("lobby");
const heading = el("h2", "panel");
const hint = el("p", "panel");
const alternate = button("", () => {
  if (mode === "claim") return start("join");
  if (mode === "join" && !code()) return show("create");
  $("joinCode").value = "";
  history.replaceState(null, "", "/");
  show("join");
  $("joinCode").focus();
});
let mode;

function field(id, label) {
  const input = $(id);
  input.placeholder = "";
  input.spellcheck = false;
  input.enterKeyHint = "go";
  return el("label", "panel", label, input);
}

document.title = "Mafia";
const nameField = field("name", "Your name");
const codeField = field("joinCode", "Table code");
const submit = { join: $("join"), claim: $("claim"), create: $("create") };
const author = el("a", "", "Jack Decker");
author.href = "https://github.com/jackowfish";
author.rel = "noopener noreferrer";
const credits = el("small", "", "Made with ♥ by ", author, " · Voices: elevenlabs.io");
lobby.replaceChildren(el("h1", "panel", "Mafia"), heading, nameField, codeField, hint,
  ...Object.values(submit), alternate, $("lobbyErr"), credits);
$("join").textContent = "Join";
$("create").textContent = "Open a table";
$("claim").textContent = "Be the Mayor";

for (const action of Object.values(submit)) action.classList.add("primary");

function show(next) {
  mode = next;
  heading.textContent = { join: "Join", create: "Open a table", claim: "Run table " + code() }[mode];
  hint.textContent = mode === "claim" ? "Table " + code() : "Play on phones without a TV";
  hint.hidden = mode === "join";
  codeField.hidden = mode !== "join";
  $("name").enterKeyHint = mode === "join" ? "next" : "go";
  $("lobbyErr").textContent = "";
  sync();
}

function sync() {
  for (const [key, action] of Object.entries(submit)) {
    action.hidden = key !== mode;
    action.disabled = busy;
  }
  alternate.textContent = mode === "claim" ? "Join as a player" : mode === "create" ?
    "Join an existing table" : code() ? "Clear code to open a table" : "Open a table";
  alternate.disabled = busy;
  $("name").readOnly = $("joinCode").readOnly = busy;
}

function checkMayor(roomId, name) {
  connection = connect({
    handshake: { event: "watch", payload: () => ({ roomId }) },
    onReady() { $("connNote").hidden = true; },
    onOffline() { $("connNote").hidden = false; },
    onError: exit,
    onChange(state) {
      if (state.hasMayor) {
        connection.close();
        connection = null;
        if (mode === "join") return enter(roomId, name);
        return exit("This table already has a Mayor.");
      }
      if (mode !== "claim") {
        busy = false;
        show("claim");
        $("claim").focus();
      }
    },
  });
}

function exit(message = "") {
  connection?.close();
  life?.abort();
  connection = null;
  busy = false;
  $("connNote").hidden = true;
  $("room").hidden = true;
  $("room").replaceChildren();
  $("room").className = "";
  delete $("room").dataset.screen;
  delete $("room").dataset.phase;
  $("lobby").hidden = false;
  show("join");
  $("lobbyErr").textContent = message;
  history.replaceState(null, "", "/");
  if (!message) $("joinCode").value = "";
  sync();
}

function enter(roomId, name, claimMayor = false) {
  life = new AbortController();
  let lastPlayer;
  let seat = loadSeat(roomId);
  connection = connect({
    handshake: {
      event: "join",
      payload: () => ({ ...seat, roomId, name, claimMayor }),
    },
    onReady(reply) {
      claimMayor = false;
      seat = { name, memberId: reply.memberId, seatToken: reply.seatToken,
        hostToken: reply.hostToken ?? seat.hostToken };
      saveSeat(roomId, seat);
      history.replaceState(null, "", "/#" + roomId);
      $("lobby").hidden = true;
      $("room").hidden = false;
      $("connNote").hidden = true;
    },
    onOffline() {
      if (lastPlayer) lastPlayer();
      else $("connNote").hidden = false;
    },
    onError: exit,
    onKicked() {
      forgetSeat(roomId);
      exit("The Mayor removed you.");
    },
    onChange(state, secret, previous) {
      const me = state.members.find(m => m.id === seat.memberId);
      if (!me) return;
      const render = me.isHost ? mayor : player;
      $("room").dataset.screen = me.isHost ? "mayor" : "player";
      const actions = {
        previous, me, signal: life.signal, send: connection.send,
        rename() {
          const next = prompt("Your name", name)?.trim().slice(0, 40);
          if (!next || next === name) return;
          name = next;
          connection.rejoin();
        },
        async leave() {
          if (!me.isHost) {
            if (state.round && !confirm(me.inRound ? "Leave and lose your card?" : "Leave the table?")) return;
            if (!await connection.send("leave")) return;
            forgetSeat(roomId);
          }
          exit();
        },
        async copyLink() {
          const url = location.origin + "/#" + roomId;
          try {
            await navigator.clipboard.writeText(url);
          } catch {
            prompt("Copy link", url);
          }
        },
      };
      lastPlayer = me.isHost ? null : () => player($("room"), state, {}, { ...actions, offline: true });
      render($("room"), state, secret, actions);
    },
  });
}

async function start(action) {
  if (busy) return;
  if (action === "join" && mode === "join" && document.activeElement === $("name") && !code()) {
    $("joinCode").focus();
    return;
  }
  const roomId = code();
  const name = $("name").value.trim() || (action === "create" ? "Mayor" : loadSeat(roomId).name);
  if (action !== "create" && !roomId) return exit("Enter a table code.");
  if (!name) return exit("Enter your name.");
  connection?.close();
  connection = null;
  busy = true;
  sync();
  $("lobbyErr").textContent = "";
  if (action === "claim") return enter(roomId, name, true);
  try {
    const res = await fetch("/api/rooms", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, test: action === "join", pin: roomId }),
    });
    if (res.status === 403 && action === "join") {
      if (mode === "join" && !loadSeat(roomId).memberId) return checkMayor(roomId, name);
      return enter(roomId, name);
    }
    if (!res.ok) return exit("Couldn’t open a table.");
    const table = await res.json();
    saveSeat(table.roomId, { memberId: table.hostId, hostToken: table.hostToken, name });
    enter(table.roomId, name);
  } catch {
    exit("Couldn’t connect. Try again.");
  }
}

function arrive() {
  const roomId = location.hash.slice(1).toUpperCase();
  if (connection) exit();
  $("joinCode").value = roomId;
  show("join");
  const seat = loadSeat(code());
  if (code() && seat.name && (seat.seatToken || seat.hostToken)) {
    busy = true;
    sync();
    enter(code(), seat.name);
  }
}

$("lobby").onsubmit = event => {
  event.preventDefault();
  start(mode);
};
$("create").onclick = () => start("create");
$("claim").onclick = () => start("claim");
$("joinCode").oninput = sync;
window.onhashchange = arrive;
arrive();
