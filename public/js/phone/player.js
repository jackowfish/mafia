import { button, el, nameOf } from "../shared/dom.js";
import { frame } from "./frame.js";

let picks = [];
let ballot;

export function render(root, s, p, actions) {
  const { me, send } = actions;
  const play = frame(root, s, p, actions);
  play.replaceChildren();
  const key = JSON.stringify([s.roomId, me.id, s.round, s.phase, s.runoff?.attempt, s.runoff?.candidates]);
  if (key !== ballot) picks = [];
  ballot = key;
  if (!s.round || s.phase === "reveal") return;
  if (!me.inRound) return play.append("Watching from the bar. You’re in next round.");
  if (!me.alive) return play.append("You’re dead. No pointing or voting.");
  if (s.phase === "table") play.append("Keep your card close. The mayor runs the night.");
  if (s.phase === "nominating" || s.runoff) {
    const count = s.runoff?.seats ?? 2;
    const locked = s.runoff ? p.runoffPick : p.nominated;
    const pool = s.members.filter(m => m.inRound && m.alive && m.id !== me.id &&
      (!s.runoff || s.runoff.candidates.includes(m.id)));
    picks = picks.filter(id => pool.some(m => m.id === id));
    const grid = el("div", "grid");
    const lock = button("Lock in", () => send(s.runoff ? "runoffPick" : "nominate", { picks }), "btn primary");
    function paint() {
      grid.replaceChildren();
      for (const m of pool) {
        const choice = button(m.name, () => {
          picks = picks.includes(m.id) ? picks.filter(id => id !== m.id) : [...picks, m.id].slice(-count);
          paint();
        });
        choice.disabled = !!locked;
        choice.setAttribute("aria-pressed", (locked ?? picks).includes(m.id));
        grid.append(choice);
      }
      lock.disabled = picks.length !== count;
    }
    paint();
    play.append(grid, locked ? "Locked in" : lock);
  }
  if (s.phase === "verdict") {
    if (s.accused.some(a => a.id === me.id)) return play.append("The town votes on your fate.");
    if (p.votedFor) return play.append("You voted for " + nameOf(s, p.votedFor));
    for (const { id } of s.accused) {
      play.append(button("Guilty · " + nameOf(s, id), () => send("vote", { accusedId: id }), "btn primary"));
    }
  }
}
