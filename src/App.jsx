import { useState, useEffect, useRef } from 'react'
import { AnimatePresence } from 'framer-motion'
import SplashScreen from './SplashScreen'
import GameLibrary from './GameLibrary'
import GameMenu from './GameMenu'
import GameFunction from './GameFunction'
import AnimatedBackground from './components/AnimatedBackground'
import InstallPrompt from './components/InstallPrompt'

function App() {
  const [screen, setScreen] = useState('splash')
  const [selectedGame, setSelectedGame] = useState(null)
  const [selectedFunction, setSelectedFunction] = useState(null)
  const ignoreNextPushRef = useRef(false)

  useEffect(() => {
    if (screen !== 'splash') return
    const t = setTimeout(() => setScreen('library'), 3500)
    return () => clearTimeout(t)
  }, [screen])

  // Initial history state
  useEffect(() => {
    try {
      const baseState = { screen: 'splash', selectedGame: null, selectedFunction: null }
      window.history.replaceState(baseState, '', '#splash')
    } catch {
      // no-op
    }
  }, [])

  // Push history when navigating forward in-app (not on popstate restores)
  useEffect(() => {
    if (ignoreNextPushRef.current) {
      ignoreNextPushRef.current = false
      return
    }
    // Avoid pushing while on initial splash render after replaceState? We allow it once splash->library happens.
    try {
      const state = { screen, selectedGame, selectedFunction }
      const hash = `#${screen}`
      // Use push for forward navigation states after initial replace
      // Skip duplicate push when state is identical to current history.state
      const current = window.history.state
      const same = current && current.screen === state.screen && (current.selectedGame?.id ?? null) === (state.selectedGame?.id ?? null) && (current.selectedFunction?.id ?? null) === (state.selectedFunction?.id ?? null)
      if (!same) window.history.pushState(state, '', hash)
    } catch {
      // no-op
    }
  }, [screen, selectedGame, selectedFunction])

  // Handle browser/device back button
  useEffect(() => {
    const onPopState = (e) => {
      const st = e.state
      if (!st || !st.screen) {
        ignoreNextPushRef.current = true
        setSelectedFunction(null)
        setSelectedGame(null)
        setScreen('library')
        try { window.history.replaceState({ screen: 'library', selectedGame: null, selectedFunction: null }, '', '#library') } catch { /* no-op */ }
        return
      }
      ignoreNextPushRef.current = true
      setSelectedGame(st.selectedGame ?? null)
      setSelectedFunction(st.selectedFunction ?? null)
      setScreen(st.screen)
    }
    window.addEventListener('popstate', onPopState)
    return () => window.removeEventListener('popstate', onPopState)
  }, [])

  const onSelectGame = (g) => { setSelectedGame(g); setSelectedFunction(null); setScreen('menu') }
  const onSelectFunction = (f) => { setSelectedFunction(f); setScreen('function') }
  const onBack = () => {
    // Use browser history so back stack stays consistent
    try {
      if (window.history.state && window.history.state.screen && window.history.state.screen !== 'library') {
        window.history.back()
        return
      }
    } catch {
      // fallback below
    }
    setSelectedFunction(null)
    setSelectedGame(null)
    setScreen('library')
  }

  return (
    <div className="relative min-h-screen">
      <AnimatedBackground />
      <InstallPrompt />
      <AnimatePresence mode="wait">
        {screen === 'splash' && <SplashScreen key="splash" />}
        {screen === 'library' && <GameLibrary key="lib" onSelect={onSelectGame} />}
        {screen === 'menu' && selectedGame && (
          <GameMenu key="menu" game={selectedGame} onBack={onBack} onSelectFunction={onSelectFunction} />
        )}
        {screen === 'function' && selectedGame && selectedFunction && (
          <GameFunction key="fn" game={selectedGame} functionData={selectedFunction} onBack={onBack} />
        )}
      </AnimatePresence>
    </div>
  )
}

export default App
