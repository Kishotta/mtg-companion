import { cards, deckCards, searchableText } from '../data/cards.ts'
import type { Game } from './game.ts'

export type StepId = 'untap' | 'upkeep' | 'draw' | 'main1' | 'combat' | 'attack' | 'block' | 'damage' | 'main2' | 'end' | 'cleanup'

export interface Step {
  id: StepId
  phase: 'Beginning' | 'First main' | 'Combat' | 'Second main' | 'Ending'
  name: string
  done: string
  /** Finds cards to remember now. "each" ones count for both players. */
  yours?: RegExp
  each?: RegExp
}

export const steps: Step[] = [
  { id: 'untap', phase: 'Beginning', name: 'Untap', done: 'Everything’s untapped' },
  { id: 'upkeep', phase: 'Beginning', name: 'Upkeep', done: 'Upkeep’s done', yours: /beginning of (your|each player's) upkeep/i, each: /beginning of each (upkeep|player's upkeep)/i },
  { id: 'draw', phase: 'Beginning', name: 'Draw', done: 'I’ve drawn', yours: /beginning of (your|each player's) draw step/i, each: /beginning of each (draw step|player's draw step)/i },
  { id: 'main1', phase: 'First main', name: 'First main phase', done: 'On to combat', yours: /beginning of your (first|precombat) main|^Enchantment — Saga/im },
  { id: 'combat', phase: 'Combat', name: 'Start of combat', done: 'Choose attackers', yours: /beginning of combat on your turn/i, each: /beginning of each combat/i },
  { id: 'attack', phase: 'Combat', name: 'Attack', done: 'Attackers are chosen' },
  { id: 'block', phase: 'Combat', name: 'Block', done: 'Blocks are chosen' },
  { id: 'damage', phase: 'Combat', name: 'Damage', done: 'Damage is dealt' },
  { id: 'main2', phase: 'Second main', name: 'Second main phase', done: 'I’m finished' },
  { id: 'end', phase: 'Ending', name: 'End step', done: 'End step’s done', yours: /beginning of your end step/i, each: /beginning of (each|the) end step/i },
  { id: 'cleanup', phase: 'Ending', name: 'Clean up', done: 'Pass the turn' },
]

export const stepIndex = (id: StepId) => steps.findIndex((step) => step.id === id)

const usesMonarch = (game: Game) => game.players.some((p) => (deckCards[p.deckId] ?? []).some((name) => /\bmonarch\b/i.test(searchableText(name))))

/** What to do in a step, in order. */
export function guide(game: Game, id: StepId): string[] {
  const opponent = game.players[game.active === 0 ? 1 : 0].name
  const active = game.players[game.active].name
  switch (id) {
    case 'untap':
      return ['Untap all your tapped cards.', 'Creatures you already had can now attack and use {T} abilities.']
    case 'upkeep':
      return ['Look for “At the beginning of your upkeep” on your cards and do what it says.', 'Nothing there? Move on.']
    case 'draw':
      return game.turn === 1
        ? ['Skip your draw. With two players, whoever goes first doesn’t draw on their first turn.']
        : ['Draw a card.']
    case 'main1':
      return [
        'Play a land. You get one each turn.',
        'Cast what you can afford: creatures, artifacts, enchantments, planeswalkers, sorceries or your commander.',
        'New creatures can’t attack this turn without haste, so they can often wait until after combat.',
      ]
    case 'combat':
      return ['Say you’re going to combat.', `${opponent} can respond now, before you choose attackers.`]
    case 'attack':
      return [
        `Choose which untapped creatures attack ${opponent}, then tap them. Creatures with vigilance stay untapped.`,
        'Creatures that arrived this turn can’t attack unless they have haste.',
        'Do any “whenever this attacks” abilities.',
      ]
    case 'block':
      return [
        'Choose which of your untapped creatures block, and which attacker each one blocks. You don’t have to block.',
        'Several creatures can block the same attacker. Blocking doesn’t tap them.',
        'Only flying or reach can block flying. Menace takes two or more blockers.',
        `Then you can both cast instants, starting with ${active}.`,
      ]
    case 'damage':
      return [
        'First strike and double strike creatures deal damage first.',
        'Then the rest deal damage at the same time. Attackers and their blockers hit each other for their power.',
        `Unblocked attackers hit ${opponent}. Take it off their life total.`,
        'Damage from a commander? Add it with the Commander button on the side of the player who was hit.',
        'Creatures with damage equal to their toughness, or more, are destroyed.',
      ]
    case 'main2':
      return ['Cast anything else you can afford.', 'Play a land if you haven’t yet.']
    case 'end':
      return [
        'Do any “At the beginning of your end step” abilities.',
        ...(usesMonarch(game) ? ['If you’re the monarch, draw a card.'] : []),
        `Last chance for ${opponent} to cast instants this turn.`,
      ]
    case 'cleanup':
      return ['More than seven cards in hand? Discard down to seven.', 'Damage on creatures wears off, and “until end of turn” effects end.']
  }
}

/** Cards in the decks that do something in this step. */
export function watchFor(game: Game, step: Step): string[] {
  const find = (deckId: string, pattern?: RegExp) => (pattern ? (deckCards[deckId] ?? []).filter((name) => pattern.test(searchableText(name))) : [])
  const own = game.players[game.active].deckId
  const other = game.players[game.active === 0 ? 1 : 0].deckId
  return [...new Set([...find(own, step.yours), ...find(own, step.each), ...find(other, step.each)])].filter((name) => cards[name])
}
