const MAFIA_BLURB = "Each night, the Mafia choose one player to kill.";
const TOWN_BLURB = "Find the Mafia and vote to hang them.";

export const MAYOR_CARD = "KS";
export const MAFIA_CARDS = ["AS", "AC", "AD"];

const CARDS = {
  AS: { rank: "A", suit: "♠", red: false, role: "mafia", title: "Mafia", blurb: MAFIA_BLURB },
  AC: { rank: "A", suit: "♣", red: false, role: "mafia", title: "Mafia", blurb: MAFIA_BLURB },
  AD: { rank: "A", suit: "♦", red: true, role: "mafia", title: "Mafia", blurb: MAFIA_BLURB },
  KH: { rank: "K", suit: "♥", red: true, role: "sheriff", title: "Sheriff",
        blurb: "Each night, point to one player and the Mayor signals if they're Mafia." },
  AH: { rank: "A", suit: "♥", red: true, role: "angel", title: "Angel",
        blurb: "Each night, protect one player from the Mafia." },
  KS: { rank: "K", suit: "♠", red: false, role: "mayor", title: "Mayor",
        blurb: "Lead the night and discussion without voting." },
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
