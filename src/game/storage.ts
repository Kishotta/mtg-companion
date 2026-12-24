import { library } from '../data/library.ts'
import type { Session } from './game.ts'
import { stepIndex } from './steps.ts'

const GAME = 'mtg-companion/game/v1'
const SETUP = 'mtg-companion/setup/v1'

export interface SavedSetup {
  names: [string, string]
  decks: [string, string]
  life: number
  /** Who uses the short turn guide. */
  short?: [boolean, boolean]
}

function read<T>(key: string, valid: (value: T) => boolean): T | null {
  try {
    const value = JSON.parse(localStorage.getItem(key) ?? 'null') as T | null
    return value && valid(value) ? value : null
  } catch {
    return null // Damaged, or storage is blocked. Start fresh.
  }
}

function write(key: string, value: unknown) {
  try {
    if (value === null) localStorage.removeItem(key)
    else localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // The game still works, it just won't survive a reload.
  }
}

const hasDeck = (id: string) => library.some((deck) => deck.id === id)

export const loadGame = () => read<Session>(GAME, (s) => s.game.players.every((p) => hasDeck(p.deckId)) && stepIndex(s.game.step) >= 0 && Array.isArray(s.history))
export const saveGame = (session: Session | null) => write(GAME, session)
export const loadSetup = () => read<SavedSetup>(SETUP, (s) => s.decks.every(hasDeck) && s.names.length === 2 && s.life > 0)
export const saveSetup = (setup: SavedSetup) => write(SETUP, setup)
