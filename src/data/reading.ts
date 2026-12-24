import { cards } from './cards.ts'
import { glossary } from './glossary.ts'

export interface Part {
  where: string
  /** The words on the card. */
  quote: string
  /** Uses [[Term]] links. */
  meaning: string
}

const colors: Record<string, string> = { W: 'white', U: 'blue', B: 'black', R: 'red', G: 'green' }
const words = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten']
const isSpell = (type: string) => /\b(Instant|Sorcery)\b/.test(type)

export function explainCost(cost: string): string {
  const symbols = [...cost.matchAll(/\{([^}]+)\}/g)].map((m) => m[1]!)
  const generic = symbols.filter((s) => /^\d+$/.test(s)).reduce((sum, s) => sum + Number(s), 0)
  const counts = Object.entries(colors).map(([s, color]) => [symbols.filter((x) => x === s).length, color] as const).filter(([n]) => n > 0)
  const colored = counts.map(([n, color]) => `${words[n]} ${color}`)
  const total = generic + counts.reduce((sum, [n]) => sum + n, 0)
  const list = colored.length > 1 ? `${colored.slice(0, -1).join(', ')} and ${colored.at(-1)}` : colored[0]
  const any = `${words[generic] ?? generic}`
  const pay = !list ? `${any} mana of any color` : generic ? `${list} mana, plus ${any} of any color. That’s ${total} in total` : `${list} mana`
  return `What you pay to [[Casting|cast]] it: ${pay}.`
}

function explainType(type: string, text: string): string {
  const quick = /\bInstant\b/.test(type) || /^Flash\b/m.test(text)
  const when = quick
    ? 'You can cast it at almost any time, even on your opponent’s turn.'
    : 'You can only cast it in one of your own main phases.'
  const after = isSpell(type) ? 'It happens once, then goes to your graveyard.' : 'It stays on the battlefield.'
  return `${when} ${after}${/\bLegendary\b/.test(type) ? ' [[Legend rule|Legendary]] means you can only have one of it out at a time.' : ''}`
}

/** What sort of ability a line is, which tells you when it happens. */
export function explainLine(line: string, type: string): string {
  const plain = line.replace(/\([^)]*\)/g, '').trim()
  const keywords = plain.split(',').map((word) => glossary.find((term) => term.kind === 'Ability' && term.name.toLowerCase() === word.trim().toLowerCase()))
  if (keywords.every((term) => term)) return `${keywords.length > 1 ? 'Keywords' : 'A keyword'}, short for a longer rule: ${keywords.map((term) => `[[${term!.name}]]`).join(', ')}`
  if (/^Equip \{/.test(plain)) return 'Pay this in your main phase to [[Equip|attach it]] to one of your creatures.'
  if (/^This spell costs/.test(plain)) return 'Changes what you pay as you cast it.'
  if (isSpell(type)) return 'What happens when you cast it.'
  const ability = plain.replace(/^[A-Z][\w’' ]+ — /, '')
  if (/^At /.test(ability)) return 'Happens by itself at that point in the turn. It’s a [[Triggered ability|triggered ability]].'
  if (/^When(ever)? /.test(ability)) return `Happens by itself ${/^Whenever/.test(ability) ? 'every time' : 'when'} the first part comes true. It’s a [[Triggered ability|triggered ability]].`
  const cost = /^([^."]+): /.exec(ability)?.[1]
  if (cost) return `Your choice. Pay what’s before the colon to get what’s after it.${cost.includes('{T}') ? ' {T} means [[Tapping|tap]] this card.' : ''}${cost.includes('{T}') && /Creature/.test(type) ? ' A creature has to [[Summoning sickness|wait a turn]] first.' : ''}`
  return 'Always on while this is on the battlefield.'
}

export function readCard(name: string): Part[] {
  const { cost, type, text, pt } = cards[name]!
  const [power, toughness] = pt?.split('/') ?? []
  const lines = text.split('\n').map((quote) => ({ quote, meaning: explainLine(quote, type) }))
  return [
    { where: 'Top right: cost', quote: cost, meaning: explainCost(cost) },
    { where: 'Middle: type', quote: type, meaning: explainType(type, text) },
    ...lines.map(({ quote, meaning }, i) => ({
      where: i === 0 ? 'Text box: what it does' : '',
      quote,
      meaning: lines.findIndex((line) => line.meaning === meaning) < i ? 'Works the same way as the one above.' : meaning,
    })),
    ...(pt ? [{ where: 'Bottom right: size', quote: pt, meaning: `[[Power and toughness]]: it deals ${power} damage in combat, and ${toughness} damage in one turn destroys it.` }] : []),
  ]
}
