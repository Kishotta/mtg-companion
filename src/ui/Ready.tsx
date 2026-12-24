import type { Chosen } from './Setup.tsx'
import { CardImage } from './CardImage.tsx'
import { accent, deckById } from './decks.ts'

export function Ready({ chosen, onStart, onBack }: { chosen: Chosen; onStart: () => void; onBack: () => void }) {
  const first = chosen.players[chosen.first]
  const [near, far] = chosen.players
  return (
    <main className="setup ready" style={accent(first.deckId)}>
      <div>
        <h1>Set up together</h1>
        <p className="lead">You both do every step, each with your own deck.</p>
      </div>
      <ol>
        <li>
          Put your commander face up beside your deck. That spot is called the command zone.
          <ul className="commanders">
            {chosen.players.map((p, seat) => (
              <li key={seat} style={accent(p.deckId)}><CardImage name={deckById(p.deckId).commander} /><strong>{p.name}:</strong> {deckById(p.deckId).commander}</li>
            ))}
          </ul>
        </li>
        <li>Shuffle your other 99 cards. This face-down pile is your library.</li>
        <li>Draw seven cards. This is your opening hand.</li>
        <li>
          Keep your hand or redraw it. Three or four lands is ideal, and two or five can work. With fewer or more than that, redraw.
          <div className="redraw">
            <h2>How to redraw (a “mulligan”)</h2>
            <p>Shuffle your whole hand back into your library and draw seven new cards. You can do this more than once, but each redraw costs you a card.</p>
            <p>When you’re happy with a hand, pay for your redraws: pick one card from it for each redraw and put it on the bottom of your library.</p>
            <p><strong>Example:</strong> you redraw twice, then keep. Put two of your seven cards on the bottom and start with five.</p>
          </div>
        </li>
        <li>Lay the phone flat between you, with {near.name} at this end and {far.name} at the far end. The middle turns to face whoever needs to act.</li>
      </ol>
      <div className="setup-actions">
        <p className="lead"><strong>{first.name} takes the first turn.</strong> Start when you’re both ready.</p>
        <button type="button" className="primary" onClick={onStart}>Start {first.name}’s turn</button>
        <button type="button" onClick={onBack}>Back</button>
      </div>
    </main>
  )
}
