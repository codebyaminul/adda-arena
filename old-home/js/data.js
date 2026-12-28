// SAMPLE DATA
// For now the website reads everything from this file.
// In the back-end stage, the same data will come from the MySQL database.

const zones = [
  { id: "pc",    name: "PC zone",    capacity: 20, price: 200, unit: "seat" },
  { id: "ps5",   name: "PS5 zone",   capacity: 6,  price: 300, unit: "seat" },
  { id: "squad", name: "Squad room", capacity: 2,  price: 700, unit: "room" }
];

// startHour uses 24-hour time, so 18 means 6 PM
const slots = [
  { startHour: 10, label: "10 AM – 12 PM" },
  { startHour: 12, label: "12 – 2 PM" },
  { startHour: 14, label: "2 – 4 PM" },
  { startHour: 16, label: "4 – 6 PM" },
  { startHour: 18, label: "6 – 8 PM" },
  { startHour: 20, label: "8 – 10 PM" }
];

// How many are already booked today, one number for each slot above
const bookedToday = {
  pc:    [4, 7, 11, 15, 20, 17],
  ps5:   [1, 2, 3, 5, 6, 4],
  squad: [0, 0, 1, 1, 2, 1]
};

// players = how many people one team or match needs
const games = [
  { name: "EA Sports FC 26", type: "Football, 1 vs 1",       zone: "PS5 zone", players: 2 },
  { name: "PUBG",            type: "Battle royale, squad of 4", zone: "PC zone",  players: 4 },
  { name: "Battlefield 6",   type: "Shooter, squad of 4",    zone: "PC zone",  players: 4 },
  { name: "Tekken 8",        type: "Fighting, 1 vs 1",       zone: "PS5 zone", players: 2 },
  { name: "Apex Legends",    type: "Battle royale, squad of 3", zone: "PC zone",  players: 3 }
];

// Players who are looking for a team (sample names)
const waitingPlayers = [
  "Tanvir", "Nusrat", "Shafin", "Mehedi", "Ayesha", "Rakib", "Fardin", "Samiha"
];

// Refund rule: the player gets 60% back
const REFUND_PERCENT = 60;
