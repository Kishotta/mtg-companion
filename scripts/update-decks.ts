// Downloads our decklists from MTGJSON and writes src/data/cards.json. The result
// is committed, so builds need no network and card changes show up in a diff.
import { writeFile } from 'node:fs/promises'
import { library } from '../src/data/library.ts'

interface SourceCard {
  name: string
  count: number
  manaCost?: string
  type: string
  text?: string
  power?: string
  toughness?: string
  keywords?: string[]
  artist?: string
  identifiers: { scryfallId?: string }
}

const cards: Record<string, object> = {}
const decks: Record<string, string[]> = {}

for (const deck of library) {
  const response = await fetch(`https://mtgjson.com/api/v5/decks/${deck.source}.json`)
  if (!response.ok) throw new Error(`${deck.source}: HTTP ${response.status}`)
  const { data } = (await response.json()) as { data: { commander: SourceCard[]; mainBoard: SourceCard[] } }
  const all = [...data.commander, ...data.mainBoard]

  const total = all.reduce((sum, card) => sum + card.count, 0)
  if (total !== 100) throw new Error(`${deck.name}: expected 100 cards, got ${total}`)
  if (!data.commander.some((card) => card.name === deck.commander)) throw new Error(`${deck.name}: commander is not ${deck.commander}`)

  decks[deck.id] = [...new Set(all.map((card) => card.name))].sort()
  for (const card of all) {
    if (!card.identifiers.scryfallId || !card.artist) throw new Error(`${card.name}: no image or artist`)
    cards[card.name] = {
      cost: card.manaCost ?? '',
      type: card.type,
      text: card.text ?? '',
      ...(card.power !== undefined && { pt: `${card.power}/${card.toughness}` }),
      keywords: card.keywords ?? [],
      image: card.identifiers.scryfallId,
      artist: card.artist,
    }
  }
  console.log(`${deck.name}: ${decks[deck.id]!.length} different cards`)
}

const sorted = Object.fromEntries(Object.entries(cards).sort(([a], [b]) => a.localeCompare(b, 'en')))
await writeFile(new URL('../src/data/cards.json', import.meta.url), JSON.stringify({ decks, cards: sorted }, null, 1) + '\n')
