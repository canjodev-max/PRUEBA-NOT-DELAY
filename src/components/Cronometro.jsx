import { useCallback, useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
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
const FIESTA_COLORS = ['#FF1B6B', '#00D4FF', '#FFE600', '#7CFF00', '#A855F7', '#FF6A00']

const getFiestaConfig = (playerCount) => {
  if (playerCount <= 4) return { every: 15, duration: 20 }
  return { every: 25, duration: 15 }
}

const randomBetween = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min

const createId = () => {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) return crypto.randomUUID()
  return `p-${Date.now()}-${Math.random().toString(36).slice(2)}`
}

const fmt = (seconds) => `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`

function Star({ filled }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className="w-4 h-4 sm:w-[18px] sm:h-[18px]"
      fill={filled ? '#FFCC00' : 'none'}
      stroke={filled ? '#FFCC00' : '#C7C7CE'}
      strokeWidth="1.8"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
    </svg>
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
  editing,
  draftName,
  onStartEdit,
  onChangeName,
  onCommitName,
  onCancelName,
  onSetStars
}) {
  return (
    <div
      className={`relative flex-1 min-w-[96px] max-w-[148px] rounded-2xl bg-white px-2.5 pt-3 pb-4 text-center transition-all ${
        active
          ? 'border-2 border-[#0038FF] shadow-[0_0_0_4px_rgba(0,56,255,0.10)]'
          : 'border border-black/10 shadow-sm'
      }`}
    >
      {active && (
        <span className="absolute -top-2 left-1/2 -translate-x-1/2 rounded-full bg-[#0038FF] px-2 py-0.5 text-[9px] font-black uppercase tracking-wider text-white">
          Turno
        </span>
      )}

      {editing ? (
        <input
          autoFocus
          value={draftName}
          onChange={(e) => onChangeName(e.target.value)}
          onBlur={onCommitName}
          onKeyDown={(e) => {
            if (e.key === 'Enter') onCommitName()
            if (e.key === 'Escape') onCancelName()
          }}
          maxLength={18}
          aria-label={`Nombre de ${player.name}`}
          className="w-full rounded-lg border border-[#0038FF]/30 bg-[#0038FF]/5 px-2 py-1 text-center text-sm font-bold text-[#0e0e10] outline-none"
        />
      ) : (
        <button
          type="button"
          onClick={onStartEdit}
          className="w-full truncate text-sm sm:text-base font-bold text-[#0e0e10]"
          title="Toca para editar el nombre"
          aria-label={`Editar nombre de ${player.name}`}
        >
          {player.name}
        </button>
      )}

      <div className="mt-2 flex items-center justify-center gap-1">
        {[1, 2, 3].map((star) => (
          <button
            key={star}
            type="button"
            onClick={() => onSetStars(star)}
            className="p-0.5 transition-transform active:scale-125"
            aria-label={`${star} ${star === 1 ? 'estrella' : 'estrellas'} para ${player.name}`}
            aria-pressed={player.stars >= star}
          >
            <Star filled={star <= player.stars} />
          </button>
        ))}
      </div>

      <span
        aria-hidden="true"
        className="absolute bottom-1.5 left-3 right-3 h-1 rounded-full"
        style={{ backgroundColor: accent }}
      />
    </div>
  )
}

