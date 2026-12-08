// Deck definitions and starter image systems.
//
// Cards use a Major-System-style code: the suit gives the first consonant
// (Spades = S, Hearts = H, Diamonds = D, Clubs = hard C/K) and the value gives
// the second (A=1 t/d, 2 n, 3 m, 4 r, 5 l, 6 sh/ch/j, 7 k/g, 8 f/v, 9 p/b, 10=0 s/z).
// Face cards are people, themed by suit, so they stand out as "actors".

export type DeckId = "cards" | "numbers" | "objects";

export type Item = {
  id: string; // stable id, e.g. "AS", "07", "apple"
  label: string; // what the user sees, e.g. "A♠", "07", "🍎"
  image: string; // default mnemonic image
  hint?: string; // why the image fits
};

export type Suit = "S" | "H" | "D" | "C";
export const SUITS: { id: Suit; symbol: string; name: string; red: boolean; letter: string }[] = [
  { id: "S", symbol: "♠", name: "Spades", red: false, letter: "S" },
  { id: "H", symbol: "♥", name: "Hearts", red: true, letter: "H" },
  { id: "D", symbol: "♦", name: "Diamonds", red: true, letter: "D" },
  { id: "C", symbol: "♣", name: "Clubs", red: false, letter: "C/K" },
];
export const RANKS = ["A", "2", "3", "4", "5", "6", "7", "8", "9", "10", "J", "Q", "K"] as const;

export const MAJOR: { digit: number; sounds: string; cue: string }[] = [
  { digit: 0, sounds: "s, z", cue: "z is the first letter of zero" },
  { digit: 1, sounds: "t, d", cue: "t has one downstroke" },
  { digit: 2, sounds: "n", cue: "n has two downstrokes" },
  { digit: 3, sounds: "m", cue: "m has three downstrokes" },
  { digit: 4, sounds: "r", cue: "r is the last sound of four" },
  { digit: 5, sounds: "l", cue: "L is the Roman numeral 50" },
  { digit: 6, sounds: "sh, ch, j", cue: "a script j looks like a 6" },
  { digit: 7, sounds: "k, hard g", cue: "a K is two 7s back to back" },
  { digit: 8, sounds: "f, v", cue: "a script f has two loops, like 8" },
  { digit: 9, sounds: "p, b", cue: "p is a mirrored 9" },
];

const CARD_IMAGES: Record<string, string> = {
  AS: "Suit", "2S": "Sun", "3S": "Sumo wrestler", "4S": "Siren", "5S": "Sail", "6S": "Sushi",
  "7S": "Sock", "8S": "Sofa", "9S": "Soap", "10S": "Seesaw",
  JS: "Gravedigger", QS: "Witch", KS: "Pirate captain",
  AH: "Hat", "2H": "Hen", "3H": "Ham", "4H": "Hair wig", "5H": "Hula hoop", "6H": "Hash browns",
  "7H": "Hook", "8H": "Hoof", "9H": "Hippo", "10H": "Hose",
  JH: "Cupid", QH: "Bride", KH: "Crooner with a microphone",
  AD: "Dodo", "2D": "Donut", "3D": "Dime", "4D": "Door", "5D": "Doll", "6D": "Dish",
  "7D": "Duck", "8D": "Dove", "9D": "Diaper", "10D": "Dice",
  JD: "Jewel thief", QD: "Duchess", KD: "Banker",
  AC: "Cat", "2C": "Cane", "3C": "Comb", "4C": "Car", "5C": "Koala", "6C": "Cash",
  "7C": "Cake", "8C": "Coffee", "9C": "Cape", "10C": "Kazoo",
  JC: "Caveman", QC: "Golfer", KC: "Strongman",
};

const FACE_HINT: Record<Suit, string> = {
  S: "spades dig: dark, earthy people",
  H: "hearts love: romantic people",
  D: "diamonds are wealth: people with money",
  C: "clubs hit: physical, tough people",
};

function rankDigit(rank: string) {
  if (rank === "A") return 1;
  if (rank === "10") return 0;
  return Number(rank);
}

export const CARD_ITEMS: Item[] = SUITS.flatMap((suit) =>
  RANKS.map((rank) => {
    const id = `${rank}${suit.id}`;
    const face = rank === "J" || rank === "Q" || rank === "K";
    const d = rankDigit(rank);
    return {
      id,
      label: `${rank}${suit.symbol}`,
      image: CARD_IMAGES[id],
      hint: face
        ? FACE_HINT[suit.id]
        : `${suit.letter} (${suit.name}) + ${MAJOR[d].sounds} (${rank === "A" ? "ace = 1" : rank === "10" ? "10 → 0" : rank})`,
    };
  }),
);

