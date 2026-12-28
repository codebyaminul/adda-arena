// FR-36: asks Claude (the AI) and gives back its answer as text.
// NFR-03: the secret key is read from .env here on the server and never reaches the browser.
import Anthropic from '@anthropic-ai/sdk'
import {
  freeLines, gameLine, holdRule, openingHours, pointsRule, priceLines, refundRule, squadRule, tournamentLine,
} from './cafe-facts.js'

const DEFAULT_MODEL = 'claude-haiku-5-5' // small and cheap, enough for short answers

export const aiIsOn = () => Boolean(process.env.ANTHROPIC_API_KEY)

// The instructions for the AI. The facts are read from the database for every question,
// so the AI does not have to remember or guess anything.
function instructions(facts) {
  return `You are Ask Adda, the helper on the website of Adda Arena, a gaming café in Dhanmondi, Dhaka.

Rules:
- Answer only questions about this café and about games. For anything else, say politely that you can only help with those.
- Use only the facts below for prices, free seats, times and rules. Never invent any. If the facts do not have the answer, say you do not know and suggest asking at the café desk.
- Keep it short: at most 5 sentences or a short list. Plain text only, no markdown.
- Answer in the language of the question: English, or Bangla. If the person writes Bangla in English letters, do the same.
- You cannot book, cancel or pay for anybody. Say where to click: Book (choose a seat), My bookings (cancel, see the QR code), Games, Squads (find players), Tournaments.
- When someone asks what to play, suggest one game and one slot that has free seats in the zone of that game.

Opening hours: ${openingHours(facts)}

Prices for one seat for one slot (in the Squad room, one price is for the whole room with 4 PCs):
${priceLines(facts).join('\n')}

Refund: ${refundRule}
Points: ${pointsRule}
Booking: ${holdRule}
Squads: ${squadRule}

Games:
${facts.games.map(gameLine).join('\n')}

Open tournaments (entry fee is paid at the café desk):
${facts.tournaments.map(tournamentLine).join('\n') || 'None now.'}

Free seats today, ${facts.today.date}:
${freeLines(facts.today).join('\n') || 'No slots left today.'}

Free seats tomorrow, ${facts.tomorrow.date}:
${freeLines(facts.tomorrow).join('\n')}

Free seats on other days are on the Book page.`
}

// messages is the chat so far: [{ role: 'user' or 'assistant', text }]
export async function askAi(messages, facts) {
  const client = new Anthropic({
    apiKey: process.env.ANTHROPIC_API_KEY,
    timeout: 15_000, // milliseconds. Nobody wants to wait longer for a chat answer
    maxRetries: 1,
  })

  const response = await client.messages.create({
    model: process.env.ANTHROPIC_MODEL || DEFAULT_MODEL,
    max_tokens: 2000, // the most it may write, so one question can never cost much. Its thinking counts too
    output_config: { effort: 'low' }, // think only a little: the questions are easy
    system: instructions(facts),
    messages: messages.map((message) => ({ role: message.role, content: message.text })),
  })

  // The answer comes in blocks. Thinking blocks are not for the user, so we take only the text blocks.
  const answer = response.content.filter((block) => block.type === 'text').map((block) => block.text).join('').trim()

  // Anything except "end_turn" means the AI refused or was cut off in the middle
  if (response.stop_reason !== 'end_turn' || !answer) throw new Error(`AI stopped early: ${response.stop_reason}`)
  return answer
}
