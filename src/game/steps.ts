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

/** A place the turn guide stops. The short guide does several steps at once. */
export interface Stop {
  id: StepId
  name: string
  done: string
  covers: StepId[]
}

const everyStop: Stop[] = steps.map(({ id, name, done }) => ({ id, name, done, covers: [id] }))
const shortStops: Stop[] = [
  { id: 'untap', name: 'Untap and draw', done: 'I’ve drawn', covers: ['untap', 'upkeep', 'draw'] },
  { id: 'main1', name: 'First main phase', done: 'On to combat', covers: ['main1'] },
  { id: 'combat', name: 'Attack', done: 'Attackers are chosen', covers: ['combat', 'attack'] },
  { id: 'block', name: 'Block', done: 'Blocks are chosen', covers: ['block'] },
  { id: 'damage', name: 'Damage', done: 'Damage is dealt', covers: ['damage'] },
  { id: 'main2', name: 'Second main phase', done: 'I’m finished', covers: ['main2'] },
  { id: 'end', name: 'End your turn', done: 'Pass the turn', covers: ['end', 'cleanup'] },
]

/** The stops for whoever's turn it is, since each player picks their own guide. */
export const stopsFor = (game: Game) => (game.players[game.active].short ? shortStops : everyStop)
export const stopIndex = (game: Game) => stopsFor(game).findIndex((stop) => stop.covers.includes(game.step))

export const stepIndex = (id: StepId) => steps.findIndex((step) => step.id === id)

const usesMonarch = (game: Game) => game.players.some((p) => (deckCards[p.deckId] ?? []).some((name) => /\bmonarch\b/i.test(searchableText(name))))

/** What to do in a step, in order. [[Term]] or [[Term|words]] links to the glossary. */
export function guide(game: Game, id: StepId): string[] {
  const opponent = game.players[game.active === 0 ? 1 : 0].name
  const active = game.players[game.active].name
  switch (id) {
    case 'untap':
      return ['Untap all your [[Tapping|tapped]] cards.', 'Creatures you [[Summoning sickness|already had]] can now attack and use {T} abilities.']
    case 'upkeep':
      return ['Look for “At the beginning of your upkeep” on your cards and do what it [[Triggered ability|says]].', 'Nothing there? Move on.']
    case 'draw':
      return game.turn === 1
        ? ['Skip your draw. With two players, whoever goes first doesn’t draw on their first turn.']
        : ['Draw a card.']
    case 'main1':
      return [
        'Play a land. You get one each turn.',
        '[[Casting|Cast]] what you can afford: creatures, artifacts, enchantments, [[Planeswalker|planeswalkers]], sorceries or [[Command zone|your commander]].',
        'New creatures can’t attack this turn without [[Haste|haste]], so they can often wait until after combat.',
      ]
    case 'combat':
      return ['Say you’re going to combat.', `Pause so ${opponent} can [[Responding|respond]] by casting an instant or using an ability, such as one that taps a creature so it can’t attack.`, 'Usually they’ll just say “go ahead”.']
    case 'attack':
      return [
        `Choose which untapped creatures attack ${opponent}, then [[Tapping|tap]] them. Creatures with [[Vigilance|vigilance]] stay untapped.`,
        'Creatures that arrived this turn can’t attack unless they have [[Haste|haste]].',
        'Do any “whenever this attacks” abilities.',
      ]
    case 'block':
      return [
        'Choose which of your untapped creatures block, and which attacker each one blocks. You don’t have to block.',
        'Several creatures can block the same attacker. Blocking doesn’t tap them.',
        'Only [[Flying|flying]] or [[Reach|reach]] can block flying. [[Menace]] takes two or more blockers.',
        `Then you can both [[Responding|respond]] with instants or abilities, starting with ${active}.`,
      ]
    case 'damage':
      return [
        '[[First strike]] and [[Double strike|double strike]] creatures deal damage first.',
        'Then the rest deal damage at the same time. Attackers and their blockers hit each other for their [[Power and toughness|power]].',
        `Unblocked attackers hit ${opponent}. Take it off their life total.`,
        '[[Commander damage|Damage from a commander]]? Add it with the Commander button on the side of the player who was hit.',
        ...(usesMonarch(game) ? [`If ${opponent} is [[Monarch|the monarch]] and one of your creatures hit them, you become the monarch.`] : []),
        'Creatures with damage equal to their toughness, or more, are destroyed.',
      ]
    case 'main2':
      return ['Cast anything else you can afford.', 'Play a land if you haven’t yet.']
    case 'end':
      return [
        'Do any “At the beginning of your end step” abilities.',
        ...(usesMonarch(game) ? ['Has a card made you [[Monarch|the monarch]]? Then draw a card. If that hasn’t come up this game, skip this.'] : []),
        `Last chance for ${opponent} to [[Responding|respond]] with instants or abilities this turn.`,
      ]
    case 'cleanup':
      return ['More than seven cards in hand? [[Discard]] down to seven.', 'Damage on creatures wears off, and “until end of turn” effects end.']
  }
}

/** The short version of guide(), for players who know the steps. */
export function shortGuide(game: Game, id: StepId): string[] {
  const opponent = game.players[game.active === 0 ? 1 : 0].name
  const monarch = usesMonarch(game)
  switch (id) {
    case 'untap':
      return [game.turn === 1 ? 'Untap, do any upkeep abilities, and skip your draw this first turn.' : 'Untap, do any upkeep abilities, then draw a card.']
    case 'main1':
      return ['Play a land. Cast what helps you attack, and save the rest for later.']
    case 'combat':
      return ['Say you’re attacking, then [[Tapping|tap]] your attackers. New creatures need [[Haste|haste]].']
    case 'block':
      return ['Choose your blocks, or don’t block. Then you can both [[Responding|respond]].']
    case 'damage':
      return [
        `Deal damage. Unblocked attackers hit ${opponent}.`,
        `Count [[Commander damage|commander damage]]${monarch ? ', and see if [[Monarch|the monarch]] changes' : ''}.`,
      ]
    case 'main2':
      return ['Cast anything else. Play a land if you haven’t yet.']
    case 'end':
      return [`Do any end step abilities${monarch ? ', and draw if you’re [[Monarch|the monarch]]' : ''}.`, '[[Discard]] down to seven cards.']
    default:
      return guide(game, id)
  }
}

/** Cards in the decks that do something in this step. */
export function watchFor(game: Game, step: Step): string[] {
  const find = (deckId: string, pattern?: RegExp) => (pattern ? (deckCards[deckId] ?? []).filter((name) => pattern.test(searchableText(name))) : [])
  const own = game.players[game.active].deckId
  const other = game.players[game.active === 0 ? 1 : 0].deckId
  return [...new Set([...find(own, step.yours), ...find(own, step.each), ...find(other, step.each)])].filter((name) => cards[name])
}
