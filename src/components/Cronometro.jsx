import { useCallback, useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'

const MIN_PLAYERS = 2
const MAX_PLAYERS = 6
const EXTRA_NAMES = ['Camila', 'Diego', 'Martina', 'Nicolás', 'Elena', 'Thiago']
const ACCENTS = ['#E60012', '#0038FF', '#FFCC00', '#00B140']
const DIFFICULTIES = [
  { id: 'facil', label: 'Fácil', accent: '#00B140', turn: 20, round: 120 },
  { id: 'normal', label: 'Normal', accent: '#0038FF', turn: 15, round: 120 },
  { id: 'dificil', label: 'Difícil', accent: '#E60012', turn: 10, round: 90 }
]
const RELAMPAGO_COLORS = ['#FF1B6B', '#00D4FF', '#FFE600', '#7CFF00', '#A855F7', '#FF6A00']
const DICE_COLORS = ['#E60012', '#0038FF', '#FFCC00', '#00B140']
const CHATLING_ID = '6463239591'

function ensureChatling() {
  if (typeof window === 'undefined') return
  window.chtlConfig = { chatbotId: CHATLING_ID }
  if (window.Chatling?.open) {
    window.Chatling.open()
    return
  }
  if (window.Chatling?.show) {
    window.Chatling.show()
    return
  }
  const existing = document.getElementById('chtl-script')
  if (existing) return
  const s = document.createElement('script')
  s.async = true
  s.id = 'chtl-script'
  s.dataset.id = CHATLING_ID
  s.type = 'text/javascript'
  s.src = 'https://chatling.ai/js/embed.js'
  document.head.appendChild(s)
}

const getRelampagoConfig = (playerCount) => {
  const every = playerCount <= 4 ? 15 : 25
  return { every, duration: 15 }
}

const randomBetween = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min

const createId = () => {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) return crypto.randomUUID()
  return `p-${Date.now()}-${Math.random().toString(36).slice(2)}`
}

const fmt = (seconds) => `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`

const EY_LETTERS = ['E', 'Y', '!']

function EySlot({ letter, filled, accent }) {
  return (
    <span
      className={`inline-flex items-center justify-center w-6 h-6 sm:w-7 sm:h-7 rounded-md border text-xs sm:text-sm font-black leading-none transition-colors ${
        filled ? 'text-white border-transparent shadow-sm' : 'text-[#0e0e10]/25 border-black/10 bg-black/[0.02]'
      }`}
      style={filled ? { backgroundColor: accent } : undefined}
      aria-hidden="true"
    >
      {letter}
    </span>
  )
}

function SetupMenu({
  playerCount,
  names,
  difficulty,
  canStart,
  onChangeCount,
  onChangeName,
  onSelectDifficulty,
  onStart,
  onCancel
}) {
  const selected = DIFFICULTIES.find((d) => d.id === difficulty)
  return (
    <motion.div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0e0e10]/35 backdrop-blur-sm p-3 sm:p-4"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.2 }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="setup-title"
    >
      <motion.div
        className="relative w-full max-w-lg max-h-[92vh] overflow-y-auto rounded-3xl bg-white border border-black/10 shadow-2xl"
        initial={{ opacity: 0, scale: 0.94, y: 18 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ type: 'spring', stiffness: 260, damping: 26 }}
      >
        <div
          aria-hidden="true"
          className="h-2 w-full"
          style={{ background: 'linear-gradient(90deg,#E60012 0% 25%,#0038FF 25% 50%,#FFCC00 50% 75%,#00B140 75% 100%)' }}
        />

        <div className="p-4 sm:p-7">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 id="setup-title" className="font-outfit text-2xl sm:text-3xl font-black tracking-[-0.02em] text-[#0e0e10]">
                Configurar partida
              </h2>
              <p className="text-[#0e0e10]/55 text-sm mt-1">Elegí jugadores y dificultad antes de empezar.</p>
            </div>
            <button
              type="button"
              onClick={onCancel}
              aria-label="Cancelar configuración"
              className="w-9 h-9 rounded-full border border-black/10 bg-black/[0.03] text-[#0e0e10] text-lg leading-none flex items-center justify-center flex-shrink-0"
            >
              ✕
            </button>
          </div>

          <section className="mt-5 sm:mt-6">
            <div className="flex items-center justify-between gap-3">
              <h3 className="font-outfit text-xs font-black uppercase tracking-[0.12em] text-[#0e0e10]/50">
                Cantidad de jugadores
              </h3>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => onChangeCount(-1)}
                  disabled={playerCount <= MIN_PLAYERS}
                  aria-label="Quitar jugador"
                  className="w-8 h-8 rounded-full border border-black/10 bg-black/[0.03] text-[#0e0e10] font-black leading-none disabled:opacity-30"
                >
                  −
                </button>
                <span className="w-6 text-center font-outfit text-xl font-black tabular-nums" aria-live="polite">
                  {playerCount}
                </span>
                <button
                  type="button"
                  onClick={() => onChangeCount(1)}
                  disabled={playerCount >= MAX_PLAYERS}
                  aria-label="Agregar jugador"
                  className="w-8 h-8 rounded-full bg-[#0038FF] text-white font-black leading-none disabled:bg-black/10 disabled:text-black/30"
                >
                  +
                </button>
              </div>
            </div>

            <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-2">
              {Array.from({ length: playerCount }, (_, index) => (
                <label key={index} className="block">
                  <span className="block text-[11px] font-bold text-[#0e0e10]/50 mb-1">Jugador {index + 1}</span>
                  <input
                    value={names[index] ?? ''}
                    onChange={(event) => onChangeName(index, event.target.value)}
                    maxLength={18}
                    placeholder="Nombre"
                    aria-label={`Nombre del jugador ${index + 1}`}
                    className="w-full rounded-xl border border-black/10 bg-black/[0.02] px-3 py-2.5 text-sm font-bold text-[#0e0e10] placeholder:text-[#0e0e10]/30 outline-none focus:border-[#0038FF]/50 focus:bg-white"
                  />
                </label>
              ))}
            </div>
            <p className="mt-2 text-xs text-[#0e0e10]/45">Entre {MIN_PLAYERS} y {MAX_PLAYERS} jugadores.</p>
          </section>

          <section className="mt-5">
            <h3 className="font-outfit text-xs font-black uppercase tracking-[0.12em] text-[#0e0e10]/50">
              Dificultad
            </h3>
            <div className="mt-2 grid grid-cols-3 gap-2">
              {DIFFICULTIES.map((option) => {
                const active = option.id === difficulty
                return (
                  <button
                    key={option.id}
                    type="button"
                    onClick={() => onSelectDifficulty(option.id)}
                    aria-pressed={active}
                    className="rounded-2xl border-2 bg-white px-2 py-3 text-center transition-colors"
                    style={{
                      borderColor: active ? option.accent : 'rgba(0,0,0,0.1)',
                      boxShadow: active ? `0 0 0 3px ${option.accent}18` : 'none'
                    }}
                  >
                    <span
                      aria-hidden="true"
                      className="mx-auto mb-2 block h-1.5 w-8 rounded-full"
                      style={{ backgroundColor: option.accent }}
                    />
                    <span
                      className="font-outfit text-sm font-black"
                      style={{ color: active ? option.accent : '#0e0e10' }}
                    >
                      {option.label}
                    </span>
                  </button>
                )
              })}
            </div>
            <p className="mt-2 text-xs text-[#0e0e10]/55">
              {selected ? `${selected.label}: ${selected.turn}s por turno · ${fmt(selected.round)} global.` : ''}
            </p>
          </section>

          <div className="mt-6 space-y-2">
            <p className="text-xs text-[#0e0e10]/45">Completá los nombres de todos los jugadores para comenzar.</p>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={onCancel}
                className="flex-1 rounded-xl border border-black/10 bg-white py-3 text-sm font-bold text-[#0e0e10]"
              >
                Cancelar
              </button>
              <motion.button
                type="button"
                whileTap={canStart ? { scale: 0.97 } : undefined}
                onClick={onStart}
                disabled={!canStart}
                className={`flex-[1.5] rounded-xl py-3 text-sm font-black text-white transition-colors ${
                  canStart
                    ? 'bg-[#0038FF] shadow-[0_10px_25px_-12px_rgba(0,56,255,0.9)]'
                    : 'bg-black/15 cursor-not-allowed'
                }`}
              >
                Comenzar partida
              </motion.button>
            </div>
          </div>
        </div>
      </motion.div>
    </motion.div>
  )
}

