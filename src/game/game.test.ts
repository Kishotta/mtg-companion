import { describe, expect, it } from 'vitest'
import { glossary } from '../data/glossary.ts'
import { actingSeat, commanderTax, lossReason, newGame, ownTurn, reduce, type Action, type Session } from './game.ts'
import { guide, shortGuide, steps, stopsFor, watchFor } from './steps.ts'

const start = (first: 0 | 1 = 0, decks = ['angels', 'dragons']) =>
  newGame({ players: [{ name: 'Ann', deckId: decks[0]! }, { name: 'Bo', deckId: decks[1]! }], life: 40, first })
const run = (session: Session, ...actions: Action[]) => actions.reduce(reduce, session)
const next: Action = { type: 'next' }
const wholeTurn = steps.map(() => next)

describe('turns', () => {
  it('walks every step, then passes the turn', () => {
    let session = start()
    const seen = steps.map(() => {
      const step = session.game.step
      session = reduce(session, next)
      return step
    })
    expect(seen).toEqual(steps.map((s) => s.id))
    expect(session.game).toMatchObject({ active: 1, turn: 2, step: 'untap' })
  })

  it('numbers turns per player', () => {
    expect(ownTurn(run(start(), ...wholeTurn).game)).toBe(1)
    expect(ownTurn(run(start(), ...wholeTurn, ...wholeTurn).game)).toBe(2)
  })

  it('skips the draw only on the very first turn', () => {
    expect(guide(start(1).game, 'draw')[0]).toMatch(/Skip/)
    expect(guide(run(start(1), ...wholeTurn).game, 'draw')).toEqual(['Draw a card.'])
  })

  it('hands blocking to the defender, then hands back', () => {
    const blocking = run(start(), { type: 'goTo', step: 'block' })
    expect(actingSeat(blocking.game)).toBe(1)
    expect(actingSeat(reduce(blocking, next).game)).toBe(0)
  })

  it('goes straight to the second main phase without attackers', () => {
    expect(run(start(), { type: 'goTo', step: 'attack' }, { type: 'noAttack' }).game.step).toBe('main2')
  })
})

describe('life and commanders', () => {
  it('takes commander damage off life, and gives it back', () => {
    const hit = run(start(), { type: 'commanderDamage', seat: 1, by: 5 })
    expect(hit.game.players[1]).toMatchObject({ life: 35, commanderDamage: 5 })
    expect(run(hit, { type: 'commanderDamage', seat: 1, by: -9 }).game.players[1]).toMatchObject({ life: 40, commanderDamage: 0 })
  })

  it('spots both ways to lose', () => {
    expect(lossReason(start().game.players[0])).toBeNull()
    expect(lossReason(run(start(), { type: 'commanderDamage', seat: 0, by: 20 }).game.players[0])).toBeNull()
    expect(lossReason(run(start(), { type: 'commanderDamage', seat: 0, by: 21 }).game.players[0])).toMatch(/commander/)
    expect(lossReason(run(start(), { type: 'life', seat: 0, by: -40 }).game.players[0])).toMatch(/life/)
  })

  it('adds two mana of tax per cast', () => {
    const cast: Action = { type: 'commanderCast', seat: 0, by: 1 }
    expect(commanderTax(run(start(), cast, cast).game.players[0])).toBe(4)
    expect(commanderTax(run(start(), { ...cast, by: -1 }).game.players[0])).toBe(0)
  })
})

describe('undo', () => {
  it('reverses the last change, including a passed turn', () => {
    const before = run(start(), { type: 'goTo', step: 'cleanup' })
    expect(run(before, next, { type: 'undo' })).toEqual(before)
  })
  it('does nothing at the start', () => {
    expect(run(start(), { type: 'undo' })).toEqual(start())
  })
})

it('only links to terms the glossary has', () => {
  const names = glossary.map((term) => term.name)
  const links = steps.flatMap((step) => guide(start().game, step.id)).flatMap((line) => [...line.matchAll(/\[\[([^|\]]+)/g)].map((m) => m[1]!))
  expect(links).toContain('Monarch')
  expect(links.filter((link) => !names.includes(link))).toEqual([])
})

describe('card reminders', () => {
  const step = (id: string) => steps.find((s) => s.id === id)!
  it('only uses "your" cards from the active player’s deck', () => {
    expect(watchFor(start(0).game, step('upkeep'))).toContain('Court of Grace')
    expect(watchFor(start(1).game, step('upkeep'))).not.toContain('Court of Grace')
  })
  it('uses "each combat" cards on both turns', () => {
    for (const seat of [0, 1] as const) expect(watchFor(start(seat, ['dinosaurs', 'angels']).game, step('combat'))).toContain('Unnatural Growth')
  })
  it('mentions the monarch only when a deck has it', () => {
    expect(guide(start().game, 'end').join()).toMatch(/monarch/)
    expect(guide(start(0, ['dinosaurs', 'elves']).game, 'end').join()).not.toMatch(/monarch/)
  })
})

describe('short turn guide', () => {
  const short = run(start(), { type: 'short', seat: 0, on: true })
  it('covers every step in fewer stops', () => {
    const stops = stopsFor(short.game)
    expect(stops.flatMap((stop) => stop.covers)).toEqual(steps.map((step) => step.id))
    let session = short
    for (const stop of stops) {
      expect(session.game.step).toBe(stop.id)
      session = reduce(session, next)
    }
    expect(session.game).toMatchObject({ active: 1, step: 'untap' })
  })
  it('is each player’s own choice', () => {
    expect(stopsFor(short.game)).toHaveLength(7)
    expect(stopsFor({ ...short.game, active: 1 })).toHaveLength(11)
  })
  it('keeps its place when switched mid-turn, and survives undo', () => {
    const drawing = run(start(), next, next, { type: 'short', seat: 0, on: true })
    expect(run(drawing, next).game.step).toBe('main1')
    expect(run(drawing, { type: 'undo' }).game.players[0].short).toBe(true)
  })
  it('only links to real terms', () => {
    const links = stopsFor(short.game).flatMap((stop) => shortGuide(short.game, stop.id)).flatMap((line) => [...line.matchAll(/\[\[([^|\]]+)/g)].map((m) => m[1]!))
    expect(links.filter((link) => !glossary.some((term) => term.name === link))).toEqual([])
  })
})
