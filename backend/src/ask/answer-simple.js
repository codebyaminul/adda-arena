// FR-36: the helper without AI. It looks for known words in the question and answers from the same facts.
// It understands English words, Bangla words, and Bangla written in English letters.
import {
  freeLines, gameLine, holdRule, openingHours, pointsRule, priceLines, refundRule, slotName, squadRule, tournamentLine,
} from './cafe-facts.js'

// The order matters: the first topic with a matching word wins.
// "Koto taka refund pabo" has a price word too, but refund stands first, so refund wins.
const topics = [
  { words: ['refund', 'cancel', 'cancellation', 'batil', 'ferot', 'রিফান্ড', 'বাতিল', 'ফেরত'], answer: refundAnswer },
  { words: ['point', 'পয়েন্ট'], answer: () => pointsRule },
  { words: ['tournament', 'tournaments', 'cup', 'টুর্নামেন্ট'], answer: tournamentAnswer },
  { words: ['squad', 'team', 'teammate', 'alone', 'eka', 'স্কোয়াড', 'একা', 'টিম'], answer: () => squadRule },
  { words: ['free', 'khali', 'available', 'খালি'], answer: freeAnswer },
  { words: ['open', 'opening', 'close', 'closing', 'hour', 'khola', 'bondho', 'kokhon', 'খোলা', 'বন্ধ', 'কখন'], answer: openingHours },
  { words: ['price', 'cost', 'much', 'fee', 'dam', 'daam', 'koto', 'taka', 'tk', 'দাম', 'কত', 'টাকা'], answer: priceAnswer },
  // After the price words, because "how much is a seat" asks for the price
  { words: ['slot', 'seat', 'স্লট', 'সিট'], answer: freeAnswer },
  { words: ['hold', 'pay', 'payment', 'book', 'booking', 'বুক', 'বুকিং', 'পেমেন্ট'], answer: bookAnswer },
  { words: ['game', 'play', 'suggest', 'khelbo', 'khela', 'গেম', 'খেলব', 'খেলা', 'খেলবো'], answer: gameAnswer },
]

// Some Bangla letters can be saved in two ways that look the same. NFC makes them equal.
const tidy = (text) => text.normalize('NFC').toLowerCase()

// "What's the price?" becomes ["what", "s", "the", "price"].
// \p{L} is any letter, \p{M} a Bangla vowel sign, \p{N} a number. Everything else splits the words.
const splitWords = (text) => tidy(text).split(/[^\p{L}\p{M}\p{N}]+/u).filter(Boolean)

// English words must match fully (or with s), so "dam" is not found in "damage".
// Bangla adds endings to words (দাম, দামের), so there the start is enough.
function hasWord(words, wanted) {
  const list = wanted.map(tidy)
  return words.some((word) => list.some((want) => {
    const isBangla = /\p{Script=Bengali}/u.test(want)
    return word === want || word === want + 's' || (isBangla && word.startsWith(want))
  }))
}

export function askSimple(question, facts) {
  const words = splitWords(question)
  const topic = topics.find((t) => hasWord(words, t.words))
  if (topic) return topic.answer(facts, words)

  // No topic word, but maybe a kind of game ("shooter") or the name of a game
  if (findGames(facts, words).length > 0) return gameAnswer(facts, words)
  return 'I can answer questions about prices, refunds, free slots, points, squads, tournaments, opening hours and games. Try: "Which slots are free tomorrow?"'
}

// ---------- ANSWERS ----------

function refundAnswer() {
  return `${refundRule}\nTo cancel, open My bookings and choose the booking.`
}

function priceAnswer(facts) {
  return `Price of one seat for one slot of two hours:\n${priceLines(facts).join('\n')}\nIn the Squad room the price is for the whole room with 4 PCs.`
}

function bookAnswer() {
  return `Open Book, pick a day and time, then choose your seats. ${holdRule}`
}

function tournamentAnswer(facts) {
  if (facts.tournaments.length === 0) return 'There is no open tournament now. Look at the Tournaments page again later.'
  return `${facts.tournaments.map(tournamentLine).join('\n')}\nOpen Tournaments to register your team. The fee is paid at the café desk.`
}

function freeAnswer(facts, words) {
  const wantsTomorrow = hasWord(words, ['tomorrow', 'kal', 'kalke', 'agamikal', 'কাল', 'আগামীকাল'])
  if (!wantsTomorrow && facts.today.slots.length > 0) {
    return `Free seats today:\n${freeLines(facts.today).join('\n')}\nOpen Book to choose a seat or another day.`
  }
  const start = wantsTomorrow ? '' : 'No slots are left today. '
  return `${start}Free seats tomorrow:\n${freeLines(facts.tomorrow).join('\n')}\nOpen Book to choose a seat or another day.`
}

// Games that fit a word in the question: a name ("pubg"), a kind ("shooter") or a number of players ("2")
function findGames(facts, words) {
  return facts.games.filter((game) => {
    const gameWords = splitWords(`${game.name} ${game.genre}`).filter((word) => word.length > 2)
    return words.some((word) => gameWords.includes(word) || word === String(game.team_size))
  })
}

function gameAnswer(facts, words) {
  const fitting = findGames(facts, words)
  const games = (fitting.length > 0 ? fitting : facts.games).slice(0, 3)
  if (games.length === 0) return 'Open Games to see what we have.'
  const free = nextFreeSlot(facts, games[0].zone_id)
  const when = free ? `\nNext free time for ${games[0].name}: ${free}. Open Book to take a seat.` : ''
  return `You could play:\n${games.map(gameLine).join('\n')}${when}`
}

// The first slot of today or tomorrow with a free seat in this zone, for example "tomorrow, 10 AM to 12 PM"
function nextFreeSlot(facts, zoneId) {
  for (const day of ['today', 'tomorrow']) {
    const slot = facts[day].slots.find((s) => s.zones.some((zone) => zone.zone_id === zoneId && zone.free > 0))
    if (slot) return `${day}, ${slotName(slot)}`
  }
  return null
}
