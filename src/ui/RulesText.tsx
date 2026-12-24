import { cards } from '../data/cards.ts'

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

export function CardList({ names }: { names: string[] }) {
  return (
    <ul className="cards">
      {names.map((name) => {
        const card = cards[name]!
        return (
          <li key={name}>
            <details>
              <summary>{name}</summary>
              <div className="card-text">
                <p className="card-type">
                  {card.type}
                  {card.pt && `, ${card.pt}`} {card.cost && <RulesText>{card.cost}</RulesText>}
                </p>
                <p><RulesText>{card.text}</RulesText></p>
              </div>
            </details>
          </li>
        )
      })}
    </ul>
  )
}
