import raw from './cards.json'

export interface Card {
  cost: string
  type: string
  text: string
  pt?: string
  keywords: string[]
  /** Scryfall ID of the printing in our deck. */
  image: string
  artist: string
}

export const cards = raw.cards as Record<string, Card>
export const deckCards = raw.decks as Record<string, string[]>

/** What a card does, without the (reminder text) or its own name, so searches don't match those. */
export function searchableText(name: string): string {
  const card = cards[name]!
  const text = card.text.replace(/\([^)]*\)/g, '').replaceAll(name, 'this')
  return `${card.type}\n${text}`
}
