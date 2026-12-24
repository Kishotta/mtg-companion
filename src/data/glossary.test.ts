import { existsSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { cards, deckCards } from './cards.ts'
import { cardNoise, glossary, glossaryFor, linkTerms, searchTerms, unexplainedKeywords } from './glossary.ts'
import { library } from './library.ts'

const names = (...decks: string[]) => glossaryFor(decks).map((term) => term.name)

describe('glossary', () => {
  it('explains every keyword on our cards', () => expect(unexplainedKeywords()).toEqual([]))

  it('finds every card that has a keyword', () => {
    const missed: string[] = []
    for (const term of glossaryFor(library.map((d) => d.id)).filter((t) => t.match)) {
      const words = [term.name, ...(term.covers ?? [])]
      const found = Object.values(term.usedBy).flat()
      for (const [name, card] of Object.entries(cards)) {
        // MTGJSON also tags landcycling cards as Cycling. We list them under Landcycling.
        if (term.name === 'Cycling' && card.keywords.includes('Typecycling')) continue
        if (card.keywords.some((k) => words.includes(k)) && !found.includes(name)) missed.push(`${term.name}: ${name}`)
      }
    }
    expect(missed).toEqual([])
  })

  it('has no entry that none of our decks use', () => {
    const used = names(...library.map((d) => d.id))
    expect(glossary.map((t) => t.name).filter((n) => !used.includes(n))).toEqual([])
  })

  it('only lists what the chosen decks need', () => {
    expect(names('angels', 'dragons')).not.toContain('Amass')
    expect(names('angels', 'mordor')).toContain('Amass')
    expect(names('angels', 'dragons')).toContain('Stack')
  })

  it('finds abilities that a card only grants', () => {
    expect(glossaryFor(['angels']).find((t) => t.name === 'Hexproof')?.usedBy.angels).toContain('Swiftfoot Boots')
  })

  it('searches terms, covered keywords and card names', () => {
    const terms = glossaryFor(['elves', 'mordor'])
    expect(searchTerms(terms, 'tram')[0]?.name).toBe('Trample')
    expect(searchTerms(terms, 'islandwalk')[0]?.name).toBe('Landwalk')
    expect(searchTerms(terms, 'lightning greaves').map((t) => t.name)).toContain('Shroud')
  })
})

it('has every deck in the library', () => {
  for (const deck of library) expect(deckCards[deck.id]).toContain(deck.commander)
})

it('has background art for every deck', () => {
  expect(library.filter((deck) => !existsSync(`public/art/${deck.id}.webp`)).map((deck) => deck.id)).toEqual([])
})

describe('links in text', () => {
  const links = (name: string, skip?: string[]) => linkTerms(cards[name]!.text, skip, cardNoise(name)).flatMap((piece) => (typeof piece === 'string' ? [] : [piece.term]))

  it('finds the terms on a card, once each', () => expect(links('Song of Eärendil')).toEqual(['Scry', 'Treasure', 'Token', 'Flying']))
  it('leaves out the term being read', () => expect(links('Song of Eärendil', ['Scry'])).not.toContain('Scry'))
  it('leaves out reminders and the card\u2019s own name', () => {
    expect(linkTerms('Reach Tower (It has flying.) has haste.', [], cardNoise('Reach Tower')).filter((p) => typeof p !== 'string')).toEqual([{ term: 'Haste', words: 'haste' }])
  })
  it('links only the word that matters', () => {
    expect(linkTerms('Counter target spell.')[0]).toEqual({ term: 'Counter (a spell)', words: 'Counter' })
    expect(linkTerms('Double strike')).toEqual([{ term: 'Double strike', words: 'Double strike' }])
    expect(linkTerms('Regenerate it.')[0]).toEqual({ term: 'Regenerate', words: 'Regenerate' })
  })
  it('never changes the words of a card', () => {
    for (const [name, { text }] of Object.entries(cards)) expect(linkTerms(text, [], cardNoise(name)).map((p) => (typeof p === 'string' ? p : p.words)).join('')).toBe(text)
  })
})
