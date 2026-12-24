const MAFIA_BLURB = "Every night you pick somebody to put in the ground. Don't get caught.";
const TOWN_BLURB = "You're just here for a drink. Watch faces, point fingers, and vote well.";

export const MAYOR_CARD = "KS";
export const MAFIA_CARDS = ["AS", "AC", "AD"];

const CARDS = {
  AS: { rank: "A", suit: "♠", red: false, role: "mafia", title: "The Mafia", blurb: MAFIA_BLURB },
  AC: { rank: "A", suit: "♣", red: false, role: "mafia", title: "The Mafia", blurb: MAFIA_BLURB },
  AD: { rank: "A", suit: "♦", red: true, role: "mafia", title: "The Mafia", blurb: MAFIA_BLURB },
  KH: { rank: "K", suit: "♥", red: true, role: "sheriff", title: "The Sheriff",
        blurb: "Every night you point at one player while the town sleeps - the mayor tells you if they're the mafia." },
  AH: { rank: "A", suit: "♥", red: true, role: "angel", title: "The Angel",
        blurb: "Every night you pick one soul to watch over. If the mafia comes for them, they live." },
  KS: { rank: "K", suit: "♠", red: false, role: "mayor", title: "The Mayor",
        blurb: "You run this town - in the open. Everyone knows you're clean. Narrate the nights, then open the vote." },
};

const SUITS = { S: ["♠", false], H: ["♥", true], D: ["♦", true], C: ["♣", false] };
for (const r of ["2", "3", "4", "5", "6", "7", "8", "9", "T"]) {
  for (const [s, [suit, red]] of Object.entries(SUITS)) {
    CARDS[r + s] = {
      rank: r === "T" ? "10" : r, suit, red, role: "town", title: "Townsperson", blurb: TOWN_BLURB,
    };
  }
}

export const TOWN_CARDS = Object.keys(CARDS).filter((code) => CARDS[code].role === "town");

export const roleOf = (code) => CARDS[code].role;

export const cardFace = (code) => {
  const { rank, suit, red, role, title } = CARDS[code];
  return { code, rank, suit, red, role, title };
};

export const cardWithBlurb = (code) => ({ ...cardFace(code), blurb: CARDS[code].blurb });
