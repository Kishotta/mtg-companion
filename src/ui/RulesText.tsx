import { createContext, useContext } from 'react'
import { cards } from '../data/cards.ts'
import { cardNoise, linkTerms } from '../data/glossary.ts'
import { CardImage } from './CardImage.tsx'

const spoken: Record<string, string> = { T: 'tap', Q: 'untap', W: 'white mana', U: 'blue mana', B: 'black mana', R: 'red mana', G: 'green mana', C: 'colorless mana' }

/** Card text with {W}-style symbols drawn as mana pips. */
export function RulesText({ children }: { children: string }) {
  return (
    <>
      {children.split(/(\{[^}]+\}|\n)/).map((part, i) => {
        if (part === '\n') return <br key={i} />
        const symbol = /^\{(.+)\}$/.exec(part)?.[1]
        if (!symbol) return part
        return (
          <span key={i} className="pip" data-symbol={symbol} role="img" aria-label={spoken[symbol] ?? `${symbol} mana`}>
            {symbol === 'T' ? '⤵' : symbol}
          </span>
        )
      })}
    </>
  )
}

/** Rules text where [[Term]] or [[Term|words]] opens the glossary entry, and <<Card>> opens a card. */
export function LinkedText({ children, onTerm, onCard }: { children: string; onTerm: (name: string) => void; onCard?: (name: string) => void }) {
  return (
    <>
      {children.split(/(\[\[[^\]]+\]\][.,?]?|<<[^>]+>>)/).map((part, i) => {
        const card = /^<<(.+)>>$/.exec(part)?.[1]
        if (card) return <button key={i} type="button" className="term-link" aria-haspopup="dialog" onClick={() => onCard?.(card)}>{card}</button>
        const link = /^\[\[([^|\]]+)(?:\|([^\]]+))?\]\]([.,?]?)$/.exec(part)
        if (!link) return <RulesText key={i}>{part}</RulesText>
        return (
          // Keeps a comma or full stop from wrapping onto a line by itself.
          <span key={i} className="nowrap">
            <button type="button" className="term-link" aria-haspopup="dialog" onClick={() => onTerm(link[1]!)}>{link[2] ?? link[1]}</button>
            {link[3]}
          </span>
        )
      })}
    </>
  )
}

/** How links in card text open. `current` is the term on screen, which doesn't link to itself. */
export const LinkContext = createContext<{ open?: (term: string) => void; current?: string }>({})

/** Text where the first use of each glossary term is a link. Give `card` for text printed on a card. */
export function AutoLinked({ children, card }: { children: string; card?: string }) {
  const { open, current } = useContext(LinkContext)
  if (!open) return <RulesText>{children}</RulesText>
  return linkTerms(children, current ? [current] : [], card ? cardNoise(card) : undefined).map((piece, i) =>
    typeof piece === 'string' ? <RulesText key={i}>{piece}</RulesText> : <button key={i} type="button" className="term-link" aria-haspopup="dialog" onClick={() => open(piece.term)}>{piece.words}</button>,
  )
}

export function CardBody({ name }: { name: string }) {
  const card = cards[name]!
  return (
    <div className="card-body">
      <CardImage name={name} />
      <div>
        <p className="card-type">
          <AutoLinked>{card.type}</AutoLinked>
          {card.pt && `, ${card.pt}`} {card.cost && <RulesText>{card.cost}</RulesText>}
        </p>
        <p><AutoLinked card={name}>{card.text}</AutoLinked></p>
      </div>
    </div>
  )
}

export function CardList({ names }: { names: string[] }) {
  return (
    <ul className="cards">
      {names.map((name) => (
        <li key={name}>
          <details>
            <summary>{name}</summary>
            <div className="card-text"><CardBody name={name} /></div>
          </details>
        </li>
      ))}
    </ul>
  )
}
