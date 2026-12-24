import { useContext, useState, type CSSProperties, type ReactNode } from 'react'
import { findTerm, type ScopedTerm } from '../data/glossary.ts'
import { AutoLinked, CardBody, CardList, LinkContext } from './RulesText.tsx'
import { Sheet } from './Sheet.tsx'
import { accent, deckById } from './decks.ts'

export interface Explain {
  term: (name: string) => void
  card: (name: string) => void
}

type Page = { term?: string; card?: string }

/**
 * Opens terms and cards in pop-ups. Links inside one open another on top, and Back returns to
 * the one before, just as it was left. Render `popups` last.
 */
export function useExplain(deckIds: string[], flipped = false, style?: CSSProperties): [Explain, ReactNode] {
  const [trail, setTrail] = useState<Page[]>([])
  // Going to a page that's already open goes back to it, so circles don't pile up.
  const go = (page: Page) => setTrail((pages) => {
    const seen = pages.findIndex((p) => p.term === page.term && p.card === page.card)
    return seen >= 0 ? pages.slice(0, seen + 1) : [...pages, page]
  })
  const explain = { term: (term: string) => go({ term }), card: (card: string) => go({ card }) }
  const back = () => setTrail((pages) => pages.slice(0, -1))
  const popups = trail.map((page, i) => {
    const term = page.term ? findTerm(page.term, deckIds) : undefined
    return (
      <Sheet key={`${i} ${page.term ?? page.card}`} title={page.term ?? page.card!} flipped={flipped} covered={i < trail.length - 1} style={style} onBack={i > 0 ? back : undefined} onClose={() => setTrail([])}>
        <LinkContext value={{ open: explain.term }}>
          {term && <TermBody term={term} deckIds={deckIds} />}
          {page.card && <div><CardBody name={page.card} /></div>}
        </LinkContext>
      </Sheet>
    )
  })
  return [explain, popups]
}

/** What a term means, and which cards in these decks use it. */
export function TermBody({ term, deckIds }: { term: ScopedTerm; deckIds: string[] }) {
  const { open } = useContext(LinkContext)
  return (
    <LinkContext value={{ open, current: term.name }}>
      <div>
        <p><AutoLinked>{term.text}</AutoLinked></p>
        {term.twoPlayer && <p className="two-player"><strong>With two players:</strong> <AutoLinked>{term.twoPlayer}</AutoLinked></p>}
        {Object.entries(term.usedBy).filter(([id]) => deckIds.includes(id)).map(([id, names]) => (
          <details key={id} className="used-by" style={accent(id)}>
            <summary>{names.length} {names.length === 1 ? 'card' : 'cards'} in {deckById(id).name}</summary>
            <CardList names={names} />
          </details>
        ))}
      </div>
    </LinkContext>
  )
}
