import { steps, stepIndex, type StepId } from './steps.ts'

export type Seat = 0 | 1

export interface Player {
  name: string
  deckId: string
  life: number
  /** Combat damage taken from the opponent's commander. */
  commanderDamage: number
  /** Times this player has cast their own commander from the command zone. */
  commanderCasts: number
}

export interface Game {
  players: [Player, Player]
  active: Seat
  /** Counts every player's turn, so the second player's first turn is 2. */
  turn: number
  step: StepId
}

export interface Session {
  game: Game
  history: Game[]
}

export type Action =
  | { type: 'life'; seat: Seat; by: number }
  | { type: 'commanderDamage'; seat: Seat; by: number }
  | { type: 'commanderCast'; seat: Seat; by: number }
  | { type: 'next' }
  | { type: 'noAttack' }
  | { type: 'goTo'; step: StepId }
  | { type: 'undo' }

export const LETHAL_COMMANDER_DAMAGE = 21
const HISTORY_LIMIT = 200

export const other = (seat: Seat): Seat => (seat === 0 ? 1 : 0)

export function newGame(setup: { players: [Pick<Player, 'name' | 'deckId'>, Pick<Player, 'name' | 'deckId'>]; life: number; first: Seat }): Session {
  const player = (p: Pick<Player, 'name' | 'deckId'>): Player => ({ name: p.name, deckId: p.deckId, life: setup.life, commanderDamage: 0, commanderCasts: 0 })
  return {
    game: { players: [player(setup.players[0]), player(setup.players[1])], active: setup.first, turn: 1, step: 'untap' },
    history: [],
  }
}

/** Who has to act now. The defending player chooses blocks. */
export const actingSeat = (game: Game): Seat => (game.step === 'block' ? other(game.active) : game.active)

/** This player's own turn number, starting at 1. */
export const ownTurn = (game: Game) => Math.ceil(game.turn / 2)

export const commanderTax = (player: Player) => player.commanderCasts * 2

export function lossReason(player: Player): string | null {
  if (player.life <= 0) return 'out of life'
  if (player.commanderDamage >= LETHAL_COMMANDER_DAMAGE) return `${player.commanderDamage} commander damage`
  return null
}

export function reduce(session: Session, action: Action): Session {
  if (action.type === 'undo') {
    const previous = session.history.at(-1)
    return previous ? { game: previous, history: session.history.slice(0, -1) } : session
  }
  const game = apply(session.game, action)
  return game === session.game ? session : { game, history: [...session.history, session.game].slice(-HISTORY_LIMIT) }
}

function apply(game: Game, action: Exclude<Action, { type: 'undo' }>): Game {
  switch (action.type) {
    case 'life':
      return action.by === 0 ? game : update(game, action.seat, (p) => ({ ...p, life: p.life + action.by }))
    case 'commanderDamage': {
      // Commander damage is also ordinary damage, so life moves with it.
      const by = Math.max(action.by, -game.players[action.seat].commanderDamage)
      return by === 0 ? game : update(game, action.seat, (p) => ({ ...p, commanderDamage: p.commanderDamage + by, life: p.life - by }))
    }
    case 'commanderCast': {
      const by = Math.max(action.by, -game.players[action.seat].commanderCasts)
      return by === 0 ? game : update(game, action.seat, (p) => ({ ...p, commanderCasts: p.commanderCasts + by }))
    }
    case 'next': {
      const next = steps[stepIndex(game.step) + 1]
      return next ? { ...game, step: next.id } : { ...game, active: other(game.active), turn: game.turn + 1, step: 'untap' }
    }
    case 'noAttack':
      return { ...game, step: 'main2' }
    case 'goTo':
      return action.step === game.step ? game : { ...game, step: action.step }
  }
}

function update(game: Game, seat: Seat, change: (player: Player) => Player): Game {
  const players: [Player, Player] = [...game.players]
  players[seat] = change(players[seat])
  return { ...game, players }
}
