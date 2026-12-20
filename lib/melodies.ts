// Public-domain melodies, arranged for a music box. Notes are [midi | null (rest), beats].

export const MELODY_IDS = [
  "jingle",
  "deck",
  "wish",
  "auld",
  "birthday",
  "lullaby",
  "joy",
  "twinkle",
] as const;
export type MelodyId = (typeof MELODY_IDS)[number];

export interface Melody {
  title: string;
  bpm: number;
  notes: [number | null, number][];
}

const C5 = 72, D5 = 74, E5 = 76, F5 = 77, G5 = 79, A5 = 81, B5 = 83, C6 = 84;
const G4 = 67, A4 = 69, B4 = 71;

const jingleA: [number, number][] = [
  [E5, 1], [E5, 1], [E5, 2], [E5, 1], [E5, 1], [E5, 2],
  [E5, 1], [G5, 1], [C5, 1.5], [D5, 0.5], [E5, 4],
  [F5, 1], [F5, 1], [F5, 1.5], [F5, 0.5], [F5, 1], [E5, 1], [E5, 1], [E5, 0.5], [E5, 0.5],
];

const deckA: [number, number][] = [
  [G5, 1.5], [F5, 0.5], [E5, 1], [D5, 1], [C5, 1], [D5, 1], [E5, 1], [C5, 1],
  [D5, 0.5], [E5, 0.5], [F5, 0.5], [D5, 0.5], [E5, 1.5], [D5, 0.5], [C5, 1], [B4, 1], [C5, 2],
];

const auldA: [number, number][] = [
  [G4, 1],
  [C5, 1.5], [C5, 0.5], [C5, 1], [E5, 1],
  [D5, 1.5], [C5, 0.5], [D5, 1], [E5, 1],
  [C5, 1.5], [C5, 0.5], [E5, 1], [G5, 1],
  [A5, 3],
];

export const MELODIES: Record<MelodyId, Melody> = {
  jingle: {
    title: "Jingle Bells",
    bpm: 168,
    notes: [
      ...jingleA,
      [E5, 1], [D5, 1], [D5, 1], [E5, 1], [D5, 2], [G5, 2],
      ...jingleA,
      [G5, 1], [G5, 1], [F5, 1], [D5, 1], [C5, 4],
    ],
  },
  deck: {
    title: "Deck the Halls",
    bpm: 120,
    notes: [...deckA, ...deckA],
  },
  wish: {
    title: "We Wish You a Merry Christmas",
    bpm: 156,
    notes: [
      [G4, 1],
      [C5, 1], [C5, 0.5], [D5, 0.5], [C5, 0.5], [B4, 0.5], [A4, 1], [A4, 1], [A4, 1],
      [D5, 1], [D5, 0.5], [E5, 0.5], [D5, 0.5], [C5, 0.5], [B4, 1], [G4, 1], [G4, 1],
      [E5, 1], [E5, 0.5], [F5, 0.5], [E5, 0.5], [D5, 0.5], [C5, 1], [A4, 1], [G4, 0.5], [G4, 0.5],
      [A4, 1], [D5, 1], [B4, 1], [C5, 3],
    ],
  },
  auld: {
    title: "Auld Lang Syne",
    bpm: 88,
    notes: [
      ...auldA,
      [A5, 1],
      [G5, 1.5], [E5, 0.5], [E5, 1], [C5, 1],
      [D5, 1.5], [C5, 0.5], [D5, 1], [E5, 1],
      [C5, 1.5], [A4, 0.5], [A4, 1], [G4, 1],
      [C5, 3],
    ],
  },
  birthday: {
    title: "Happy Birthday",
    bpm: 112,
    notes: [
      [G4, 0.75], [G4, 0.25], [A4, 1], [G4, 1], [C5, 1], [B4, 2],
      [G4, 0.75], [G4, 0.25], [A4, 1], [G4, 1], [D5, 1], [C5, 2],
      [G4, 0.75], [G4, 0.25], [G5, 1], [E5, 1], [C5, 1], [B4, 1], [A4, 1],
      [F5, 0.75], [F5, 0.25], [E5, 1], [C5, 1], [D5, 1], [C5, 3],
    ],
  },
  lullaby: {
    title: "Brahms' Lullaby",
    bpm: 96,
    notes: [
      [E5, 0.5], [E5, 0.5], [G5, 2], [E5, 0.5], [E5, 0.5], [G5, 2],
      [E5, 0.5], [G5, 0.5], [C6, 1], [B5, 1.5], [A5, 0.5], [A5, 1], [G5, 1],
      [D5, 0.5], [E5, 0.5], [F5, 1], [D5, 1], [D5, 0.5], [E5, 0.5], [F5, 2],
      [D5, 0.5], [F5, 0.5], [B5, 0.5], [A5, 0.5], [G5, 1], [B5, 1], [C6, 3],
    ],
  },
  joy: {
    title: "Ode to Joy",
    bpm: 112,
    notes: [
      [E5, 1], [E5, 1], [F5, 1], [G5, 1], [G5, 1], [F5, 1], [E5, 1], [D5, 1],
      [C5, 1], [C5, 1], [D5, 1], [E5, 1], [E5, 1.5], [D5, 0.5], [D5, 2],
      [E5, 1], [E5, 1], [F5, 1], [G5, 1], [G5, 1], [F5, 1], [E5, 1], [D5, 1],
      [C5, 1], [C5, 1], [D5, 1], [E5, 1], [D5, 1.5], [C5, 0.5], [C5, 2],
    ],
  },
  twinkle: {
    title: "Twinkle Twinkle",
    bpm: 104,
    notes: [
      [C5, 1], [C5, 1], [G5, 1], [G5, 1], [A5, 1], [A5, 1], [G5, 2],
      [F5, 1], [F5, 1], [E5, 1], [E5, 1], [D5, 1], [D5, 1], [C5, 2],
      [G5, 1], [G5, 1], [F5, 1], [F5, 1], [E5, 1], [E5, 1], [D5, 2],
      [G5, 1], [G5, 1], [F5, 1], [F5, 1], [E5, 1], [E5, 1], [D5, 2],
      [C5, 1], [C5, 1], [G5, 1], [G5, 1], [A5, 1], [A5, 1], [G5, 2],
      [F5, 1], [F5, 1], [E5, 1], [E5, 1], [D5, 1], [D5, 1], [C5, 2],
    ],
  },
};
