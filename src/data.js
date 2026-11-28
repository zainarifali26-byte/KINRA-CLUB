// Concept data: KINRA, its coaches, classes and prices are fictional, for a design demo.

export const PROGRAMS = [
  {
    id: "strength",
    name: "Strength",
    tag: "Barbell · 60 min",
    img: "barbell-woman",
    intensity: 4,
    text: "Squat, press, pull and hinge, coached in small groups with a written plan that moves your numbers week to week.",
    points: ["Max 10 per class", "Personal lift log", "Technique video review"],
  },
  {
    id: "conditioning",
    name: "Conditioning",
    tag: "Engine · 45 min",
    img: "kb-tattoo",
    intensity: 5,
    text: "Intervals on sleds, rowers, bikes and kettlebells, built around heart-rate zones so every session has a purpose.",
    points: ["Heart-rate zones on screen", "Scaled for every level", "New workout daily"],
  },
  {
    id: "fight",
    name: "Fight Club",
    tag: "Boxing · 50 min",
    img: "ring-sparring",
    intensity: 4,
    text: "Footwork, combinations and pad work in a full-size ring. No sparring unless you ask for it.",
    points: ["Gloves and wraps provided", "Pad work with coaches", "Beginner track"],
  },
  {
    id: "speed",
    name: "Speed Lab",
    tag: "Track · 45 min",
    img: "sprint-yellow",
    intensity: 3,
    text: "Sprint mechanics, jumps and agility on a 60-meter indoor track, for athletes and anyone who wants to move faster.",
    points: ["60 m indoor track", "Timing gates", "Plyometric progressions"],
  },
  {
    id: "recovery",
    name: "Recovery",
    tag: "Reset · 30 min",
    img: "cold-stand",
    intensity: 1,
    text: "Guided mobility, breathwork, a cold plunge at 4 °C and an infrared sauna, so you come back stronger tomorrow.",
    points: ["Cold plunge and sauna", "Guided breathwork", "Mobility flows"],
  },
];

export const COACHES = [
  { name: "Maya Okafor", role: "Head of Strength", img: "coach-watch", focus: "Olympic lifting, first-time lifters", lift: "Front squat", style: "Calm, precise, a little stubborn." },
  { name: "Theo Brandt", role: "Conditioning Lead", img: "coach-portrait", focus: "Engine work, hybrid athletes", lift: "Sled push", style: "Loud music, quiet cues." },
  { name: "Rafael Ortiz", role: "Fight Coach", img: "heavy-bags", focus: "Boxing technique, footwork", lift: "Medicine ball slam", style: "Patient with beginners." },
  { name: "Jonah Reyes", role: "Programming Coach", img: "coach-plan", focus: "Long-term plans, returning from injury", lift: "Trap-bar deadlift", style: "Spreadsheets and high fives." },
];

// Weekly template; the timetable builds the next 7 days from it.
const W = {
  strength: { name: "Strength", type: "strength", len: 60, level: 4 },
  cond: { name: "Conditioning", type: "conditioning", len: 45, level: 5 },
  fight: { name: "Fight Club", type: "fight", len: 50, level: 4 },
  speed: { name: "Speed Lab", type: "speed", len: 45, level: 3 },
  reset: { name: "Recovery", type: "recovery", len: 30, level: 1 },
};
const coach = (i) => COACHES[i].name;

export const WEEK = {
  1: [["06:00", W.strength, 0], ["07:00", W.cond, 1], ["12:15", W.reset, 3], ["17:30", W.fight, 2], ["18:30", W.strength, 3], ["19:30", W.cond, 1]],
  2: [["06:00", W.cond, 1], ["07:00", W.speed, 3], ["12:15", W.strength, 0], ["17:30", W.strength, 0], ["18:30", W.fight, 2], ["20:00", W.reset, 3]],
  3: [["06:00", W.strength, 0], ["07:00", W.fight, 2], ["12:15", W.cond, 1], ["17:30", W.speed, 3], ["18:30", W.cond, 1], ["19:30", W.strength, 0]],
  4: [["06:00", W.cond, 1], ["07:00", W.strength, 3], ["12:15", W.reset, 3], ["17:30", W.fight, 2], ["18:30", W.strength, 0], ["20:00", W.reset, 1]],
  5: [["06:00", W.strength, 0], ["07:00", W.cond, 1], ["12:15", W.speed, 3], ["17:30", W.cond, 1], ["18:30", W.fight, 2]],
  6: [["08:00", W.strength, 0], ["09:15", W.cond, 1], ["10:30", W.fight, 2], ["12:00", W.reset, 3]],
  0: [["09:00", W.speed, 3], ["10:15", W.strength, 0], ["11:30", W.reset, 1]],
};
export const coachName = coach;

export const PLANS = [
  { id: "offpeak", name: "Off-Peak", monthly: 149, note: "Weekdays 10:00–16:00 and weekends", perks: ["Open gym", "Weekend classes", "Recovery lab once a week"], featured: false },
  { id: "unlimited", name: "Unlimited", monthly: 229, note: "Every class, every hour", perks: ["All classes", "Open gym 05:00–23:00", "Unlimited recovery lab", "Two guest passes a month"], featured: true },
  { id: "performance", name: "Performance", monthly: 389, note: "Unlimited plus a coach of your own", perks: ["Everything in Unlimited", "Monthly 1:1 coaching", "Personal program", "Quarterly testing"], featured: false },
];

export const FAQ = [
  ["I have never trained before. Is this for me?", "Yes. Every class has a scaled version, and your first two weeks follow a beginner track with a coach checking in."],
  ["How big are the classes?", "Ten people at most in Strength and Fight Club, twelve in Conditioning. Coaches know your name by the second session."],
  ["Can I freeze my membership?", "Up to two months a year, at no cost. Just tell the front desk a week ahead."],
  ["What should I bring?", "Shoes, water and nothing else. Towels, gloves, wraps and lockers are all included."],
];

export const QUIZ = [
  { q: "What do you want most?", a: [["Get stronger", "strength"], ["Build an engine", "conditioning"], ["Learn to box", "fight"], ["Move faster", "speed"]] },
  { q: "How much have you trained before?", a: [["Never, really", 0], ["On and off", 1], ["Consistently", 2]] },
  { q: "How many days a week can you come?", a: [["Two", 2], ["Three", 3], ["Four or more", 4]] },
];

export const img = (name, small = false) => `/img/${name}${small ? "-sm" : ""}.webp`;
