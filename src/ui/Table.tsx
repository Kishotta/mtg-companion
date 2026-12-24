import { useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type Dispatch } from 'react'
import { actingSeat, commanderTax, LETHAL_COMMANDER_DAMAGE, lossReason, other, ownTurn, type Action, type Game, type Seat, type Session } from '../game/game.ts'
import { guide, stepIndex, steps, watchFor } from '../game/steps.ts'
import { findTerm } from '../data/glossary.ts'
import { Glossary, TermBody } from './Glossary.tsx'
import { CardBody, LinkedText, RulesText } from './RulesText.tsx'
import { Sheet } from './Sheet.tsx'
import { PanelArt } from './CardImage.tsx'
import { accent, deckById } from './decks.ts'
import { canFullscreen, enterFullscreen, exitFullscreen, useIsFullscreen } from './fullscreen.ts'

type Open = { sheet: 'glossary' | 'commander' | 'menu'; seat: Seat } | null

export function Table({ session, dispatch, onEnd }: { session: Session; dispatch: Dispatch<Action>; onEnd: () => void }) {
  const { game } = session
  const [open, setOpen] = useState<Open>(null)
  const deckIds = useMemo(() => [game.players[0].deckId, game.players[1].deckId], [game.players[0].deckId, game.players[1].deckId])
  const close = () => setOpen(null)
  useWakeLock()
  useLockedPage()

  return (
    <main className="table">
      <LifePanel game={game} seat={1} dispatch={dispatch} onOpen={(sheet) => setOpen({ sheet, seat: 1 })} />
      <Stage game={game} canUndo={session.history.length > 0} dispatch={dispatch} onMenu={() => setOpen({ sheet: 'menu', seat: actingSeat(game) })} />
      <LifePanel game={game} seat={0} dispatch={dispatch} onOpen={(sheet) => setOpen({ sheet, seat: 0 })} />

      {open?.sheet === 'glossary' && <Glossary deckIds={deckIds} flipped={open.seat === 1} onClose={close} />}
      {open?.sheet === 'commander' && <CommanderSheet game={game} seat={open.seat} dispatch={dispatch} onClose={close} />}
      {open?.sheet === 'menu' && <MenuSheet deckIds={deckIds} flipped={open.seat === 1} onEnd={onEnd} onClose={close} />}
    </main>
  )
}

function MenuSheet({ deckIds, flipped, onEnd, onClose }: { deckIds: string[]; flipped: boolean; onEnd: () => void; onClose: () => void }) {
  const [ending, setEnding] = useState(false)
  const full = useIsFullscreen()
  if (ending) {
    return (
      <Sheet key="end" title="End this game?" flipped={flipped} onClose={onClose}>
        <p>Life totals and turns will be cleared.</p>
        <div className="sheet-actions">
          <button type="button" className="primary" onClick={onEnd}>End game</button>
          <button type="button" onClick={onClose}>Keep playing</button>
        </div>
      </Sheet>
    )
  }
  return (
    <Sheet key="menu" title="Menu" flipped={flipped} onClose={onClose}>
      <div className="menu">
        {(full || canFullscreen()) && (
          <button type="button" onClick={() => { if (full) exitFullscreen(); else enterFullscreen(); onClose() }}>{full ? 'Leave full screen' : 'Full screen'}</button>
        )}
        <button type="button" onClick={() => setEnding(true)}>End this game</button>
      </div>
      <p className="legal">Background art © Wizards of the Coast{deckIds.some((id) => deckById(id).artist) && ' and © MEE'}.{deckIds.map((id) => deckById(id).artist && ` ${deckById(id).commander} by ${deckById(id).artist}.`)}</p>
    </Sheet>
  )
}

