import type { CSSProperties } from 'react'
import { library } from '../data/library.ts'

export const deckById = (id: string) => library.find((deck) => deck.id === id)!
export const accent = (deckId: string) => ({ '--accent': deckById(deckId).color }) as CSSProperties
