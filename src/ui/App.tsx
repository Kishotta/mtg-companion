import { useCallback, useEffect, useLayoutEffect, useState } from 'react'
import { newGame, reduce, type Action, type Session } from '../game/game.ts'
import { loadGame, saveGame } from '../game/storage.ts'
import { Ready } from './Ready.tsx'
import { enterFullscreenOnMobile, exitFullscreen } from './fullscreen.ts'
import { Setup, type Chosen } from './Setup.tsx'
import { Table } from './Table.tsx'

export function App() {
  const [session, setSession] = useState<Session | null>(loadGame)
  const [chosen, setChosen] = useState<Chosen | null>(null)
  const dispatch = useCallback((action: Action) => setSession((s) => s && reduce(s, action)), [])
  useEffect(() => saveGame(session), [session])

  // Each screen starts at the top, not where the last one was scrolled to.
  const screen = session ? 'table' : chosen ? 'ready' : 'setup'
  // The braces matter: scrollTo returns a promise in newer browsers, and React would take it for a cleanup function.
  useLayoutEffect(() => {
    scrollTo(0, 0)
  }, [screen])

  if (session) return <Table session={session} dispatch={dispatch} onEnd={() => { exitFullscreen(); setSession(null); setChosen(null) }} />
  if (chosen) return <Ready chosen={chosen} onBack={() => setChosen(null)} onStart={() => { enterFullscreenOnMobile(); setSession(newGame(chosen)) }} />
  return <Setup onStart={setChosen} />
}
