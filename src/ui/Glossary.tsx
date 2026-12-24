import { useMemo, useState } from 'react'
import { glossaryFor, searchTerms, type ScopedTerm } from '../data/glossary.ts'
import { CardList, RulesText } from './RulesText.tsx'
import { Sheet } from './Sheet.tsx'
import { accent, deckById } from './decks.ts'

export function Glossary({ deckIds, flipped, onClose }: { deckIds: string[]; flipped?: boolean; onClose: () => void }) {
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState('all')
  const terms = useMemo(() => glossaryFor(deckIds), [deckIds])
  const scoped = terms.filter((term) => filter === 'all' || (filter === 'basics' ? term.kind === 'Basics' : term.usedBy[filter]))
  const shown = searchTerms(scoped, query)
  const filters = [['all', 'All'], ...deckIds.map((id) => [id, deckById(id).name]), ['basics', 'Basics']] as [string, string][]

  return (
    <Sheet title="Glossary" flipped={flipped} full onClose={onClose}>
      <div className="glossary-tools">
        <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search a keyword or card" aria-label="Search a keyword or card" autoComplete="off" />
        <div className="chips" role="group" aria-label="Show terms from">
          {filters.map(([id, label]) => (
            <button key={id} type="button" aria-pressed={filter === id} style={deckIds.includes(id) ? accent(id) : undefined} onClick={() => setFilter(id)}>{label}</button>
          ))}
        </div>
      </div>
      <div className="terms" key={`${filter}/${query}`}>
        {shown.length === 0 && (
          <p className="empty">
            Nothing matches “{query}” here.{' '}
            {filter !== 'all' && <button type="button" className="link" onClick={() => setFilter('all')}>Search all terms</button>}
          </p>
        )}
        {shown.map((term) => (
          <article key={term.name}>
            <h3>{term.name} <small>{term.kind}{term.rule && `, rule ${term.rule}`}</small></h3>
            <TermBody term={term} deckIds={deckIds.includes(filter) ? [filter] : deckIds} />
          </article>
        ))}
      </div>
    </Sheet>
  )
}

/** What a term means, and which cards in these decks use it. */
export function TermBody({ term, deckIds }: { term: ScopedTerm; deckIds: string[] }) {
  return (
    <div>
      <p><RulesText>{term.text}</RulesText></p>
      {term.twoPlayer && <p className="two-player"><strong>With two players:</strong> <RulesText>{term.twoPlayer}</RulesText></p>}
      {Object.entries(term.usedBy).filter(([id]) => deckIds.includes(id)).map(([id, names]) => (
        <details key={id} className="used-by" style={accent(id)}>
          <summary>{names.length} {names.length === 1 ? 'card' : 'cards'} in {deckById(id).name}</summary>
          <CardList names={names} />
        </details>
      ))}
    </div>
  )
}