const NUMBER_WORDS = [
  "Seesaw", "Seed", "Sun", "Sumo", "Siren", "Sail", "Sushi", "Sock", "Sofa", "Soap",
  "Dice", "Toad", "Tuna", "Tomato", "Tire", "Towel", "Dish", "Duck", "Dove", "Tuba",
  "Nose", "Net", "Nun", "Gnome", "Narwhal", "Nail", "Nacho", "Neck", "Knife", "Knob",
  "Moose", "Mat", "Moon", "Mummy", "Mower", "Mule", "Match", "Mug", "Muffin", "Mop",
  "Rose", "Rat", "Rain", "Ram", "Rower", "Roll", "Roach", "Rock", "Roof", "Rope",
  "Lasso", "Lid", "Lion", "Lime", "Lyre", "Lily", "Leech", "Log", "Leaf", "Lip",
  "Cheese", "Sheet", "Chain", "Jam", "Chair", "Shell", "Judge", "Chick", "Chef", "Ship",
  "Goose", "Kite", "Coin", "Comb", "Crow", "Clown", "Cage", "Cake", "Coffee", "Cube",
  "Vase", "Feet", "Fan", "Foam", "Fire", "File", "Fish", "Fig", "Fife", "Viper",
  "Bus", "Bat", "Bone", "Puma", "Bear", "Bell", "Beach", "Book", "Puffin", "Pipe",
];

export const NUMBER_ITEMS: Item[] = NUMBER_WORDS.map((word, n) => {
  const id = n.toString().padStart(2, "0");
  return {
    id,
    label: id,
    image: word,
    hint: `${MAJOR[Number(id[0])].sounds} + ${MAJOR[Number(id[1])].sounds}`,
  };
});

const OBJECTS: [string, string][] = [
  ["🍎", "Apple"], ["🎸", "Guitar"], ["🦆", "Duck"], ["🔥", "Fire"], ["⚓", "Anchor"],
  ["🎈", "Balloon"], ["🧲", "Magnet"], ["🦀", "Crab"], ["🍌", "Banana"], ["🔔", "Bell"],
  ["🐘", "Elephant"], ["🎩", "Top hat"], ["🧊", "Ice cube"], ["🌵", "Cactus"], ["🚲", "Bicycle"],
  ["🍕", "Pizza"], ["🐙", "Octopus"], ["🪓", "Axe"], ["🎺", "Trumpet"], ["🧀", "Cheese"],
  ["🦉", "Owl"], ["🍩", "Donut"], ["⏰", "Alarm clock"], ["🐍", "Snake"], ["🪁", "Kite"],
  ["🥚", "Egg"], ["🦒", "Giraffe"], ["🔑", "Key"], ["🌋", "Volcano"], ["🐝", "Bee"],
  ["🧸", "Teddy bear"], ["🍉", "Watermelon"], ["🚀", "Rocket"], ["🪣", "Bucket"], ["🦩", "Flamingo"],
  ["🎂", "Cake"], ["🧦", "Sock"], ["🐢", "Turtle"], ["💡", "Light bulb"], ["🥁", "Drum"],
  ["🦈", "Shark"], ["🍿", "Popcorn"], ["🪑", "Chair"], ["🐌", "Snail"], ["🌈", "Rainbow"],
  ["🧯", "Fire extinguisher"], ["🦔", "Hedgehog"], ["🍋", "Lemon"], ["🛁", "Bathtub"], ["🎯", "Dartboard"],
];

export const OBJECT_ITEMS: Item[] = OBJECTS.map(([emoji, name]) => ({
  id: name.toLowerCase().replace(/\s+/g, "-"),
  label: emoji,
  image: name,
}));

export const DECKS: Record<
  DeckId,
  { id: DeckId; name: string; blurb: string; items: Item[]; recall: "cards" | "grid" | "type" }
> = {
  objects: {
    id: "objects",
    name: "Objects",
    blurb: "Pictures of everyday things. No code to learn, so start here.",
    items: OBJECT_ITEMS,
    recall: "grid",
  },
  numbers: {
    id: "numbers",
    name: "Numbers",
    blurb: "Two-digit numbers, 00–99, each turned into a word with the Major System.",
    items: NUMBER_ITEMS,
    recall: "type",
  },
  cards: {
    id: "cards",
    name: "Playing cards",
    blurb: "The full 52-card deck. Each card is an image built from suit + value.",
    items: CARD_ITEMS,
    recall: "cards",
  },
};

export function getItem(deck: DeckId, id: string) {
  return DECKS[deck].items.find((i) => i.id === id)!;
}

export function shuffle<T>(arr: T[]): T[] {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export const PALACE_TEMPLATES: { name: string; hint: string; loci: string[] }[] = [
  {
    name: "My home",
    hint: "Walk in the front door and move clockwise through each room.",
    loci: [
      "Front doormat", "Front door", "Coat hooks", "Hallway mirror", "Light switch",
      "Living room couch", "TV", "Bookshelf", "Window", "Kitchen doorway",
      "Fridge", "Stove", "Sink", "Kitchen table", "Back door",
      "Bathroom door", "Bathroom sink", "Shower", "Toilet", "Bedroom door",
      "Bed", "Nightstand", "Closet", "Dresser", "Bedroom window",
    ],
  },
  {
    name: "My commute",
    hint: "Start at your bed and follow your usual trip out the door.",
    loci: [
      "Bed", "Alarm clock", "Bathroom mirror", "Coffee maker", "Front door",
      "Driveway or stairs", "Mailbox", "Street corner", "First traffic light", "Bus stop or gas station",
      "Big landmark", "Bridge or tunnel", "Parking spot", "Building entrance", "Elevator or stairs",
      "Your desk",
    ],
  },
  {
    name: "Blank palace",
    hint: "Add your own stops, in the order you'd walk them.",
    loci: [],
  },
];
