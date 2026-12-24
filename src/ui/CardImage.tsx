import { useState } from 'react'
import { cards } from '../data/cards.ts'
import { deckById } from './decks.ts'

const url = (name: string, kind: 'art_crop' | 'normal') => {
  const id = cards[name]!.image
  return `https://cards.scryfall.io/${kind}/front/${id[0]}/${id[1]}/${id}.jpg`
}

/** The whole card. Shows nothing if it can't load, because the text is always there too. */
export function CardImage({ name }: { name: string }) {
  const [failed, setFailed] = useState<string>()
  if (failed === name) return null
  return <img className="card-image" src={url(name, 'normal')} alt={`${name} card`} width={488} height={680} loading="lazy" crossOrigin="anonymous" onError={() => setFailed(name)} />
}

/** The deck's commander, just the picture, with its credit. */
export function CommanderArt({ deckId }: { deckId: string }) {
  const { commander: name, artFocus } = deckById(deckId)
  const [failed, setFailed] = useState<string>()
  if (failed === name) return null
  return (
    <figure className="art">
      <img key={name} src={url(name, 'art_crop')} alt={name} style={{ objectPosition: `50% ${artFocus}%` }} crossOrigin="anonymous" onError={() => setFailed(name)} />
      <figcaption>Art by {cards[name]!.artist}. © Wizards of the Coast</figcaption>
    </figure>
  )
}

/**
 * Faint art behind a player's life total, from Wizards' own site (see the README).
 * Don't use Scryfall's images here: they ask that theirs aren't tinted.
 */
export function PanelArt({ deckId }: { deckId: string }) {
  const [failed, setFailed] = useState(false)
  if (failed) return null
  return <img className="panel-art" src={`/art/${deckId}.webp`} alt="" onError={() => setFailed(true)} />
}