function LifePanel({ game, seat, dispatch, onOpen }: { game: Game; seat: Seat; dispatch: Dispatch<Action>; onOpen: (sheet: 'glossary' | 'commander') => void }) {
  const player = game.players[seat]
  const progress = game.active === seat ? stepIndex(game.step) + 1 : 0
  const [recent, setRecent] = useState(0)
  useEffect(() => {
    if (recent === 0) return
    const timer = setTimeout(() => setRecent(0), 2500)
    return () => clearTimeout(timer)
  }, [recent])

  const change = (by: number) => {
    dispatch({ type: 'life', seat, by })
    setRecent((n) => n + by)
  }
  const button = (by: number) => (
    <button type="button" className="life-button" aria-label={`${player.name}: ${by > 0 ? 'gain' : 'lose'} ${Math.abs(by)}`} onClick={() => change(by)}>
      {by > 0 ? '+' : '−'}{Math.abs(by)}
    </button>
  )

  return (
    <section className={`life-panel${seat === 1 ? ' flipped' : ''}${game.active === seat ? ' active' : ''}`} style={accent(player.deckId)} aria-label={player.name}>
      <PanelArt key={player.deckId} deckId={player.deckId} />
      <div
        className="turn-progress"
        style={{ '--done': `${(progress / steps.length) * 100}%` } as CSSProperties}
        {...(game.active === seat && { role: 'progressbar', 'aria-label': 'Turn progress', 'aria-valuemin': 0, 'aria-valuemax': steps.length, 'aria-valuenow': progress })}
      />
      <div className="life">
        {button(-5)}
        {button(-1)}
        <output aria-label={`${player.name}’s life`}>
          {player.life}
          <small aria-hidden="true">{recent !== 0 && `${recent > 0 ? '+' : '−'}${Math.abs(recent)}`}</small>
        </output>
        {button(1)}
        {button(5)}
      </div>
      <div className="panel-actions">
        <button type="button" onClick={() => onOpen('commander')}>
          Commander
          {player.commanderDamage > 0 && <b>{player.commanderDamage}/{LETHAL_COMMANDER_DAMAGE} hit</b>}
          {player.commanderCasts > 0 && <b>+{commanderTax(player)} tax</b>}
        </button>
        <button type="button" onClick={() => onOpen('glossary')}>Glossary</button>
      </div>
    </section>
  )
}

function CommanderSheet({ game, seat, dispatch, onClose }: { game: Game; seat: Seat; dispatch: Dispatch<Action>; onClose: () => void }) {
  const player = game.players[seat]
  const theirs = deckById(game.players[other(seat)].deckId).commander
  const mine = deckById(player.deckId).commander
  const tax = commanderTax(player)
  const row = (label: string, value: string, type: 'commanderDamage' | 'commanderCast', hint: string) => (
    <div className="counter">
      <h3>{label}</h3>
      <span className="stepper">
        <button type="button" aria-label={`${label}: one less`} onClick={() => dispatch({ type, seat, by: -1 })}>−</button>
        <output>{value}</output>
        <button type="button" aria-label={`${label}: one more`} onClick={() => dispatch({ type, seat, by: 1 })}>+</button>
        {type === 'commanderDamage' && <button type="button" aria-label={`${label}: five more`} onClick={() => dispatch({ type, seat, by: 5 })}>+5</button>}
      </span>
      <p><RulesText>{hint}</RulesText></p>
    </div>
  )
  return (
    <Sheet title={player.name} flipped={seat === 1} style={accent(player.deckId)} onClose={onClose}>
      {row(`Combat damage from ${theirs}`, `${player.commanderDamage}/${LETHAL_COMMANDER_DAMAGE}`, 'commanderDamage', `This comes off your life too (now ${player.life}), so don’t count it twice. At ${LETHAL_COMMANDER_DAMAGE} you lose.`)}
      {row(`Times you’ve cast ${mine}`, String(player.commanderCasts), 'commanderCast', tax === 0 ? 'From the command zone. The first cast costs the normal amount.' : `From the command zone. The next cast costs {${tax}} more.`)}
    </Sheet>
  )
}

