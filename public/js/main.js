import { $, hide, reducedMotion, show, toggle } from "./dom.js";
import { connect, disconnect, leaveSeat, rename, send, session } from "./connection.js";
import { render, resetRoom } from "./room.js";
import { forgetSeat, loadSeat, saveSeat } from "./seats.js";
import { lockPicks } from "./stages.js";

// ── lobby ──

const typedCode = () => $("joinCode").value.trim();
const showError = (message) => { $("lobbyErr").textContent = message; };

async function openTable(body) {
  const res = await fetch("/api/rooms", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!res.ok) return false;
  const { roomId, hostId, hostToken } = await res.json();
  saveSeat(roomId, { memberId: hostId, hostToken, name: body.name });
  enterRoom(roomId, body.name);
  return true;
}

async function createRoom() {
  const opened = await openTable({ name: $("name").value.trim() || "Host" }).catch(() => false);
  if (!opened) showError("couldn't open the saloon");
}

async function joinRoom() {
  const code = typedCode().toUpperCase();
  const name = $("name").value.trim() || loadSeat(code).name;
  if (!code) return showError("enter a table code");
  if (!name) return showError("enter your name");
  // The code can be the pin of the hidden test table, and only the server can tell.
  const opened = await openTable({ name, test: true, pin: code }).catch(() => false);
  if (!opened) enterRoom(code, name);
}

// A table code means that the person wants to join, so they cannot host.
function syncCreate() {
  const joining = typedCode().length > 0;
  $("create").disabled = joining;
  $("create").textContent = joining ? "clear the code to host" : "open the saloon";
}

function fillCodeFromHash() {
  const code = location.hash.slice(1).toUpperCase();
  toggle($("lobbyTagline"), !code);
  toggle($("joinBanner"), code);
  if (code) {
    $("joinBannerCode").textContent = code;
    $("joinCode").value = code;
    setTimeout(() => $("name").focus(), 50);
  }
  syncCreate();
}

$("create").addEventListener("click", createRoom);
$("join").addEventListener("click", joinRoom);
$("joinCode").addEventListener("input", syncCreate);
window.addEventListener("pageshow", syncCreate);
window.addEventListener("hashchange", fillCodeFromHash);

// ── room ──

const showOwnName = () => {
  $("youAre").textContent = `you: ${session.name}${session.isHost ? " (mayor)" : ""}`;
};

function enterRoom(roomId, name) {
  showError("");
  resetRoom();
  location.hash = roomId;
  connect(roomId, name, {
    onSeated() {
      hide($("lobby"));
      show($("room"));
      $("roomId").textContent = roomId;
      showOwnName();
      render();
    },
    onRefused(message) {
      disconnect();
      location.hash = "";
      showError(message);
    },
    onKicked() {
      forgetSeat(roomId);
      exitToLobby("the mayor showed you the door.");
    },
    onOnline: () => hide($("connNote")),
    onOffline: () => show($("connNote")),
    onChange: render,
  });
}

function exitToLobby(message = "") {
  disconnect();
  hide($("connNote"));
  hide($("room"));
  show($("lobby"));
  showError(message);
  $("joinCode").value = "";
  history.replaceState(null, "", location.pathname);
  fillCodeFromHash();
}

$("leaveBtn").addEventListener("click", () => {
  if (!session.isHost) {
    const midGame = session.state?.phase !== "lobby";
    if (midGame && !confirm("walk out mid-game? your seat empties for good.")) return;
    leaveSeat();
    forgetSeat(session.roomId);
  }
  exitToLobby();
});

$("renameBtn").addEventListener("click", () => {
  const name = (prompt("your name", session.name) || "").trim().slice(0, 40);
  if (!name || name === session.name) return;
  rename(name);
  showOwnName();
});

$("copyLink").addEventListener("click", async () => {
  await navigator.clipboard.writeText(`${location.origin}/#${session.roomId}`);
  $("copyLink").textContent = "copied";
  setTimeout(() => { $("copyLink").textContent = "copy link"; }, 1500);
});

const HOST_BUTTONS = {
  dealBtn: "deal",
  redealBtn: "deal",
  nextBtn: "deal",
  openNomsBtn: "openNominations",
  openNomsBtn2: "openNominations",
  callVoteBtn: "callVote",
  closeVoteBtn: "closeVote",
  revoteBtn: "revote",
  revealBtn: "reveal",
  revealBtn2: "reveal",
  revealBtn3: "reveal",
};
for (const [id, event] of Object.entries(HOST_BUTTONS)) {
  $(id).addEventListener("click", () => send(event));
}
$("closeNomsBtn").addEventListener("click", () =>
  send(session.state.phase === "runoff" ? "closeRunoff" : "closeNominations"));
$("addBotsBtn").addEventListener("click", () => send("addBots", { count: $("botCount").value }));
$("nomLock").addEventListener("click", lockPicks);

// ── your card ──

// The role shows only while the person holds the card.
// A person who looks at an idle phone learns nothing.
function peek(on) {
  $("myCard").classList.toggle("peek", on);
  $("cardBlurbSlot").textContent =
    on && session.secret?.card ? session.secret.card.blurb : "keep it close to your chest";
}

const isPressKey = (e) => e.key === " " || e.key === "Enter";
const card = $("myCard");
card.addEventListener("pointerdown", (e) => { e.preventDefault(); peek(true); });
for (const event of ["pointerup", "pointerleave", "pointercancel", "blur"]) {
  card.addEventListener(event, () => peek(false));
}
card.addEventListener("contextmenu", (e) => e.preventDefault());
card.addEventListener("keydown", (e) => { if (isPressKey(e)) { e.preventDefault(); peek(true); } });
card.addEventListener("keyup", (e) => { if (isPressKey(e)) peek(false); });

$("ledgerToggle").addEventListener("click", () => {
  const open = $("ledgerCards").classList.contains("hidden");
  toggle($("ledgerCards"), open);
  $("ledgerToggle").textContent = `🎩 mayor's ledger - tap to ${open ? "hide" : "peek"}`;
});

// ── arrival ──

function openCurtains() {
  const curtains = $("curtains");
  const seen = sessionStorage.getItem("mafia:curtains");
  sessionStorage.setItem("mafia:curtains", "1");
  if (seen || reducedMotion()) return curtains.remove();
  setTimeout(() => curtains.classList.add("open"), 500);
  setTimeout(() => curtains.remove(), 2700);
}

fillCodeFromHash();
openCurtains();