function PlayerCard({
  player,
  accent,
  active,
  onAddLetter,
  winner
}) {
  const lastTapRef = useRef(0)
  const lettersCount = player.letters ?? 0

  const handleTap = () => {
    if (winner) return
    const now = Date.now()
    if (now - lastTapRef.current < 320) {
      onAddLetter()
      lastTapRef.current = 0
      return
    }
    lastTapRef.current = now
  }

  return (
    <button
      type="button"
      onClick={handleTap}
      className={`relative flex-1 min-w-[96px] max-w-[148px] rounded-2xl bg-white px-2.5 pt-3 pb-4 text-center transition-all select-none ${
        winner
          ? 'border-2 border-[#00B140] shadow-[0_0_0_4px_rgba(0,177,64,0.10)]'
          : active
            ? 'border-2 border-[#0038FF] shadow-[0_0_0_4px_rgba(0,56,255,0.10)]'
            : 'border border-black/10 shadow-sm'
      }`}
      aria-label={`${player.name}. ${lettersCount} de 3 letras de EY!. ${winner ? 'Ganador.' : 'Tocá dos veces para agregar una letra.'}`}
      title={winner ? 'Ganador' : 'Tocá 2 veces para agregar una letra'}
    >
      {active && !winner && (
        <span className="absolute -top-2 left-1/2 -translate-x-1/2 rounded-full bg-[#0038FF] px-2 py-0.5 text-[9px] font-black uppercase tracking-wider text-white">
          Turno
        </span>
      )}
      {winner && (
        <span className="absolute -top-2 left-1/2 -translate-x-1/2 rounded-full bg-[#00B140] px-2 py-0.5 text-[9px] font-black uppercase tracking-wider text-white">
          Ganador
        </span>
      )}

      <div className="w-full truncate text-sm sm:text-base font-bold text-[#0e0e10]">
        {player.name}
      </div>

      <div className="mt-2 flex items-center justify-center gap-1.5" aria-hidden="true">
        {EY_LETTERS.map((letter, i) => (
          <EySlot key={letter + i} letter={letter} filled={i < lettersCount} accent={accent} />
        ))}
      </div>

      <span
        aria-hidden="true"
        className="absolute bottom-1.5 left-3 right-3 h-1 rounded-full"
        style={{ backgroundColor: accent }}
      />
    </button>
  )
}

