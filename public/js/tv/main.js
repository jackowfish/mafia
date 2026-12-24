import { $ } from "../shared/dom.js";
import { connect } from "../shared/socket.js";
import { timeline } from "../shared/motion.js";
import { render } from "./screens.js";
import { sound } from "./sound.js";

let connection;
let current = null;
let life;
let lock;
const note = $("connNote");
const signal = timeline(note);

async function stayAwake() {
  if (!life || document.hidden || !navigator.wakeLock || lock) return;
  const session = life;
  try {
    const request = await navigator.wakeLock.request("screen");
    if (session.signal.aborted || lock) return request.release();
    lock = request;
    request.addEventListener("release", () => {
      if (lock === request) lock = null;
    }, { once: true });
  } catch {
    // Some TVs deny wake locks in power saving mode.
  }
}
document.addEventListener("visibilitychange", stayAwake);
document.addEventListener("saloon", event => sound(current, null, event));

function exit(message = "") {
  connection?.close();
  life?.abort();
  life = null;
  lock?.release();
  lock = null;
  signal.cancel();
  current = null;
  history.replaceState(null, "", "/tv");
  $("tv").hidden = true;
  $("tv").replaceChildren();
  $("start").hidden = false;
  note.hidden = true;
  $("error").textContent = message;
  $("open").disabled = false;
  $("code").disabled = false;
}

function watch(roomId) {
  exit();
  if (!/^[A-Z0-9-]{1,12}$/.test(roomId)) return exit("Table not found. Check the code.");
  life = new AbortController();
  $("start").hidden = true;
  note.textContent = "Connecting…";
  note.hidden = false;
  connection = connect({
    handshake: { event: "watch", payload: () => ({ roomId }) },
    onReady() {
      history.replaceState(null, "", "/tv#" + roomId);
      note.hidden = true;
      $("tv").hidden = false;
      stayAwake();
    },
    onChange(state, secret, previous) {
      const restored = current && !previous;
      current = state;
      sound(state, previous, null);
      render($("tv"), state, secret, { previous, exit, signal: life.signal });
      if (restored) signal.cue("signal-back");
    },
    onOffline() {
      if (note.hidden && current) {
        signal.punch(note);
        signal.cue("signal-lost");
      }
      note.hidden = false;
      note.textContent = "Reconnecting…";
    },
    onError(error) {
      exit(error === "room not found" ? "Table not found. Check the code." : "Something went wrong. Try again.");
    },
  });
}

$("start").querySelector("h1").textContent = "Mafia";
$("code").placeholder = "Table code";
$("start").querySelector("button:not(#open)").textContent = "Watch";
$("open").onclick = async () => {
  $("open").disabled = true;
  $("code").disabled = true;
  try {
    const res = await fetch("/api/tables", { method: "POST" });
    if (!res.ok) throw new Error();
    watch((await res.json()).roomId);
  } catch {
    exit("Couldn't open a table.");
  }
};
$("start").onsubmit = event => {
  event.preventDefault();
  if (!$("open").disabled) watch($("code").value.trim().toUpperCase());
};
window.addEventListener("hashchange", () => location.hash ? watch(location.hash.slice(1).toUpperCase()) : exit());
window.addEventListener("keydown", event => {
  if (event.key === "Escape" && life) exit();
});
if (location.hash) watch(location.hash.slice(1).toUpperCase());
