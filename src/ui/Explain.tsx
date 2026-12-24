import { useState, type CSSProperties, type ReactNode } from 'react'
import { findTerm } from '../data/glossary.ts'
import { TermBody } from './Glossary.tsx'
import { CardBody } from './RulesText.tsx'
import { Sheet } from './Sheet.tsx'

export interface Explain {
  term: (name: string) => void
  card: (name: string) => void
}

/** Opens a term or a card in a pop-up on top of whatever's showing. Render `popup` last. */
export function useExplain(deckIds: string[], flipped = false, style?: CSSProperties): [Explain, ReactNode] {
  const [open, setOpen] = useState<{ term?: string; card?: string } | null>(null)
  const term = open?.term ? findTerm(open.term, deckIds) : undefined
  const popup = open && (
    <Sheet title={open.term ?? open.card!} flipped={flipped} style={style} onClose={() => setOpen(null)}>
      {term && <TermBody term={term} deckIds={deckIds} />}
      {open.card && <div><CardBody name={open.card} /></div>}
    </Sheet>
  )
  return [{ term: (name) => setOpen({ term: name }), card: (name) => setOpen({ card: name }) }, popup]
}
