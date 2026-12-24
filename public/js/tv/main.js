import { $, button, el } from "../shared/dom.js";
import { connect } from "../shared/socket.js";
import { timeline } from "../shared/motion.js";
import { render } from "./screens.js";
import * as audio from "./sound.js";

let connection;
let current = null;
let life;
let lock;
const note = $("connNote");
const signal = timeline(note);

const tutorial = "/video/tutorial.mp4";
const how = button("How to play", playTutorial, "btn how");
const player = el("dialog", "tutorial");
player.setAttribute("aria-label", "How to play");
document.body.append(player);
player.oncancel = event => {
  event.preventDefault();
  closeTutorial();
};

function syncTutorial() {
  how.hidden = $("start").hidden && current?.phase !== "lobby";
  if (how.hidden) closeTutorial();
}

fetch(tutorial, { method: "HEAD" }).then(response => {
  if (!response.ok) return;
  $("tv").before(how);
  syncTutorial();
}).catch(() => {});

function playTutorial() {
  const video = el("video", "");
  video.preload = "none";
  video.playsInline = true;
  video.controls = true;
  video.setAttribute("controlslist", "nofullscreen nodownload noremoteplayback");
  video.disablePictureInPicture = true;
  video.poster = "/video/tutorial.jpg";
  video.src = tutorial;
  video.volume = 0.7;
  try {
    const volume = Number(localStorage.getItem("tv-volume") ?? 70);
    video.muted = localStorage.getItem("tv-muted") === "true";
    if (volume >= 0 && volume <= 100) video.volume = volume / 100;
  } catch { /* Storage may be disabled. */ }
  const captions = el("track", "");
  captions.kind = "captions";
  captions.label = "English";
  captions.srclang = "en";
  captions.src = "/video/tutorial.vtt";
  video.append(captions);
  captions.track.mode = "disabled";
  video.onended = video.onerror = closeTutorial;
  player.append(button("Skip", closeTutorial, "btn skip"), video);
  player.showModal();
  audio.hush?.(true);
  video.play().catch(error => {
    if (video.isConnected && error.name !== "NotAllowedError") closeTutorial();
  });
}

function closeTutorial() {
  if (!player.open) return;
  const video = player.querySelector("video");
  video.onended = video.onerror = null;
  video.pause();
  video.removeAttribute("src");
  video.load();
  player.close();
  player.replaceChildren();
  audio.hush?.(false);
}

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
document.addEventListener("saloon", event => audio.sound(current, null, event));

function exit(message = "") {
  closeTutorial();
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
  syncTutorial();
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
  syncTutorial();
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
      syncTutorial();
      audio.sound(state, previous, null);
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
    onError: exit,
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
  if (event.key !== "Escape") return;
  if (player.open) {
    event.preventDefault();
    closeTutorial();
  } else if (life) exit();
});
if (location.hash) watch(location.hash.slice(1).toUpperCase());
