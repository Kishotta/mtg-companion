import { useState } from 'react'
import { library } from '../data/library.ts'
import type { Seat } from '../game/game.ts'
import { loadSetup, saveSetup, type SavedSetup } from '../game/storage.ts'
import { Glossary } from './Glossary.tsx'
import { CommanderArt } from './CardImage.tsx'
import { accent, deckById } from './decks.ts'

const allDecks = library.map((deck) => deck.id)
const LIVES = [20, 30, 40]
const seats = [0, 1] as const

export interface Chosen {
  players: [{ name: string; deckId: string }, { name: string; deckId: string }]
  life: number
  first: Seat
}

export function Setup({ onStart }: { onStart: (chosen: Chosen) => void }) {
  const [setup, setSetup] = useState<SavedSetup>(() => loadSetup() ?? { names: ['', ''], decks: ['angels', 'dinosaurs'], life: 40 })
  const [first, setFirst] = useState<Seat | 'random'>('random')
  const [glossary, setGlossary] = useState(false)
  const name = (seat: Seat) => setup.names[seat].trim() || `Player ${seat + 1}`

  const pick = (seat: Seat, id: string) =>
    setSetup((s) => {
      const decks: [string, string] = [...s.decks]
      // There's only one copy of each deck, so taking the other player's swaps them.
      if (decks[seat === 0 ? 1 : 0] === id) decks[seat === 0 ? 1 : 0] = decks[seat]
      decks[seat] = id
      return { ...s, decks }
    })

  const start = () => {
    saveSetup(setup)
    onStart({
      players: [{ name: name(0), deckId: setup.decks[0] }, { name: name(1), deckId: setup.decks[1] }],
      life: setup.life,
      first: first === 'random' ? (Math.random() < 0.5 ? 0 : 1) : first,
    })
  }

  return (
    <main className="setup">
      <h1>Who’s playing what?</h1>
      {seats.map((seat) => (
        <section key={seat} className="player-setup" style={accent(setup.decks[seat])}>
          <label>
            <span>{seat === 0 ? 'This side of the phone' : 'Far side of the phone'}</span>
            <input value={setup.names[seat]} maxLength={16} placeholder={`Player ${seat + 1}`} autoComplete="off" onChange={(e) => setSetup((s) => ({ ...s, names: s.names.map((n, i) => (i === seat ? e.target.value : n)) as [string, string] }))} />
          </label>
          <div className="deck-grid" role="radiogroup" aria-label={`Deck for ${name(seat)}`}>
            {library.map((deck) => (
              <label key={deck.id} style={accent(deck.id)}>
                <input type="radio" name={`deck-${seat}`} checked={setup.decks[seat] === deck.id} onChange={() => pick(seat, deck.id)} />
                <span>{deck.name}</span>
              </label>
            ))}
          </div>
          <CommanderArt deckId={setup.decks[seat]} />
          <p className="deck-plan">
            <strong>{deckById(setup.decks[seat]).commander}.</strong> {deckById(setup.decks[seat]).plan}.
            {deckById(setup.decks[seat]).level === 'advanced' && ' A trickier deck, best after a few games.'}
          </p>
        </section>
      ))}

      <section className="options">
        <h2 id="life-label">Starting life</h2>
        <div className="chips" role="group" aria-labelledby="life-label">
          {LIVES.map((life) => (
            <button key={life} type="button" aria-pressed={setup.life === life} onClick={() => setSetup((s) => ({ ...s, life }))}>{life}</button>
          ))}
          <span className="stepper">
            <button type="button" aria-label="One less" onClick={() => setSetup((s) => ({ ...s, life: Math.max(1, s.life - 1) }))}>−</button>
            <output aria-label="Starting life">{setup.life}</output>
            <button type="button" aria-label="One more" onClick={() => setSetup((s) => ({ ...s, life: Math.min(999, s.life + 1) }))}>+</button>
          </span>
        </div>
        <p className="hint">Commander is normally 40. Try 30 for a shorter game.</p>
        <h2 id="first-label">Who goes first?</h2>
        <div className="chips" role="group" aria-labelledby="first-label">
          <button type="button" aria-pressed={first === 'random'} onClick={() => setFirst('random')}>Pick for us</button>
          {seats.map((seat) => (
            <button key={seat} type="button" aria-pressed={first === seat} onClick={() => setFirst(seat)}>{name(seat)}</button>
          ))}
        </div>
      </section>

      <div className="setup-actions">
        <button type="button" className="primary" onClick={start}>Set up the table</button>
        <button type="button" onClick={() => setGlossary(true)}>Browse the glossary</button>
      </div>
      <p className="legal">Unofficial Fan Content permitted under the Fan Content Policy. Not approved or endorsed by Wizards. Portions of the materials used are property of Wizards of the Coast. © Wizards of the Coast LLC. Card data from MTGJSON, images from Scryfall.</p>
      {glossary && <Glossary deckIds={allDecks} onClose={() => setGlossary(false)} />}
    </main>
  )
}
