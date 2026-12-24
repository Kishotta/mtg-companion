import { useCallback, useEffect, useState } from 'react'
import { newGame, reduce, type Action, type Session } from '../game/game.ts'
import { loadGame, saveGame } from '../game/storage.ts'
import { Ready } from './Ready.tsx'
import { enterFullscreenOnTouch, exitFullscreen } from './fullscreen.ts'
import { Setup, type Chosen } from './Setup.tsx'
import { Table } from './Table.tsx'

export function App() {
  const [session, setSession] = useState<Session | null>(loadGame)
  const [chosen, setChosen] = useState<Chosen | null>(null)
  const dispatch = useCallback((action: Action) => setSession((s) => s && reduce(s, action)), [])
  useEffect(() => saveGame(session), [session])

  if (session) return <Table session={session} dispatch={dispatch} onEnd={() => { exitFullscreen(); setSession(null); setChosen(null) }} />
  if (chosen) return <Ready chosen={chosen} onBack={() => setChosen(null)} onStart={() => { enterFullscreenOnTouch(); setSession(newGame(chosen)) }} />
  return <Setup onStart={setChosen} />
}
