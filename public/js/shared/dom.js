export const $ = id => document.getElementById(id);

export function el(tag, className, ...children) {
  const node = document.createElement(tag);
  node.className = className;
  node.append(...children.filter(child => child != null));
  return node;
}

export function button(label, click, className = "btn") {
  const node = el("button", className, label);
  node.type = "button";
  node.onclick = click;
  return node;
}

export function portrait(member, size = "seat") {
  const img = el("img", "portrait");
  img.src = `/art/${size}-${member.look}.png`;
  img.alt = "";
  img.draggable = false;
  return img;
}

export function tile(member, status = "") {
  return el("div", "tile" + (member.alive ? "" : " dead"), portrait(member),
    el("span", "name", member.name), el("small", "", status));
}

export function card(hand) {
  const back = el("img", "back");
  back.src = "/art/card-back.png";
  back.alt = "Face down";
  const node = el("div", "card", back);
  if (hand) {
    const face = el("img", "face");
    face.src = `/cards/${hand.code}.svg`;
    face.alt = `${hand.title} ${hand.rank}${hand.suit}`;
    node.classList.add(hand.role);
    node.append(face);
  }
  return node;
}

export const titles = {
  lobby: "The saloon", table: "Cards out", nominating: "Point two fingers",
  runoff: "Runoff", trial: "The trial", verdict: "Who hangs?",
  results: "The verdict", reveal: "Cards up",
};

export function header(s) {
  return el("header", "row", el("span", "panel", "Table " + s.roomId),
    el("span", "panel", s.round ? "Round " + s.round : "Lobby"));
}

export const nameOf = (s, id) => s.members.find(m => m.id === id)?.name ?? "Someone";

export function summary(s) {
  const box = el("section", "stack", header(s), el("h2", "", titles[s.phase]));
  if (s.round) box.append(el("p", "", `${s.mafiaCount} mafia dealt`));
  if (s.winner) box.append(el("h2", "", s.winner === "town" ? "Town wins" : "Mafia wins"));
  if (s.phase === "lobby") {
    const total = s.members.filter(m => !m.isHost).length;
    box.append(el("p", "", `${total} player${total === 1 ? "" : "s"} · Need ${s.minPlayers} to deal`));
    if (!s.hasMayor) box.append("Waiting for a mayor");
  }
  if (s.phase === "nominating") box.append(`${s.nomsIn} / ${s.nomsTotal} nominations in`);
  if (s.runoff) {
    const r = s.runoff;
    box.append(`${r.picksIn} / ${r.picksTotal} in · Pick ${r.seats} from ${r.candidates.map(id => nameOf(s, id)).join(", ")}`);
    if (r.attempt > 1) box.append(el("p", "", "Tie again and the deck decides."));
  }
  if (s.drawnByLot) box.append(el("p", "", "The deck broke the tie."));
  if (s.phase === "trial") box.append("Time for speeches.");
  if (s.phase === "verdict") box.append(`${s.votesIn} / ${s.votersTotal} votes in`);
  if (s.verdict) box.append(s.verdict.hung ? "Hung jury" : nameOf(s, s.verdict.condemnedId) + " hangs");
  for (const { id, count } of s.accused ?? []) {
    const tally = s.verdict ? s.verdict.counts[id] + " votes" : count + " nominations";
    box.append(el("div", "", nameOf(s, id) + " · " + tally));
  }
  if (s.allCards) box.append(hands(s, s.allCards));
  return box;
}

export function hands(s, cards) {
  const grid = el("div", "grid");
  for (const [id, hand] of Object.entries(cards)) {
    const member = s.members.find(m => m.id === id);
    grid.append(el("div", member?.alive ? "" : "dead", card(hand), nameOf(s, id), el("div", "", hand.title)));
  }
  return grid;
}

export function roster(s, controls = () => null) {
  const list = el("div", "grid");
  for (const m of s.members) {
    const status = m.isHost ? "Mayor" : !m.alive ? "Dead" : s.round && !m.inRound ? "At the bar"
      : m.acted ? "Done" : m.isBot ? "Bot" : "";
    list.append(el("div", "row", tile(m, status), controls(m)));
  }
  return list;
}