export default function Cronometro({ onExit }) {
  const [players, setPlayers] = useState([])
  const [activeIndex, setActiveIndex] = useState(0)
  const [turn, setTurn] = useState(15)
  const [round, setRound] = useState(120)
  const [running, setRunning] = useState(false)
  const [showFinishedModal, setShowFinishedModal] = useState(false)
  const [audioError, setAudioError] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [draftName, setDraftName] = useState('')
  const [setupOpen, setSetupOpen] = useState(true)
  const [playerCount, setPlayerCount] = useState(4)
  const [setupNames, setSetupNames] = useState(() => Array(MAX_PLAYERS).fill(''))
  const [difficulty, setDifficulty] = useState('normal')

  // fiesta
  const [turnHits, setTurnHits] = useState(0)
  const [fiesta, setFiesta] = useState(null) // { playerIndex, secondsLeft, duration, stepsLeft }
  const [fiestaColorIndex, setFiestaColorIndex] = useState(0)
  const [nextFiestaHit, setNextFiestaHit] = useState(15)

  const currentDifficulty = DIFFICULTIES.find((option) => option.id === difficulty) ?? DIFFICULTIES[1]
  const canStart = Array.from({ length: playerCount }).every((_, index) => setupNames[index]?.trim())

  const audioContextRef = useRef(null)
  const playersRef = useRef(players)
  const activeRef = useRef(activeIndex)
  const turnRef = useRef(turn)
  const roundRef = useRef(round)
  const runningRef = useRef(running)
  const fiestaRef = useRef(fiesta)
  const turnHitsRef = useRef(turnHits)
  const fiestaConfigRef = useRef(getFiestaConfig(playerCount))
  const nextFiestaHitRef = useRef(15)

  useEffect(() => { playersRef.current = players }, [players])
  useEffect(() => { activeRef.current = activeIndex }, [activeIndex])
  useEffect(() => { turnRef.current = turn }, [turn])
  useEffect(() => { roundRef.current = round }, [round])
  useEffect(() => { runningRef.current = running }, [running])
  useEffect(() => { fiestaRef.current = fiesta }, [fiesta])
  useEffect(() => { turnHitsRef.current = turnHits }, [turnHits])
  useEffect(() => { fiestaConfigRef.current = getFiestaConfig(players.length || playerCount) }, [players.length, playerCount])
  useEffect(() => { nextFiestaHitRef.current = nextFiestaHit }, [nextFiestaHit])
  useEffect(() => {
    // keep next fiesta target in sync when setup count changes before starting
    if (players.length === 0) {
      const first = getFiestaConfig(playerCount).every
      nextFiestaHitRef.current = first
      setNextFiestaHit(first)
    }
  }, [playerCount, players.length])

  useEffect(() => {
    return () => {
      try { audioContextRef.current?.close?.() } catch { /* no-op */ }
    }
  }, [])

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

  const scheduleNextFiesta = useCallback((baseHits) => {
    const nextTarget = baseHits + randomBetween(20, 30)
    nextFiestaHitRef.current = nextTarget
    setNextFiestaHit(nextTarget)
  }, [])

  const startFiesta = useCallback(() => {
    const total = playersRef.current.length || 1
    const startIndex = activeRef.current % total
    const cfg = fiestaConfigRef.current
    const next = { playerIndex: startIndex, secondsLeft: cfg.duration, duration: cfg.duration, stepsLeft: total }
    fiestaRef.current = next
    setFiesta(next)
    setActiveIndex(startIndex)
    activeRef.current = startIndex
    setFiestaColorIndex((i) => (i + 1) % FIESTA_COLORS.length)
  }, [])

  useEffect(() => {
    if (!running) return

    const id = setInterval(() => {
      // Fiesta mode: turno de fiesta para CADA jugador (duración según cantidad)
      if (fiestaRef.current) {
        const f = fiestaRef.current
        const nextSec = f.secondsLeft - 1
        setFiestaColorIndex((i) => (i + 1) % FIESTA_COLORS.length)

        if (nextSec <= 0) {
          const total = playersRef.current.length || 1
          const remaining = (f.stepsLeft ?? total) - 1
          if (remaining <= 0) {
            // terminó la fiesta para todos -> volver a la normalidad
            fiestaRef.current = null
            setFiesta(null)
            const nextIndex = (f.playerIndex + 1) % total
            activeRef.current = nextIndex
            setActiveIndex(nextIndex)
            turnRef.current = currentDifficulty.turn
            setTurn(currentDifficulty.turn)
            return
          }
          const nextIndex = (f.playerIndex + 1) % total
          const next = { playerIndex: nextIndex, secondsLeft: f.duration, duration: f.duration, stepsLeft: remaining }
          fiestaRef.current = next
          setFiesta(next)
          setActiveIndex(nextIndex)
          activeRef.current = nextIndex
        } else {
          const next = { ...f, secondsLeft: nextSec }
          fiestaRef.current = next
          setFiesta(next)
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

          if (nextHits >= nextFiestaHitRef.current) {
            startFiesta()
            scheduleNextFiesta(nextHits)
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
  }, [running, playBeep, startFiesta, scheduleNextFiesta, currentDifficulty.turn])

  const startTimer = () => {
    if (runningRef.current) return
    if (playersRef.current.length === 0) return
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
    if (fiestaRef.current) return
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

    if (nextHits >= nextFiestaHitRef.current) {
      startFiesta()
      scheduleNextFiesta(nextHits)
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

  const randomRound = () => {
    if (!playersRef.current.length) return
    const nextPlayer = Math.floor(Math.random() * playersRef.current.length)
    activeRef.current = nextPlayer
    setActiveIndex(nextPlayer)
    turnRef.current = currentDifficulty.turn
    setTurn(currentDifficulty.turn)

    if (roundRef.current <= 0) {
      roundRef.current = currentDifficulty.round
      setRound(currentDifficulty.round)
    }

    setShowFinishedModal(false)
    startTimer()
  }

  const changePlayerCount = (delta) => {
    setPlayerCount((prev) => Math.min(MAX_PLAYERS, Math.max(MIN_PLAYERS, prev + delta)))
  }

  const changeSetupName = (index, value) => {
    setSetupNames((prev) => prev.map((name, i) => (i === index ? value : name)))
  }

  const startMatch = () => {
    if (!canStart) return
    const nextPlayers = setupNames.slice(0, playerCount).map((name) => ({
      id: createId(),
      name: name.trim(),
      stars: 0
    }))
    const diff = DIFFICULTIES.find((d) => d.id === difficulty) || DIFFICULTIES[1]
    const firstFiesta = getFiestaConfig(nextPlayers.length).every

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
    setEditingId(null)
    setTurnHits(0)
    turnHitsRef.current = 0
    setFiesta(null)
    fiestaRef.current = null
    setFiestaColorIndex(0)
    setNextFiestaHit(firstFiesta)
    nextFiestaHitRef.current = firstFiesta
    setSetupOpen(false)
  }

  const addPlayer = () => {
    setPlayers((prev) => {
      if (prev.length >= MAX_PLAYERS) return prev
      const usedNames = new Set(prev.map((player) => player.name))
      const nextName = EXTRA_NAMES.find((name) => !usedNames.has(name)) ?? `Jugador ${prev.length + 1}`
      return [...prev, { id: createId(), name: nextName, stars: 0 }]
    })
  }

  const setStars = (id, star) => {
    setPlayers((prev) => prev.map((player) => {
      if (player.id !== id) return player
      return { ...player, stars: player.stars === star ? star - 1 : star }
    }))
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
    setEditingId(null)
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
    setFiesta(null)
    fiestaRef.current = null
    const first = getFiestaConfig(playersRef.current.length || playerCount).every
    setNextFiestaHit(first)
    nextFiestaHitRef.current = first
  }

  const resetMatch = () => {
    pauseTimer()
    setPlayers((prev) => prev.map((player) => ({ ...player, stars: 0 })))
    activeRef.current = 0
    setActiveIndex(0)
    turnRef.current = currentDifficulty.turn
    roundRef.current = currentDifficulty.round
    setTurn(currentDifficulty.turn)
    setRound(currentDifficulty.round)
    setEditingId(null)
    setShowFinishedModal(false)
    setTurnHits(0)
    turnHitsRef.current = 0
    setFiesta(null)
    fiestaRef.current = null
    const first = getFiestaConfig(playersRef.current.length || playerCount).every
    setNextFiestaHit(first)
    nextFiestaHitRef.current = first
  }

  const exitMatch = () => {
    resetMatch()
    if (onExit) onExit()
  }

  const openSetup = () => {
    pauseTimer()
    setSetupOpen(true)
  }

  const half = Math.ceil(players.length / 2)
  const topPlayers = players.slice(0, half)
  const bottomPlayers = players.slice(half)
  const warning = turn <= 5 && turn > 0
  const fiestaConfig = getFiestaConfig(players.length || playerCount)
  const fiestaBg = FIESTA_COLORS[fiestaColorIndex % FIESTA_COLORS.length]
  const headerControls = typeof document !== 'undefined' ? document.getElementById('game-header-controls') : null

  const pauseButton = (
    <button
      type="button"
      onClick={toggleTimer}
      className={`w-10 h-10 sm:w-11 sm:h-11 rounded-full border flex items-center justify-center transition-colors shadow-sm ${
        running
          ? 'bg-white border-black/10 text-[#0038FF]'
          : 'bg-[#0038FF] border-[#0038FF] text-white'
      }`}
      aria-label={running ? 'Pausar tiempo general' : 'Reanudar tiempo general'}
      aria-pressed={!running}
      title={running ? 'Pausar tiempo general' : 'Reanudar tiempo general'}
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
    </button>
  )

  return (
    <>
      {headerControls ? createPortal(pauseButton, headerControls) : null}
      {setupOpen && (
        <SetupMenu
          playerCount={playerCount}
          names={setupNames}
          difficulty={difficulty}
          canStart={canStart}
          onChangeCount={changePlayerCount}
          onChangeName={changeSetupName}
          onSelectDifficulty={setDifficulty}
          onStart={startMatch}
          onCancel={onExit || (() => setSetupOpen(false))}
        />
      )}

      <AnimatePresence>
        {fiesta && (
          <motion.div
            className="fixed inset-0 z-[60] flex items-center justify-center p-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <motion.div
              className="absolute inset-0"
              animate={{ backgroundColor: [FIESTA_COLORS[0], FIESTA_COLORS[1], FIESTA_COLORS[2], FIESTA_COLORS[3], FIESTA_COLORS[4], FIESTA_COLORS[5], FIESTA_COLORS[0]] }}
              transition={{ duration: 2.2, repeat: Infinity, ease: 'linear' }}
              style={{ backgroundColor: fiestaBg }}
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
                ¡FIESTA!
              </h2>
              <p className="mt-3 text-white/90 font-semibold">Le toca a</p>
              <div className="mt-2 font-outfit text-4xl sm:text-5xl font-black drop-shadow-[0_4px_14px_rgba(0,0,0,0.35)]">
                {players[fiesta.playerIndex]?.name ?? 'Jugador'}
              </div>
              <div className="mt-6 font-outfit text-8xl sm:text-9xl font-black tabular-nums drop-shadow-[0_6px_18px_rgba(0,0,0,0.35)]">
                {fiesta.secondsLeft}
              </div>
              <p className="mt-4 text-sm text-white/85">Turno de fiesta para cada jugador ({fiesta.duration}s c/u). Luego vuelve el juego.</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="relative w-full max-w-2xl mx-auto select-none text-[#0e0e10]">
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
              Fiesta: en {Math.max(0, nextFiestaHit - turnHits)} toques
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
              aria-label="Reiniciar partida y estrellas"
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
                editing={editingId === player.id}
                draftName={draftName}
                onStartEdit={() => startEditing(player)}
                onChangeName={setDraftName}
                onCommitName={commitName}
                onCancelName={() => setEditingId(null)}
                onSetStars={(star) => setStars(player.id, star)}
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
            Toca el número para pasar al siguiente (reinicia el turno)
          </p>

          <div className="mt-2 text-[11px] sm:text-xs font-bold text-[#0e0e10]/45">
            Toques: {turnHits} / {fiestaConfig.every}
          </div>

          <button
            type="button"
            onClick={randomRound}
            className="mt-4 inline-flex items-center gap-2 rounded-full bg-[#0038FF] px-5 py-2 text-sm font-black text-white shadow-[0_10px_25px_-12px_rgba(0,56,255,0.9)]"
          >
            <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <rect x="3" y="3" width="18" height="18" rx="4" fill="rgba(255,255,255,0.28)" />
              <circle cx="8.5" cy="8.5" r="1.6" fill="#fff" />
              <circle cx="15.5" cy="8.5" r="1.6" fill="#fff" />
              <circle cx="12" cy="12" r="1.6" fill="#fff" />
              <circle cx="8.5" cy="15.5" r="1.6" fill="#fff" />
              <circle cx="15.5" cy="15.5" r="1.6" fill="#fff" />
            </svg>
            Ronda Aleatoria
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
                editing={editingId === player.id}
                draftName={draftName}
                onStartEdit={() => startEditing(player)}
                onChangeName={setDraftName}
                onCommitName={commitName}
                onCancelName={() => setEditingId(null)}
                onSetStars={(star) => setStars(player.id, star)}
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

        <AnimatePresence>
          {showFinishedModal && (
            <motion.div
              className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm px-4"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              role="dialog"
              aria-modal="true"
              aria-label="Fin de la ronda"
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
                  🏁
                </div>
                <h2 className="font-outfit text-xl sm:text-2xl font-black text-[#0e0e10] mb-2 sm:mb-3">
                  Fin de la Ronda
                </h2>
                <p className="mb-4 sm:mb-6 text-xs sm:text-sm text-[#0e0e10]/60">
                  El tiempo global terminó.
                </p>
                <div className="flex gap-2 sm:gap-3">
                  <button
                    type="button"
                    onClick={finishRound}
                    className="flex-1 rounded-xl bg-[#0038FF] py-2.5 sm:py-3 text-xs sm:text-sm font-bold text-white"
                  >
                    Reiniciar
                  </button>
                  <button
                    type="button"
                    onClick={exitMatch}
                    className="flex-1 rounded-xl border border-black/10 bg-white py-2.5 sm:py-3 text-xs sm:text-sm font-bold text-[#0e0e10]"
                  >
                    Salir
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
