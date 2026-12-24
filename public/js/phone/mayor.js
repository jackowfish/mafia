import { button, el, hands, nameOf } from "../shared/dom.js";
import { bindPeek } from "../shared/motion.js";
import { frame } from "./frame.js";

function lobby(play, s, send) {
  if (!play.querySelector("dialog")) {
    const dialog = el("dialog", "stack panel");
    for (const [key, title] of [["sheriffEnabled", "Sheriff"], ["angelEnabled", "Angel"]]) {
      const check = el("input", "");
      check.type = "checkbox";
      check.name = key;
      check.onchange = () => send("settings", { settings: { [key]: check.checked } });
      dialog.append(el("label", "", check, title));
    }
    dialog.append(button("Done", () => dialog.close()));
    play.append(button("House rules", () => dialog.showModal()), dialog);
    if (s.isTest) {
      const count = el("input", "");
      Object.assign(count, { type: "number", value: "6", min: 1, max: 20 });
      count.setAttribute("aria-label", "Bot count");
      play.append(el("div", "row", count, button("Add bots", () => send("addBots", { count: count.value }))));
    }
    play.append(button("Deal the cards", () => send("deal"), "btn primary deal"));
  }
  for (const check of play.querySelectorAll("dialog input")) check.checked = s.settings[check.name];
  const players = s.members.length - 1;
  const deal = play.querySelector(".deal");
  deal.disabled = players < s.minPlayers || players > s.maxPlayers;
  deal.textContent = players > s.maxPlayers ? "Too many players · Max " + s.maxPlayers : "Deal the cards";
}

export function render(root, s, p, actions) {
  const { send } = actions;
  const play = frame(root, s, p, actions, m => {
    if (m.isHost) return;
    if (!s.round) return button("Drop", () => {
      if (confirm("Show " + m.name + " the door?")) send("dropMember", { memberId: m.id });
    });
    if (m.inRound) return button(m.alive ? "Mark dead" : "Revive",
      () => send("setAlive", { memberId: m.id, alive: !m.alive }));
  });
  if (!s.round) return lobby(play, s, send);
  if (!play.querySelector(".ledger")) {
    const face = el("span", "face");
    face.setAttribute("aria-hidden", "true");
    const ledger = el("button", "btn peek ledger", el("span", "back", "Hold for the mayor’s ledger"), face);
    const binding = bindPeek(ledger);
    actions.signal.addEventListener("abort", binding.dispose);
    play.replaceChildren(el("div", "commands stack"), ledger);
  }
  const commands = play.querySelector(".commands");
  commands.replaceChildren();
  const act = (label, event) => commands.append(button(label, () => send(event), "btn primary"));
  if (p.mayorNote) commands.append(el("p", "notice", p.mayorNote));
  if (s.phase === "table") {
    commands.append("Run the nights out loud. Mark deaths below.");
    act("Redeal", "deal");
  }
  if (s.verdict?.hung) act("Revote", "revote");
  if (["results", "table"].includes(s.phase)) act("Open nominations", "openNominations");
  if (s.phase === "nominating") act("Close nominations", "closeNominations");
  if (s.runoff) act("Close runoff", "closeRunoff");
  if (s.phase === "trial") act("Call the vote", "callVote");
  if (s.phase === "verdict") act("Close vote", "closeVote");
  if (s.phase === "reveal") act("Next round", "deal");
  else act("Reveal cards", "reveal");
  const face = play.querySelector(".ledger > .face");
  face.replaceChildren(hands(s, p.allCards));
  for (const [voter, target] of Object.entries(p.ballot ?? {})) {
    face.append(el("div", "", nameOf(s, voter) + " voted for " + nameOf(s, target)));
  }
}
