import { button, el, roster, summary } from "../shared/dom.js";
import { timeline } from "../shared/motion.js";

let effects;

export function render(root, state, secret, actions) {
  effects?.cancel();
  const scene = summary(state);
  root.className = "panel stack";
  root.replaceChildren(scene, el("p", "notice", `Join on your phone at ${location.host}/#${state.roomId}`),
    roster(state), button("Stop watching", () => actions.exit()));
  if (actions.previous && actions.previous.phase !== state.phase) {
    effects = timeline(root);
    effects.punch(scene.querySelector("h2"));
  }
}
