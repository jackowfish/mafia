import { $, hide, show } from "./dom.js";
import { send } from "./connection.js";

function openSettings() {
  show($("settingsModal"));
  $("settingsModal").setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";
}

export function closeSettings() {
  hide($("settingsModal"));
  $("settingsModal").setAttribute("aria-hidden", "true");
  document.body.style.overflow = "";
}

$("settingsBtn").addEventListener("click", openSettings);
$("settingsModal").addEventListener("click", (e) => {
  if (e.target.matches("[data-close]")) closeSettings();
});
document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeSettings(); });

for (const id of ["setSheriff", "setAngel"]) {
  $(id).addEventListener("change", () => send("settings", {
    settings: { sheriffEnabled: $("setSheriff").checked, angelEnabled: $("setAngel").checked },
  }));
}