export default function Cronometro({ onExit }) {
  const [phase, setPhase] = useState('setup') // setup | category | reveal | countdown | playing
  const [players, setPlayers] = useState([])
  const [activeIndex, setActiveIndex] = useState(0)
  const [turn, setTurn] = useState(15)
  const [round, setRound] = useState(120)
  const [running, setRunning] = useState(false)
  const [showFinishedModal, setShowFinishedModal] = useState(false)
  const [winnerId, setWinnerId] = useState(null)
  const winnerRef = useRef(null)
  const [audioError, setAudioError] = useState(false)
  const [setupOpen, setSetupOpen] = useState(true)
  const [playerCount, setPlayerCount] = useState(4)
  const [setupNames, setSetupNames] = useState(() => Array(MAX_PLAYERS).fill(''))
  const [difficulty, setDifficulty] = useState('normal')

  // flujo categoría / dado
  const [diceValue, setDiceValue] = useState(1)
  const [diceColor, setDiceColor] = useState('#0038FF')
  const [isRolling, setIsRolling] = useState(false)
  const [rolledNumber, setRolledNumber] = useState(null)
  const [preStartCount, setPreStartCount] = useState(5)
  const [startMessageCount, setStartMessageCount] = useState(3)
  const diceIntervalRef = useRef(null)

  // modo relámpago
  const [turnHits, setTurnHits] = useState(0)
  const [relampago, setRelampago] = useState(null) // { playerIndex, secondsLeft, duration, stepsLeft }
  const [relampagoColorIndex, setRelampagoColorIndex] = useState(0)
  const [nextRelampagoHit, setNextRelampagoHit] = useState(15)

  const currentDifficulty = DIFFICULTIES.find((option) => option.id === difficulty) ?? DIFFICULTIES[1]
  const canStart = Array.from({ length: playerCount }).every((_, index) => setupNames[index]?.trim())
  const hasMatch = players.length > 0

  const audioContextRef = useRef(null)
  const playersRef = useRef(players)
  const activeRef = useRef(activeIndex)
  const turnRef = useRef(turn)
  const roundRef = useRef(round)
  const runningRef = useRef(running)
  const relampagoRef = useRef(relampago)
  const turnHitsRef = useRef(turnHits)
  const relampagoConfigRef = useRef(getRelampagoConfig(playerCount))
  const nextRelampagoHitRef = useRef(15)

  useEffect(() => { playersRef.current = players }, [players])
  useEffect(() => { activeRef.current = activeIndex }, [activeIndex])
  useEffect(() => { turnRef.current = turn }, [turn])
  useEffect(() => { roundRef.current = round }, [round])
  useEffect(() => { runningRef.current = running }, [running])
  useEffect(() => { relampagoRef.current = relampago }, [relampago])
  useEffect(() => { turnHitsRef.current = turnHits }, [turnHits])
  useEffect(() => { relampagoConfigRef.current = getRelampagoConfig(players.length || playerCount) }, [players.length, playerCount])
  useEffect(() => { nextRelampagoHitRef.current = nextRelampagoHit }, [nextRelampagoHit])
  useEffect(() => { winnerRef.current = winnerId }, [winnerId])
  useEffect(() => {
    // keep next relampago target in sync when setup count changes before starting
    if (players.length === 0) {
      const first = getRelampagoConfig(playerCount).every
      nextRelampagoHitRef.current = first
      setNextRelampagoHit(first)
    }
  }, [playerCount, players.length])

  useEffect(() => {
    return () => {
      try { audioContextRef.current?.close?.() } catch { /* no-op */ }
      if (diceIntervalRef.current) clearInterval(diceIntervalRef.current)
    }
  }, [])

  useEffect(() => {
    if (phase !== 'reveal') return
    setPreStartCount(5)
    const id = setInterval(() => {
      setPreStartCount((prev) => {
        if (prev <= 1) {
          clearInterval(id)
          setPhase('countdown')
          return 0
        }
        return prev - 1
      })
    }, 1000)
    return () => clearInterval(id)
  }, [phase])

  useEffect(() => {
    if (phase !== 'countdown') return
    setStartMessageCount(3)
    const id = setInterval(() => {
      setStartMessageCount((prev) => {
        if (prev <= 1) {
          clearInterval(id)
          setPhase('playing')
          setRunning(true)
          runningRef.current = true
          return 0
        }
        return prev - 1
      })
    }, 1000)
    return () => clearInterval(id)
  }, [phase])

  const playBeep = useCallback(async () => {
    try {
      if (!audioContextRef.current) {
        const Ctx = window.AudioContext || window.webkitAudioContext
        if (!Ctx) throw new Error('AudioContext no disponible')
        audioContextRef.current = new Ctx()
      }
      const ctx = audioContextRef.current
      if (ctx.state === 'suspended') await ctx.resume()

      const oscillator = ctx.createOscillator()
      const gainNode = ctx.createGain()
      oscillator.connect(gainNode)
      gainNode.connect(ctx.destination)
      oscillator.frequency.value = 800
      oscillator.type = 'sine'
      gainNode.gain.setValueAtTime(0.3, ctx.currentTime)
      gainNode.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.7)
      oscillator.start(ctx.currentTime)
      oscillator.stop(ctx.currentTime + 0.7)
      setAudioError(false)
    } catch {
      setAudioError(true)
    }
  }, [])

  const scheduleNextRelampago = useCallback((baseHits, playerCountValue = playersRef.current.length || playerCount) => {
    const range = getRelampagoConfig(playerCountValue).every
    const min = Math.max(8, range - 5)
    const max = range + 5
    const nextTarget = baseHits + randomBetween(min, max)
    nextRelampagoHitRef.current = nextTarget
    setNextRelampagoHit(nextTarget)
  }, [playerCount])

  const startRelampago = useCallback(() => {
    const total = playersRef.current.length || 1
    const startIndex = activeRef.current % total
    const cfg = relampagoConfigRef.current
    const next = { playerIndex: startIndex, secondsLeft: cfg.duration, duration: cfg.duration, stepsLeft: total }
    relampagoRef.current = next
    setRelampago(next)
    setActiveIndex(startIndex)
    activeRef.current = startIndex
    setRelampagoColorIndex((i) => (i + 1) % RELAMPAGO_COLORS.length)
  }, [])

  useEffect(() => {
    if (!running || phase !== 'playing') return

    const id = setInterval(() => {
      // Relámpago mode: turno relámpago de 15s para CADA jugador
      if (relampagoRef.current) {
        const f = relampagoRef.current
        const nextSec = f.secondsLeft - 1
        setRelampagoColorIndex((i) => (i + 1) % RELAMPAGO_COLORS.length)

        if (nextSec <= 0) {
          const total = playersRef.current.length || 1
          const remaining = (f.stepsLeft ?? total) - 1
          if (remaining <= 0) {
            // terminó el modo relámpago para todos -> volver a la normalidad
            relampagoRef.current = null
            setRelampago(null)
            const nextIndex = (f.playerIndex + 1) % total
            activeRef.current = nextIndex
            setActiveIndex(nextIndex)
            turnRef.current = currentDifficulty.turn
            setTurn(currentDifficulty.turn)
            return
          }
          const nextIndex = (f.playerIndex + 1) % total
          const next = { playerIndex: nextIndex, secondsLeft: f.duration, duration: f.duration, stepsLeft: remaining }
          relampagoRef.current = next
          setRelampago(next)
          setActiveIndex(nextIndex)
          activeRef.current = nextIndex
        } else {
          const next = { ...f, secondsLeft: nextSec }
          relampagoRef.current = next
          setRelampago(next)
        }
        return
      }

      // normal timer
      if (roundRef.current > 0) {
        const nextRound = roundRef.current - 1
        roundRef.current = nextRound
        setRound(nextRound)

        if (nextRound === 0) {
          runningRef.current = false
          setRunning(false)
          relampagoRef.current = null
          setRelampago(null)
          void playBeep()
          setShowFinishedModal(true)
          return
        }
      } else {
        runningRef.current = false
        setRunning(false)
        return
      }

      if (turnRef.current > 0) {
        const nextTurn = turnRef.current - 1
        turnRef.current = nextTurn
        setTurn(nextTurn)
        if (nextTurn === 0) {
          void playBeep()
          // count a "toque"/hit when turn reaches 0
          const nextHits = turnHitsRef.current + 1
          turnHitsRef.current = nextHits
          setTurnHits(nextHits)

          // advance to next player for the next turn
          const nextPlayer = (activeRef.current + 1) % (playersRef.current.length || 1)
          activeRef.current = nextPlayer
          setActiveIndex(nextPlayer)

          if (nextHits >= nextRelampagoHitRef.current) {
            startRelampago()
            scheduleNextRelampago(nextHits, playersRef.current.length)
            return
          }

          // normal next turn
          turnRef.current = currentDifficulty.turn
          setTurn(currentDifficulty.turn)
        }
      } else {
        // safety fallback
        turnRef.current = currentDifficulty.turn
        setTurn(currentDifficulty.turn)
      }
    }, 1000)

    return () => clearInterval(id)
  }, [running, phase, playBeep, startRelampago, scheduleNextRelampago, currentDifficulty.turn])

  const startTimer = () => {
    if (runningRef.current) return
    if (playersRef.current.length === 0) return
    if (winnerRef.current || winnerId) return
    if (roundRef.current <= 0) {
      roundRef.current = currentDifficulty.round
      setRound(currentDifficulty.round)
    }
    if (turnRef.current <= 0) {
      turnRef.current = currentDifficulty.turn
      setTurn(currentDifficulty.turn)
    }
    setShowFinishedModal(false)
    runningRef.current = true
    setRunning(true)
  }

  const pauseTimer = () => {
    runningRef.current = false
    setRunning(false)
  }

  const toggleTimer = () => {
    if (runningRef.current) pauseTimer()
    else startTimer()
  }

  const passTurn = () => {
    if (!playersRef.current.length) return
    if (winnerRef.current || winnerId) return
    if (relampagoRef.current) return
    if (roundRef.current <= 0) {
      setShowFinishedModal(true)
      return
    }

    // contar toque manual y pasar al siguiente jugador
    const nextHits = turnHitsRef.current + 1
    turnHitsRef.current = nextHits
    setTurnHits(nextHits)

    const nextPlayer = (activeRef.current + 1) % playersRef.current.length
    activeRef.current = nextPlayer
    setActiveIndex(nextPlayer)

    // siempre reinicia el contador central al tocar/pasar turno
    turnRef.current = currentDifficulty.turn
    setTurn(currentDifficulty.turn)

    if (nextHits >= nextRelampagoHitRef.current) {
      startRelampago()
      scheduleNextRelampago(nextHits, playersRef.current.length)
      if (!runningRef.current) {
        runningRef.current = true
        setRunning(true)
      }
      return
    }

    // si no estaba corriendo, arrancar para que el juego continúe
    if (!runningRef.current) {
      runningRef.current = true
      setRunning(true)
    }
  }

  const closeSetup = () => {
    if (hasMatch) setSetupOpen(false)
    else if (onExit) onExit()
  }

  const changePlayerCount = (delta) => {
    setPlayerCount((prev) => Math.min(MAX_PLAYERS, Math.max(MIN_PLAYERS, prev + delta)))
  }

  const changeSetupName = (index, value) => {
    setSetupNames((prev) => prev.map((name, i) => (i === index ? value : name)))
  }

  const rollDice = () => {
    if (isRolling || phase !== 'category') return
    setIsRolling(true)
    let count = 0
    diceIntervalRef.current = setInterval(() => {
      const next = Math.floor(Math.random() * 6) + 1
      setDiceValue(next)
      count += 1
      if (count > 10) {
        clearInterval(diceIntervalRef.current)
        diceIntervalRef.current = null
        const finalValue = Math.floor(Math.random() * 6) + 1
        setDiceValue(finalValue)
        setRolledNumber(finalValue)
        setDiceColor(DICE_COLORS[Math.floor(Math.random() * DICE_COLORS.length)])
        setIsRolling(false)
        setPhase('reveal')
      }
    }, 100)
  }

  const startMatch = () => {
    if (!canStart) return
    const nextPlayers = setupNames.slice(0, playerCount).map((name) => ({
      id: createId(),
      name: name.trim(),
      letters: 0
    }))
    const diff = DIFFICULTIES.find((d) => d.id === difficulty) || DIFFICULTIES[1]
    const firstRelampago = getRelampagoConfig(nextPlayers.length).every

    setPlayers(nextPlayers)
    playersRef.current = nextPlayers
    setActiveIndex(0)
    activeRef.current = 0
    setTurn(diff.turn)
    turnRef.current = diff.turn
    setRound(diff.round)
    roundRef.current = diff.round
    setRunning(false)
    runningRef.current = false
    setShowFinishedModal(false)
    winnerRef.current = null
    setWinnerId(null)
    setTurnHits(0)
    turnHitsRef.current = 0
    setRelampago(null)
    relampagoRef.current = null
    setRelampagoColorIndex(0)
    setNextRelampagoHit(firstRelampago)
    nextRelampagoHitRef.current = firstRelampago
    setRolledNumber(null)
    setDiceValue(1)
    setSetupOpen(false)
    setPhase('category')
  }

  const addPlayer = () => {
    setPlayers((prev) => {
      if (prev.length >= MAX_PLAYERS) return prev
      const usedNames = new Set(prev.map((player) => player.name))
      const nextName = EXTRA_NAMES.find((name) => !usedNames.has(name)) ?? `Jugador ${prev.length + 1}`
      const next = [...prev, { id: createId(), name: nextName, letters: 0 }]
      playersRef.current = next
      const cfg = getRelampagoConfig(next.length)
      relampagoConfigRef.current = cfg
      // si aún no se alcanzó el objetivo, mantenerlo; si quedó inválido por ajuste, recalcular al mínimo de la nueva config
      if (nextRelampagoHitRef.current < turnHitsRef.current + 1) {
        const nextTarget = turnHitsRef.current + cfg.every
        nextRelampagoHitRef.current = nextTarget
        setNextRelampagoHit(nextTarget)
      }
      setPlayerCount(next.length)
      setSetupNames((names) => {
        const copy = [...names]
        copy[next.length - 1] = nextName
        return copy
      })
      return next
    })
  }

  const addEyLetter = (id) => {
    if (winnerId) return
    let completedId = null
    setPlayers((prev) => prev.map((player) => {
      if (player.id !== id) return player
      if ((player.letters ?? 0) >= 3) return player
      const letters = Math.min(3, (player.letters ?? 0) + 1)
      if (letters === 3) completedId = player.id
      return { ...player, letters }
    }))
    if (completedId) {
      winnerRef.current = completedId
      setWinnerId(completedId)
      setShowFinishedModal(false)
      runningRef.current = false
      setRunning(false)
    }
  }

  const startEditing = (player) => {
    setEditingId(player.id)
    setDraftName(player.name)
  }

  const commitName = () => {
    if (!editingId) return
    const cleanName = draftName.trim()
    setPlayers((prev) => prev.map((player) => (
      player.id === editingId && cleanName ? { ...player, name: cleanName } : player
    )))
  }

  const finishRound = () => {
    pauseTimer()
    turnRef.current = currentDifficulty.turn
    roundRef.current = currentDifficulty.round
    setTurn(currentDifficulty.turn)
    setRound(currentDifficulty.round)
    setShowFinishedModal(false)
    setTurnHits(0)
    turnHitsRef.current = 0
    setRelampago(null)
    relampagoRef.current = null
    const cfg = getRelampagoConfig(playersRef.current.length || playerCount)
    relampagoConfigRef.current = cfg
    const first = cfg.every
    setNextRelampagoHit(first)
    nextRelampagoHitRef.current = first
  }

  const changeCategory = () => {
    pauseTimer()
    turnRef.current = currentDifficulty.turn
    roundRef.current = currentDifficulty.round
    setTurn(currentDifficulty.turn)
    setRound(currentDifficulty.round)
    setShowFinishedModal(false)
    setTurnHits(0)
    turnHitsRef.current = 0
    setRelampago(null)
    relampagoRef.current = null
    const cfg = getRelampagoConfig(playersRef.current.length || playerCount)
    relampagoConfigRef.current = cfg
    const first = cfg.every
    setNextRelampagoHit(first)
    nextRelampagoHitRef.current = first
    setRolledNumber(null)
    setDiceValue(1)
    setIsRolling(false)
    if (diceIntervalRef.current) {
      clearInterval(diceIntervalRef.current)
      diceIntervalRef.current = null
    }
    setPhase('category')
  }

  const resetMatch = () => {
    pauseTimer()
    setPlayers((prev) => prev.map((player) => ({ ...player, letters: 0 })))
    winnerRef.current = null
    winnerRef.current = null
    setWinnerId(null)
    activeRef.current = 0
    setActiveIndex(0)
    turnRef.current = currentDifficulty.turn
    roundRef.current = currentDifficulty.round
    setTurn(currentDifficulty.turn)
    setRound(currentDifficulty.round)
    setShowFinishedModal(false)
    setTurnHits(0)
    turnHitsRef.current = 0
    setRelampago(null)
    relampagoRef.current = null
    const cfg = getRelampagoConfig(playersRef.current.length || playerCount)
    relampagoConfigRef.current = cfg
    const first = cfg.every
    setNextRelampagoHit(first)
    nextRelampagoHitRef.current = first
  }

  const exitMatch = () => {
    resetMatch()
    if (onExit) onExit()
  }

  const openSetup = () => {
    pauseTimer()
    if (playersRef.current.length > 0) {
      const names = Array(MAX_PLAYERS).fill('')
      playersRef.current.forEach((p, i) => { names[i] = p.name })
      setSetupNames(names)
      setPlayerCount(playersRef.current.length)
    }
    setSetupOpen(true)
  }

  const half = Math.ceil(players.length / 2)
  const topPlayers = players.slice(0, half)
  const bottomPlayers = players.slice(half)
  const warning = turn <= 5 && turn > 0
  const relampagoConfig = getRelampagoConfig(players.length || playerCount)
  const relampagoBg = RELAMPAGO_COLORS[relampagoColorIndex % RELAMPAGO_COLORS.length]

  const dicePatterns = {
    1: [4],
    2: [0, 8],
    3: [0, 4, 8],
    4: [0, 2, 6, 8],
    5: [0, 2, 4, 6, 8],
    6: [0, 2, 3, 5, 6, 8]
  }
  const diceDots = new Set(dicePatterns[diceValue] || [4])

  const setupModal = setupOpen ? (
    <SetupMenu
      playerCount={playerCount}
      names={setupNames}
      difficulty={difficulty}
      canStart={canStart}
      onChangeCount={changePlayerCount}
      onChangeName={changeSetupName}
      onSelectDifficulty={setDifficulty}
      onStart={startMatch}
      onCancel={hasMatch ? closeSetup : (onExit || closeSetup)}
    />
  ) : null

  if (!hasMatch || phase === 'setup') {
    return (
      <>
        {setupModal}
        {!setupOpen && (
          <div className="w-full max-w-md mx-auto text-center bg-white border border-black/10 rounded-2xl p-6 shadow-sm">
            <p className="font-outfit text-xl font-black mb-2">Partida no configurada</p>
            <p className="text-sm text-[#0e0e10]/60 mb-4">Configurá jugadores y dificultad para comenzar.</p>
            <button type="button" onClick={() => setSetupOpen(true)} className="rounded-xl bg-[#0038FF] px-5 py-3 text-sm font-black text-white">Configurar partida</button>
          </div>
        )}
      </>
    )
  }

  if (phase === 'category') {
    return (
      <>
        {setupModal}
        <div className="w-full max-w-xl mx-auto text-center py-6 sm:py-10">
          <p className="text-[#0e0e10]/50 text-xs sm:text-sm font-black uppercase tracking-[0.18em] mb-2">EY VOS</p>
          <h2 className="font-outfit text-3xl sm:text-4xl font-black text-[#0e0e10] mb-2">Selección de categoría</h2>
          <p className="text-[#0e0e10]/60 text-sm sm:text-base mb-8">Tocá el dado para girarlo y definir la categoría.</p>

          <button
            type="button"
            onClick={rollDice}
            disabled={isRolling}
            className="mx-auto block"
            aria-label={`Girar dado. Valor actual ${diceValue}`}
          >
            <motion.div
              animate={isRolling ? { rotate: [0, 12, -12, 8, -8, 0], scale: [1, 1.04, 1] } : { rotate: 0, scale: 1 }}
              transition={{ duration: 0.45, repeat: isRolling ? Infinity : 0 }}
              className="w-[62vw] h-[62vw] max-w-[260px] max-h-[260px] sm:w-64 sm:h-64 bg-gradient-to-br from-white to-gray-100 rounded-3xl border border-black/10 shadow-xl flex items-center justify-center"
            >
              <div className="grid grid-cols-3 grid-rows-3 w-full h-full p-7 sm:p-8">
                {[...Array(9)].map((_, i) => (
                  <div key={i} className="flex items-center justify-center">
                    {diceDots.has(i) && <div className="w-6 h-6 sm:w-7 sm:h-7 bg-[#0e0e10] rounded-full" />}
                  </div>
                ))}
              </div>
            </motion.div>
          </button>

          <div className="mt-6 font-outfit text-lg font-black text-[#0038FF]">
            {isRolling ? 'Girando...' : 'Tocá para girar'}
          </div>
        </div>
      </>
    )
  }

  if (phase === 'reveal') {
    return (
      <div className="w-full max-w-xl mx-auto text-center py-8 sm:py-12">
        <p className="text-[#0e0e10]/50 text-xs sm:text-sm font-black uppercase tracking-[0.18em] mb-3">Categoría seleccionada</p>
        <p className="text-[#0e0e10]/60 text-sm sm:text-base mb-4">Salió este número</p>
        <motion.div
          key={rolledNumber}
          initial={{ scale: 0.7, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="font-outfit font-black leading-none text-[clamp(7rem,30vw,11rem)]"
          style={{ color: diceColor }}
        >
          {rolledNumber ?? diceValue}
        </motion.div>
        <div className="mt-8 rounded-2xl bg-white border border-black/10 shadow-sm px-6 py-5 inline-block">
          <p className="text-sm text-[#0e0e10]/60 font-semibold">La ronda arranca en</p>
          <div className="font-outfit text-5xl sm:text-6xl font-black text-[#0038FF] tabular-nums mt-1">{preStartCount}</div>
          <p className="text-xs text-[#0e0e10]/45 mt-1">segundos</p>
        </div>
      </div>
    )
  }

  if (phase === 'countdown') {
    return (
      <div className="w-full max-w-xl mx-auto text-center py-10 sm:py-16">
        <p className="text-[#0e0e10]/55 text-sm sm:text-base font-semibold mb-3">Preparate...</p>
        <h2 className="font-outfit text-3xl sm:text-5xl font-black text-[#0e0e10] mb-6">Inicia en {startMessageCount} segundos</h2>
        <motion.div
          key={startMessageCount}
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="font-outfit font-black leading-none text-[clamp(7rem,30vw,11rem)] text-[#0038FF] tabular-nums"
        >
          {startMessageCount}
        </motion.div>
        <p className="mt-6 text-sm text-[#0e0e10]/50">La ronda va a empezar automáticamente.</p>
      </div>
    )
  }

  return (
    <>
      {setupModal}

      <AnimatePresence>
        {relampago && (
          <motion.div
            className="fixed inset-0 z-[60] flex items-center justify-center p-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <motion.div
              className="absolute inset-0"
              animate={{ backgroundColor: [RELAMPAGO_COLORS[0], RELAMPAGO_COLORS[1], RELAMPAGO_COLORS[2], RELAMPAGO_COLORS[3], RELAMPAGO_COLORS[4], RELAMPAGO_COLORS[5], RELAMPAGO_COLORS[0]] }}
              transition={{ duration: 2.2, repeat: Infinity, ease: 'linear' }}
              style={{ backgroundColor: relampagoBg }}
            />
            <div className="relative z-10 w-full max-w-md text-center text-white">
              <motion.div
                className="text-6xl sm:text-7xl mb-3"
                animate={{ rotate: [0, -10, 10, -10, 0], scale: [1, 1.1, 1] }}
                transition={{ duration: 0.8, repeat: Infinity }}
              >
                🎉
              </motion.div>
              <h2 className="font-outfit text-5xl sm:text-6xl font-black tracking-tight drop-shadow-[0_4px_14px_rgba(0,0,0,0.35)]">
                ¡MODO RELÁMPAGO!
              </h2>
              <p className="mt-3 text-white/90 font-semibold">Le toca a</p>
              <div className="mt-2 font-outfit text-4xl sm:text-5xl font-black drop-shadow-[0_4px_14px_rgba(0,0,0,0.35)]">
                {players[relampago.playerIndex]?.name ?? 'Jugador'}
              </div>
              <div className="mt-6 font-outfit text-8xl sm:text-9xl font-black tabular-nums drop-shadow-[0_6px_18px_rgba(0,0,0,0.35)]">
                {relampago.secondsLeft}
              </div>
              <p className="mt-4 text-sm text-white/85">Turno relámpago para cada jugador ({relampago.duration}s c/u). Luego vuelve el juego.</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="relative w-full max-w-2xl mx-auto select-none text-[#0e0e10]">
        {winnerId && (
          <div className="mb-4 rounded-2xl border border-[#00B140]/30 bg-[#00B140]/10 px-4 py-3 text-center">
            <p className="font-outfit text-lg sm:text-xl font-black text-[#007A2F]">
              ¡{players.find((p) => p.id === winnerId)?.name ?? 'Jugador'} completó EY! y ganó!
            </p>
            <p className="text-xs sm:text-sm text-[#0e0e10]/60 mt-1">Podés reiniciar la partida para jugar otra vez.</p>
          </div>
        )}
        {/* Reloj de ronda, dificultad y reinicio de partida */}
        <div className="flex items-center justify-between gap-2 sm:gap-3 mb-4 flex-wrap">
          <div className="flex items-center gap-2 flex-wrap">
            <div className="rounded-full bg-white border border-black/10 shadow-sm px-5 py-2 font-outfit font-black text-[#0038FF] tabular-nums">
              {fmt(round)}
            </div>
            <span
              className="rounded-full border px-3 py-2 text-xs font-black"
              style={{
                color: currentDifficulty.accent,
                borderColor: `${currentDifficulty.accent}40`,
                backgroundColor: `${currentDifficulty.accent}14`
              }}
            >
              {currentDifficulty.label}
            </span>
            <span className="rounded-full bg-white border border-black/10 px-3 py-2 text-[11px] font-bold text-[#0e0e10]/60">
              Relámpago: en {Math.max(0, nextRelampagoHit - turnHits)} toques
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={openSetup}
              className="rounded-full bg-white border border-black/10 shadow-sm px-4 py-2 text-xs sm:text-sm font-bold text-[#0e0e10]"
            >
              Configurar
            </button>
            <button
              type="button"
              onClick={resetMatch}
              className="rounded-full bg-white border border-black/10 shadow-sm px-4 py-2 text-xs sm:text-sm font-bold text-[#0e0e10]"
              aria-label="Reiniciar partida y progreso"
            >
              Reiniciar
            </button>
          </div>
        </div>

        {/* Jugadores de arriba */}
        <div className="flex items-stretch justify-center gap-2 sm:gap-3 min-h-[84px] mb-4">
          {topPlayers.map((player) => {
            const index = players.findIndex((p) => p.id === player.id)
            return (
              <PlayerCard
                key={player.id}
                player={player}
                accent={ACCENTS[index % ACCENTS.length]}
                active={running && index === activeIndex}
                onAddLetter={() => addEyLetter(player.id)}
                winner={winnerId === player.id}
              />
            )
          })}
        </div>

        {/* Temporizador central */}
        <div className="flex flex-col items-center justify-center">
          <button
            type="button"
            onClick={passTurn}
            className={`font-outfit font-black leading-none tracking-[-0.04em] tabular-nums text-[clamp(4.6rem,26vw,8.5rem)] transition-colors ${
              warning ? 'text-[#E60012]' : 'text-[#0038FF]'
            }`}
            aria-label="Reiniciar turno y pasar a la siguiente persona"
            title="Toca para pasar al siguiente"
          >
            {String(turn).padStart(2, '0')}
          </button>
          <p className="mt-1 text-xs sm:text-sm font-medium text-[#0e0e10]/60">
            Toca el número para pasar al siguiente. Tocá 2 veces la tarjeta de un jugador para sumarle una letra de EY!
          </p>

          <div className="mt-2 text-[11px] sm:text-xs font-bold text-[#0e0e10]/45">
            Toques: {turnHits} / {relampagoConfig.every}
          </div>

          <button
            type="button"
            onClick={toggleTimer}
            className={`mt-4 inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-black text-white shadow-[0_10px_25px_-12px_rgba(0,56,255,0.9)] transition-colors ${
              running ? 'bg-[#0e0e10]' : 'bg-[#0038FF]'
            }`}
            aria-label={running ? 'Pausar tiempo' : 'Reanudar tiempo'}
            aria-pressed={running}
          >
            {running ? (
              <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <rect x="6" y="4" width="4" height="16" rx="1" />
                <rect x="14" y="4" width="4" height="16" rx="1" />
              </svg>
            ) : (
              <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <polygon points="6 4 20 12 6 20 6 4" />
              </svg>
            )}
            {running ? 'Pausar' : 'Reanudar'}
          </button>

          {audioError && (
            <p className="mt-2 text-center text-xs text-[#C40010]">
              Aviso: no se pudo reproducir el sonido en este dispositivo.
            </p>
          )}
        </div>

        {/* Jugadores de abajo */}
        <div className="flex items-stretch justify-center gap-2 sm:gap-3 min-h-[84px] mt-4">
          {bottomPlayers.map((player) => {
            const index = players.findIndex((p) => p.id === player.id)
            return (
              <PlayerCard
                key={player.id}
                player={player}
                accent={ACCENTS[index % ACCENTS.length]}
                active={running && index === activeIndex}
                onAddLetter={() => addEyLetter(player.id)}
                winner={winnerId === player.id}
              />
            )
          })}
        </div>

        {/* Controles inferiores */}
        <div className="mt-5 flex flex-col items-center gap-3">
          <div className="inline-flex items-center gap-3 rounded-full bg-white border border-black/10 shadow-sm pl-4 pr-1.5 py-1.5 text-sm font-bold">
            <span>{players.length} {players.length === 1 ? 'Jugador' : 'Jugadores'}</span>
            <button
              type="button"
              onClick={addPlayer}
              disabled={players.length >= MAX_PLAYERS}
              className="w-7 h-7 rounded-full bg-[#0038FF] text-white text-lg leading-none flex items-center justify-center disabled:bg-black/10 disabled:text-black/30"
              aria-label="Agregar jugador"
              title={players.length >= MAX_PLAYERS ? 'Máximo 6 jugadores' : 'Agregar jugador'}
            >
              +
            </button>
          </div>

          <button
            type="button"
            onClick={finishRound}
            className="rounded-xl bg-[#E60012]/10 border border-[#E60012]/30 px-7 py-3 text-sm font-black text-[#C40010]"
            aria-label="Finalizar ronda y reiniciar tiempos"
          >
            Finalizar Ronda
          </button>
        </div>

        <button
          type="button"
          onClick={ensureChatling}
          className="fixed left-4 bottom-4 z-40 inline-flex items-center gap-2 rounded-full bg-[#0e0e10] text-white px-4 py-3 shadow-[0_12px_28px_-12px_rgba(0,0,0,0.65)] border border-white/10"
          aria-label="Abrir asistente IA"
          title="Asistente IA"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="M12 2l1.8 4.7L18.5 8.5l-4.7 1.8L12 15l-1.8-4.7L5.5 8.5l4.7-1.8L12 2Z" fill="currentColor"/>
            <path d="M18.5 14l.9 2.3 2.3.9-2.3.9-.9 2.3-.9-2.3-2.3-.9 2.3-.9.9-2.3Z" fill="currentColor" opacity=".85"/>
          </svg>
          <span className="text-xs font-black tracking-wide">IA</span>
        </button>

        <AnimatePresence>
          {showFinishedModal && (
            <motion.div
              className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm px-4"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              role="dialog"
              aria-modal="true"
              aria-label="Tiempo terminado"
            >
              <motion.div
                className="w-full max-w-sm rounded-2xl sm:rounded-3xl border border-black/10 bg-white p-6 sm:p-8 text-center shadow-2xl"
                initial={{ scale: 0.6, y: 40 }}
                animate={{ scale: 1, y: 0 }}
                exit={{ scale: 0.6, y: 40 }}
                transition={{ type: 'spring', stiffness: 180, damping: 14 }}
              >
                <div
                  className="mx-auto mb-4 h-14 w-14 sm:h-16 sm:w-16 rounded-full flex items-center justify-center text-2xl sm:text-3xl"
                  style={{ background: 'linear-gradient(135deg, #E60012, #0038FF)' }}
                  aria-hidden="true"
                >
                  ⏱️
                </div>
                <h2 className="font-outfit text-xl sm:text-2xl font-black text-[#0e0e10] mb-2 sm:mb-3">
                  Se terminó el tiempo
                </h2>
                <p className="mb-4 sm:mb-6 text-xs sm:text-sm text-[#0e0e10]/60">
                  ¿Querés cambiar de categoría o finalizar la partida?
                </p>
                <div className="flex gap-2 sm:gap-3">
                  <button
                    type="button"
                    onClick={changeCategory}
                    className="flex-1 rounded-xl bg-[#0038FF] py-2.5 sm:py-3 text-xs sm:text-sm font-bold text-white"
                  >
                    Cambiar categoría
                  </button>
                  <button
                    type="button"
                    onClick={exitMatch}
                    className="flex-1 rounded-xl border border-black/10 bg-white py-2.5 sm:py-3 text-xs sm:text-sm font-bold text-[#0e0e10]"
                  >
                    Finalizar partida
                  </button>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </>
  )
}
