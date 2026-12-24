import type { Chosen } from './Setup.tsx'
import { accent, deckById } from './decks.ts'

export function Ready({ chosen, onStart, onBack }: { chosen: Chosen; onStart: () => void; onBack: () => void }) {
  const first = chosen.players[chosen.first]
  return (
    <main className="setup ready" style={accent(first.deckId)}>
      <h1>{first.name} goes first</h1>
      <ol>
        <li>Put your commanders face up beside your decks: {chosen.players.map((p) => `${deckById(p.deckId).commander} for ${p.name}`).join(', and ')}. That spot is the command zone.</li>
        <li>Shuffle the other 99 cards. That’s your library.</li>
        <li>Draw seven cards each.</li>
        <li>Three or four lands is a good hand. One or none, or nearly all lands? Shuffle it back and draw seven again. When you keep, put one card on the bottom of your library for each redraw.</li>
        <li>Lay the phone flat between you. The middle turns to face whoever needs to act.</li>
      </ol>
      <div className="setup-actions">
        <button type="button" className="primary" onClick={onStart}>Start {first.name}’s turn</button>
        <button type="button" onClick={onBack}>Back</button>
      </div>
    </main>
  )
}
