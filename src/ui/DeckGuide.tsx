import { useState } from 'react'
import { guides } from '../data/guides.ts'
import { readCard, type Part } from '../data/reading.ts'
import { CardImage } from './CardImage.tsx'
import { useExplain } from './Explain.tsx'
import { AutoLinked, LinkContext, LinkedText, RulesText } from './RulesText.tsx'
import { Sheet } from './Sheet.tsx'
import { accent, deckById } from './decks.ts'

interface Props {
  deckId: string
  flipped?: boolean
  onClose: () => void
}

/** One page on how to play a deck. */
export function DeckGuide({ deckId, flipped, onClose }: Props) {
  const guide = guides[deckId]!
  const [explain, popup] = useExplain([deckId], flipped, accent(deckId))
  const linked = (text: string) => <LinkedText onTerm={explain.term} onCard={explain.card}>{text}</LinkedText>
  return (
    <>
      <Sheet title={deckById(deckId).name} flipped={flipped} full style={accent(deckId)} onClose={onClose}>
        <div className="page">
          <p className="lead">{linked(guide.win)}</p>
          <section>
            <h3>Your plan</h3>
            <ol>{guide.plan.map((line) => <li key={line}>{linked(line)}</li>)}</ol>
          </section>
          <section>
            <h3>A good first hand</h3>
            <p>{linked(guide.hand)}</p>
          </section>
          <section>
            <h3>Cards to look forward to</h3>
            <ul className="stars">
              {guide.cards.map(({ name, why }) => <li key={name}><button type="button" className="term-link" aria-haspopup="dialog" onClick={() => explain.card(name)}>{name}</button><br />{why}</li>)}
            </ul>
          </section>
          <section>
            <h3>Be careful</h3>
            <p>{linked(guide.careful)}</p>
          </section>
          <section>
            <h3>Words you’ll see a lot</h3>
            <p className="word-list">{guide.keywords.map((name) => <button key={name} type="button" className="term-link" aria-haspopup="dialog" onClick={() => explain.term(name)}>{name}</button>)}</p>
          </section>
        </div>
      </Sheet>
      {popup}
    </>
  )
}

/** Some notes already link the words they quote, so linking those twice would only add clutter. */
const linkedBelow = (part: Part) => part.where.startsWith('Middle') || /^(A k|K)eyword/.test(part.meaning)

/** Real cards from a deck, explained piece by piece. The notes stay beside the card, never on it. */
export function ReadACard({ deckId, flipped, onClose }: Props) {
  const { samples } = guides[deckId]!
  const [name, setName] = useState<string>(samples[0])
  const [explain, popup] = useExplain([deckId], flipped, accent(deckId))
  return (
    <>
      <Sheet title="How to read a card" flipped={flipped} full style={accent(deckId)} onClose={onClose}>
        <div className="glossary-tools chips samples" role="group" aria-label="Example card">
          {samples.map((sample) => <button key={sample} type="button" aria-pressed={sample === name} onClick={() => setName(sample)}>{sample}</button>)}
        </div>
        <div className="page reading" key={name}>
          <CardImage name={name} />
          <div>
            {readCard(name).map((part, i) => (
              <div key={i}>
                {part.where && <h3>{part.where}</h3>}
                <p className="quote">{linkedBelow(part) ? <RulesText>{part.quote}</RulesText> : <LinkContext value={{ open: explain.term }}><AutoLinked card={name}>{part.quote}</AutoLinked></LinkContext>}</p>
                <p><LinkedText onTerm={explain.term}>{part.meaning}</LinkedText></p>
              </div>
            ))}
          </div>
        </div>
      </Sheet>
      {popup}
    </>
  )
}
