// The twelve places of BLINK. Each location owns a palette, a backdrop motif
// and a shelf of preferred sprite kinds, so a night-market stall row never
// reads like the undersea station even though one generator builds both.

export const LOCATIONS = [
  {
    id: "night-market", name: "Night Market", icon: "lantern",
    sky: ["#2b1055", "#7597de"], far: "#3d2b6e", mid: "#54357f", ground: "#6d3b5e",
    trim: "#ffb84d", accent: "#ff5d8f", motif: "stringlights",
    kinds: ["lantern", "stall", "sign", "bottle", "crate", "candy", "cat", "kettle", "banner", "jar"],
  },
  {
    id: "harbor", name: "Harbor Docks", icon: "boat",
    sky: ["#7ec8e3", "#e8f6fb"], far: "#5b8fb9", mid: "#3f6d8e", ground: "#8a6a4a",
    trim: "#f4f1de", accent: "#e07a5f", motif: "waves",
    kinds: ["boat", "barrel", "crate", "lamp", "shell", "buoy", "fish", "anchor", "bottle", "sign"],
  },
  {
    id: "greenhouse", name: "Greenhouse", icon: "plant",
    sky: ["#cdeac0", "#f7fbe9"], far: "#8fbf7f", mid: "#5e9464", ground: "#7a5c3e",
    trim: "#fff6d8", accent: "#e76f51", motif: "glass",
    kinds: ["plant", "mushroom", "jar", "cactus", "flower", "crate", "star", "cat", "bottle", "sign"],
  },
  {
    id: "snow-cabin", name: "Snow Cabin", icon: "candle",
    sky: ["#a8c6e8", "#eef6ff"], far: "#7fa3c8", mid: "#5d7ea6", ground: "#e8f1f8",
    trim: "#8a5a3b", accent: "#d64550", motif: "snow",
    kinds: ["cat", "lamp", "book", "candle", "balloon", "plant", "jar", "kettle", "clock", "crate"],
  },
  {
    id: "desert-depot", name: "Desert Depot", icon: "cactus",
    sky: ["#f7c873", "#fdeecb"], far: "#e09a5a", mid: "#c97b4a", ground: "#e8b877",
    trim: "#7a4a2b", accent: "#2a9d8f", motif: "dunes",
    kinds: ["cactus", "barrel", "crate", "sign", "bottle", "stall", "lamp", "jar", "anchor", "banner"],
  },
  {
    id: "library", name: "Old Library", icon: "book",
    sky: ["#4a3226", "#7a5238"], far: "#5d3f2c", mid: "#6e4a30", ground: "#4e3423",
    trim: "#e9c46a", accent: "#9d4edd", motif: "shelves",
    kinds: ["book", "candle", "clock", "star", "lamp", "cat", "banner", "kettle", "plant", "jar"],
  },
  {
    id: "fairground", name: "Fairground", icon: "balloon",
    sky: ["#ff9a8b", "#ffd3a5"], far: "#c65d7b", mid: "#9d4a6e", ground: "#7a4a63",
    trim: "#fff3b0", accent: "#06d6a0", motif: "bunting",
    kinds: ["balloon", "clock", "book", "candy", "star", "sign", "lamp", "cat", "banner", "jar"],
  },
  {
    id: "undersea", name: "Undersea Station", icon: "shell",
    sky: ["#063a5e", "#0e7c86"], far: "#0a4d6e", mid: "#0d6376", ground: "#0a4a56",
    trim: "#aef3e6", accent: "#ffd166", motif: "bubbles",
    kinds: ["shell", "fish", "plant", "star", "bottle", "lamp", "anchor", "candy", "mushroom", "crate"],
  },
  {
    id: "space-capsule", name: "Space Capsule", icon: "rocket",
    sky: ["#0b1026", "#232a52"], far: "#1a2145", mid: "#2c3566", ground: "#39406e",
    trim: "#cfe3ff", accent: "#ffcf56", motif: "stars",
    kinds: ["rocket", "balloon", "star", "cat", "lamp", "bottle", "clock", "sign", "crate", "jar"],
  },
  {
    id: "rain-alley", name: "Rain Alley", icon: "umbrella",
    sky: ["#3d5a73", "#7d9bb3"], far: "#47657f", mid: "#37506a", ground: "#2f4356",
    trim: "#ffd166", accent: "#ef476f", motif: "rain",
    kinds: ["umbrella", "lamp", "sign", "crate", "bottle", "barrel", "cat", "jar", "banner", "kettle"],
  },
  {
    id: "lighthouse", name: "Lighthouse", icon: "lamp",
    sky: ["#f4a261", "#ffe8c9"], far: "#b5654d", mid: "#8f4f43", ground: "#6e4a3f",
    trim: "#fff6e5", accent: "#2a9d8f", motif: "beam",
    kinds: ["lamp", "boat", "shell", "banner", "buoy", "book", "kettle", "anchor", "fish", "crate"],
  },
  {
    id: "bazaar", name: "Spice Bazaar", icon: "jar",
    sky: ["#8a3324", "#e0a458"], far: "#a34a2e", mid: "#7e3b26", ground: "#93502f",
    trim: "#f7d08a", accent: "#2ec4b6", motif: "arches",
    kinds: ["jar", "banner", "lamp", "stall", "bottle", "sign", "flower", "crate", "candy", "kettle"],
  },
];

export function locationByIndex(index) {
  return LOCATIONS[((index % LOCATIONS.length) + LOCATIONS.length) % LOCATIONS.length];
}

export function locationForLevel(levelNumber) {
  return LOCATIONS[Math.floor((levelNumber - 1) / 10) % LOCATIONS.length];
}
