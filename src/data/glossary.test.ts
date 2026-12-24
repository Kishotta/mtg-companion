import { existsSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { cards, deckCards } from './cards.ts'
import { glossary, glossaryFor, searchTerms, unexplainedKeywords } from './glossary.ts'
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