function Stage({ game, canUndo, dispatch, onMenu }: { game: Game; canUndo: boolean; dispatch: Dispatch<Action>; onMenu: () => void }) {
  const seat = actingSeat(game)
  const acting = game.players[seat]
  const active = game.players[game.active]
  const loser = game.players.find((p) => lossReason(p))
  const deckIds = game.players.map((p) => p.deckId)
  const [explain, setExplain] = useState<{ term?: string; card?: string } | null>(null)
  const term = explain?.term ? findTerm(explain.term, deckIds) : undefined
  const list = useRef<HTMLOListElement>(null)
  const current = useRef<HTMLLIElement>(null)
  const index = steps.findIndex((s) => s.id === game.step)

  useLayoutEffect(() => {
    if (list.current && current.current) list.current.scrollTop = current.current.offsetTop - 34
  }, [game.step, game.turn])

  return (
    <>
    <section className={`stage${seat === 1 ? ' flipped' : ''}`} style={accent(acting.deckId)} aria-label="Turn">
      <header>
        <h1>{seat === game.active ? `${active.name}’s turn ${ownTurn(game)}` : `${acting.name}, choose blocks`}</h1>
        <button type="button" className="quiet" disabled={!canUndo} onClick={() => dispatch({ type: 'undo' })}>Undo</button>
        <button type="button" className="quiet" onClick={onMenu}>Menu</button>
      </header>
      {loser && (
        <p className="result" role="status">
          {game.players.every((p) => lossReason(p)) ? 'You’ve both lost. It’s a draw.' : `${loser.name} loses: ${lossReason(loser)}. ${game.players.find((p) => p !== loser)!.name} wins!`}
        </p>
      )}
      <ol className="steps" ref={list}>
        {steps.map((step, i) => {
          if (step.id !== game.step) {
            return (
              <li key={step.id} className={i < index ? 'past' : undefined}>
                <button type="button" onClick={() => dispatch({ type: 'goTo', step: step.id })}>{step.name}</button>
              </li>
            )
          }
          const watch = watchFor(game, step)
          return (
            <li key={step.id} className="current" aria-current="step" ref={current}>
              <h2>{step.name}</h2>
              <ul>{guide(game, step.id).map((line) => <li key={line}><LinkedText onTerm={(name) => setExplain({ term: name })}>{line}</LinkedText></li>)}</ul>
              {watch.length > 0 && (
                <div className="watch">
                  <h3>Any of these on the battlefield?</h3>
                  <ul className="watch-cards">
                    {watch.map((name) => (
                      <li key={name}><button type="button" className="term-link" aria-haspopup="dialog" onClick={() => setExplain({ card: name })}>{name}</button></li>
                    ))}
                  </ul>
                </div>
              )}
            </li>
          )
        })}
      </ol>
      <footer>
        {game.step === 'attack' && <button type="button" onClick={() => dispatch({ type: 'noAttack' })}>No attack</button>}
        <button type="button" className="primary" onClick={() => dispatch({ type: 'next' })}>
          {game.step === 'draw' && game.turn === 1 ? 'Skip the draw' : game.step === 'cleanup' ? `Pass to ${game.players[other(game.active)].name}` : steps[index]!.done}
        </button>
      </footer>
    </section>
    {explain && (
      <Sheet title={explain.term ?? explain.card!} flipped={seat === 1} style={accent(acting.deckId)} onClose={() => setExplain(null)}>
        {term && <TermBody term={term} deckIds={deckIds} />}
        {explain.card && <div><CardBody name={explain.card} /></div>}
      </Sheet>
    )}
    </>
  )
}

/** Stops the page behind the game from scrolling, which would slide the browser's bar in and out. */
function useLockedPage() {
  useLayoutEffect(() => {
    scrollTo(0, 0)
    document.documentElement.classList.add('locked')
    return () => document.documentElement.classList.remove('locked')
  }, [])
}

/** Keeps the screen on during a game. Needs HTTPS. */
function useWakeLock() {
  useEffect(() => {
    let lock: WakeLockSentinel | undefined
    let stopped = false
    const request = async () => {
      if (document.visibilityState !== 'visible' || !('wakeLock' in navigator)) return
      try {
        const next = await navigator.wakeLock.request('screen')
        if (stopped) await next.release()
        else lock = next
      } catch {
        // Refused, for example on low battery.
      }
    }
    void request()
    document.addEventListener('visibilitychange', request)
    return () => {
      stopped = true
      document.removeEventListener('visibilitychange', request)
      void lock?.release()
    }
  }, [])
}
