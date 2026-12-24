import { $ } from "../shared/dom.js";
import { connect } from "../shared/socket.js";
import { render } from "./screens.js";
import { sound } from "./sound.js";

let connection;
let current = null;
let life;
document.addEventListener("saloon", event => sound(current, null, event));

function exit(message = "") {
  connection?.close();
  life?.abort();
  current = null;
  history.replaceState(null, "", "/tv");
  $("tv").hidden = true;
  $("tv").replaceChildren();
  $("start").hidden = false;
  $("connNote").hidden = true;
  $("error").textContent = message;
  $("open").disabled = false;
}

function watch(roomId) {
  exit();
  life = new AbortController();
  $("start").hidden = true;
  $("connNote").hidden = false;
  connection = connect({
    handshake: { event: "watch", payload: () => ({ roomId }) },
    onReady() {
      history.replaceState(null, "", "/tv#" + roomId);
      $("connNote").hidden = true;
      $("tv").hidden = false;
    },
    onChange(state, secret, previous) {
      current = state;
      sound(state, previous, null);
      render($("tv"), state, secret, { previous, exit, signal: life.signal });
    },
    onOffline() { $("connNote").hidden = false; },
    onError: exit,
  });
}

$("open").onclick = async () => {
  $("open").disabled = true;
  try {
    const res = await fetch("/api/tables", { method: "POST" });
    if (!res.ok) throw new Error();
    watch((await res.json()).roomId);
  } catch {
    exit("Could not open a table.");
  }
};
$("start").onsubmit = event => {
  event.preventDefault();
  watch($("code").value.trim().toUpperCase());
};
if (location.hash) watch(location.hash.slice(1).toUpperCase());
