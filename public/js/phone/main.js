import { $ } from "../shared/dom.js";
import { connect } from "../shared/socket.js";
import { forgetSeat, loadSeat, saveSeat } from "../shared/seats.js";
import { render as player } from "./player.js";
import { render as mayor } from "./mayor.js";

const code = () => $("joinCode").value.trim().toUpperCase();
let connection;
let life;
let busy = false;

function sync() {
  $("join").disabled = busy;
  $("claim").hidden = !code();
  $("claim").disabled = busy || !!loadSeat(code()).memberId;
  $("create").hidden = !!code();
  $("create").disabled = busy;
}

function exit(message = "") {
  connection?.close();
  life?.abort();
  connection = null;
  busy = false;
  $("connNote").hidden = true;
  $("room").hidden = true;
  $("room").replaceChildren();
  $("lobby").hidden = false;
  $("lobbyErr").textContent = message;
  history.replaceState(null, "", "/");
  if (!message) $("joinCode").value = "";
  sync();
}

function enter(roomId, name, claimMayor = false) {
  life = new AbortController();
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
    onOffline() { $("connNote").hidden = false; },
    onError: exit,
    onKicked() {
      forgetSeat(roomId);
      exit("The mayor showed you the door.");
    },
    onChange(state, secret, previous) {
      const me = state.members.find(m => m.id === seat.memberId);
      if (!me) return;
      const render = me.isHost ? mayor : player;
      $("room").dataset.screen = me.isHost ? "mayor" : "player";
      render($("room"), state, secret, {
        previous, me, signal: life.signal, send: connection.send,
        rename() {
          const next = prompt("Your name", name)?.trim().slice(0, 40);
          if (!next || next === name) return;
          name = next;
          connection.rejoin();
        },
        async leave() {
          if (!me.isHost) {
            if (state.round && !confirm("Walk out mid-game? Your seat empties for good.")) return;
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
            prompt("Copy the table link", url);
          }
        },
      });
    },
  });
}

async function start(mode) {
  if (busy) return;
  const roomId = code();
  const name = $("name").value.trim() || (mode === "create" ? "Host" : loadSeat(roomId).name);
  if (mode !== "create" && !roomId) return exit("Enter a table code.");
  if (!name) return exit("Enter your name.");
  busy = true;
  sync();
  $("lobbyErr").textContent = "";
  if (mode === "claim") return enter(roomId, name, true);
  try {
    const res = await fetch("/api/rooms", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, test: mode === "join", pin: roomId }),
    });
    if (res.status === 403 && mode === "join") return enter(roomId, name);
    if (!res.ok) return exit("Could not open the saloon.");
    const table = await res.json();
    saveSeat(table.roomId, { memberId: table.hostId, hostToken: table.hostToken, name });
    enter(table.roomId, name);
  } catch {
    exit("Could not reach the saloon.");
  }
}

function arrive() {
  const roomId = location.hash.slice(1).toUpperCase();
  if (connection) exit();
  $("joinCode").value = roomId;
  sync();
  const seat = loadSeat(code());
  if (code() && seat.name && (seat.seatToken || seat.hostToken)) {
    busy = true;
    sync();
    enter(code(), seat.name);
  }
}

$("lobby").onsubmit = event => {
  event.preventDefault();
  start("join");
};
$("create").onclick = () => start("create");
$("claim").onclick = () => start("claim");
$("joinCode").oninput = sync;
window.onhashchange = arrive;
arrive();
