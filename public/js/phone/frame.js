import { button, card, el, nameOf, roster, summary } from "../shared/dom.js";
import { bindPeek } from "../shared/motion.js";

function privateCard(root, s, p, actions) {
  const slot = root.querySelector(".hand");
  if (!p.card) return slot.replaceChildren();
  let peek = slot.querySelector(".peek");
  if (!peek) {
    const back = el("span", "back", card(), "Hold to peek");
    const face = el("span", "face");
    face.setAttribute("aria-hidden", "true");
    peek = el("button", "btn peek", back, face);
    slot.append(peek);
    const binding = bindPeek(peek);
    actions.signal.addEventListener("abort", binding.dispose);
  }
  const partners = p.partners?.map(id => nameOf(s, id)).join(", ");
  peek.querySelector(".face").replaceChildren(card(p.card), p.card.title,
    el("p", "", p.card.blurb), partners ? "Partners: " + partners : "");
}

export function frame(root, s, p, actions, controls) {
  if (!root.firstChild) {
    root.className = "panel stack";
    root.innerHTML = `<div class="overview"></div><div class="hand"></div>
      <div class="play stack"></div><div class="people"></div><footer class="row"></footer>`;
  }
  const { me, rename, leave, copyLink } = actions;
  root.querySelector(".overview").replaceChildren(summary(s));
  privateCard(root, s, p, actions);
  root.querySelector(".people").replaceChildren(roster(s, controls));
  const footer = root.querySelector("footer");
  footer.replaceChildren(el("div", "", "You: " + me.name), button("Copy link", async event => {
    const target = event.currentTarget;
    await copyLink();
    target.textContent = "Copied";
  }), button("Leave", leave));
  if (!s.round) footer.append(button("Rename", rename));
  return root.querySelector(".play");
}
