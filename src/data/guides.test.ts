import { expect, it } from 'vitest'
import { cards, deckCards } from './cards.ts'
import { findTerm, glossary } from './glossary.ts'
import { guides } from './guides.ts'
import { library } from './library.ts'
import { explainCost, explainLine, readCard } from './reading.ts'

const missing = (text: string) => [...text.matchAll(/\[\[([^|\]]+)/g)].map((m) => m[1]!).filter((name) => !glossary.some((term) => term.name === name))

it.each(library)('has a guide for $name that only mentions its own cards and keywords', ({ id, commander }) => {
  const guide = guides[id]!
  const text = [guide.win, ...guide.plan, guide.hand, guide.careful].join('\n')
  const named = [...guide.cards.map((c) => c.name), ...guide.samples, ...[...text.matchAll(/<<([^>]+)>>/g)].map((m) => m[1]!)]
  expect(named.filter((name) => !deckCards[id]!.includes(name))).toEqual([])
  expect(missing(text)).toEqual([])
  expect(guide.keywords.filter((name) => !findTerm(name, [id])?.usedBy[id])).toEqual([])
  expect(guide.samples[0]).toBe(commander)
  expect(cards[guide.samples[1]]!.type).toMatch(/Instant|Sorcery/)
  expect(cards[guide.samples[2]]!.type).toMatch(/Artifact|Enchantment/)
  expect(guide.samples.flatMap((name) => readCard(name).flatMap((part) => missing(part.meaning)))).toEqual([])
})

it('reads costs aloud', () => {
  expect(explainCost('{4}{R}{R}')).toMatch(/two red mana, plus four of any color\. That’s 6 in total/)
  expect(explainCost('{W}')).toMatch(/: one white mana\.$/)
  expect(explainCost('{5}{U}{B}{R}')).toMatch(/one blue, one black and one red mana, plus five/)
})

it('only says "the one above" when it is right above', () => {
  for (const name of Object.values(guides).flatMap((guide) => guide.samples)) {
    const parts = readCard(name).map((part) => part.meaning)
    parts.forEach((meaning, i) => {
      if (meaning.startsWith('Works the same')) expect(explainLine(readCard(name)[i]!.quote, cards[name]!.type)).toBe(explainLine(readCard(name)[i - 1]!.quote, cards[name]!.type))
    })
  }
})

it('tells kinds of ability apart', () => {
  expect(explainLine('Flying, vigilance', 'Creature')).toMatch(/\[\[Flying\]\], \[\[Vigilance\]\]/)
  expect(explainLine('Whenever another Dragon enters, draw a card.', 'Creature')).toMatch(/by itself every time/)
  expect(explainLine('Will of the council — At the beginning of combat on your turn, vote.', 'Creature')).toMatch(/point in the turn/)
  expect(explainLine('{T}: Add {W}.', 'Creature')).toMatch(/before the colon.*wait a turn/)
  expect(explainLine('{T}: Add {C}.', 'Artifact')).not.toMatch(/wait a turn/)
  expect(explainLine('Creatures you control get +1/+1.', 'Enchantment')).toMatch(/Always on/)
})
