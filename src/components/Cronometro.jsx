import { useCallback, useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'

const DEFAULT_TURN = 15
const DEFAULT_ROUND = 120
const MAX_PLAYERS = 6
const EXTRA_NAMES = ['Camila', 'Diego', 'Martina', 'Nicolás', 'Elena', 'Thiago']
const ACCENTS = ['#E60012', '#0038FF', '#FFCC00', '#00B140']
const STAR_PATH = '12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2'

const createId = () => {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) return crypto.randomUUID()
  return `p-${Date.now()}-${Math.random().toString(36).slice(2)}`
}

const createInitialPlayers = () => ([
  { id: createId(), name: 'Mateo', stars: 2 },
  { id: createId(), name: 'Sofía', stars: 1 },
  { id: createId(), name: 'Lucas', stars: 0 },
  { id: createId(), name: 'Valentina', stars: 0 }
])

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
      <polygon points={STAR_PATH} />
    </svg>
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
  const [players, setPlayers] = useState(createInitialPlayers)
  const [activeIndex, setActiveIndex] = useState(0)
  const [turn, setTurn] = useState(DEFAULT_TURN)
  const [round, setRound] = useState(DEFAULT_ROUND)
  const [running, setRunning] = useState(false)
  const [showFinishedModal, setShowFinishedModal] = useState(false)
  const [audioError, setAudioError] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [draftName, setDraftName] = useState('')

  const audioContextRef = useRef(null)
  const playersRef = useRef(players)
  const activeRef = useRef(activeIndex)
  const turnRef = useRef(turn)
  const roundRef = useRef(round)
  const runningRef = useRef(running)

  useEffect(() => { playersRef.current = players }, [players])
  useEffect(() => { activeRef.current = activeIndex }, [activeIndex])
  useEffect(() => { turnRef.current = turn }, [turn])
  useEffect(() => { roundRef.current = round }, [round])
  useEffect(() => { runningRef.current = running }, [running])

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

  useEffect(() => {
    if (!running) return

    const id = setInterval(() => {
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
        if (nextTurn === 0) void playBeep()
      } else {
        const nextPlayer = (activeRef.current + 1) % playersRef.current.length
        activeRef.current = nextPlayer
        setActiveIndex(nextPlayer)
        turnRef.current = DEFAULT_TURN
        setTurn(DEFAULT_TURN)
      }
    }, 1000)

    return () => clearInterval(id)
  }, [running, playBeep])

  const startTimer = () => {
    if (runningRef.current) return
    if (roundRef.current <= 0) {
      roundRef.current = DEFAULT_ROUND
      setRound(DEFAULT_ROUND)
    }
    if (turnRef.current <= 0) {
      turnRef.current = DEFAULT_TURN
      setTurn(DEFAULT_TURN)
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

  const randomRound = () => {
    if (!playersRef.current.length) return
    const nextPlayer = Math.floor(Math.random() * playersRef.current.length)
    activeRef.current = nextPlayer
    setActiveIndex(nextPlayer)
    turnRef.current = DEFAULT_TURN
    setTurn(DEFAULT_TURN)

    if (roundRef.current <= 0) {
      roundRef.current = DEFAULT_ROUND
      setRound(DEFAULT_ROUND)
    }

    setShowFinishedModal(false)
    startTimer()
  }

  const addPlayer = () => {
    setPlayers((prev) => {
      if (prev.length >= MAX_PLAYERS) return prev
      const extraIndex = (prev.length - 4 + EXTRA_NAMES.length) % EXTRA_NAMES.length
      return [...prev, { id: createId(), name: EXTRA_NAMES[extraIndex], stars: 0 }]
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
    turnRef.current = DEFAULT_TURN
    roundRef.current = DEFAULT_ROUND
    setTurn(DEFAULT_TURN)
    setRound(DEFAULT_ROUND)
    setShowFinishedModal(false)
  }

  const resetMatch = () => {
    pauseTimer()
    setPlayers((prev) => prev.map((player) => ({ ...player, stars: 0 })))
    activeRef.current = 0
    setActiveIndex(0)
    turnRef.current = DEFAULT_TURN
    roundRef.current = DEFAULT_ROUND
    setTurn(DEFAULT_TURN)
    setRound(DEFAULT_ROUND)
    setEditingId(null)
    setShowFinishedModal(false)
  }

  const exitMatch = () => {
    resetMatch()
    if (onExit) onExit()
  }

  const half = Math.ceil(players.length / 2)
  const topPlayers = players.slice(0, half)
  const bottomPlayers = players.slice(half)
  const warning = turn <= 5 && turn > 0

  return (
    <div className="relative w-full max-w-2xl mx-auto select-none text-[#0e0e10]">
      {/* Reloj de ronda + reinicio de partida */}
      <div className="flex items-center justify-between gap-3 mb-4">
        <div className="rounded-full bg-white border border-black/10 shadow-sm px-5 py-2 font-outfit font-black text-[#0038FF] tabular-nums">
          {fmt(round)}
        </div>
        <button
          type="button"
          onClick={resetMatch}
          className="rounded-full bg-white border border-black/10 shadow-sm px-4 py-2 text-xs sm:text-sm font-bold text-[#0e0e10]"
          aria-label="Reiniciar partida y estrellas"
        >
          Reiniciar partida
        </button>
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
          onClick={toggleTimer}
          className={`font-outfit font-black leading-none tracking-[-0.04em] tabular-nums text-[clamp(4.6rem,26vw,8.5rem)] transition-colors ${
            warning ? 'text-[#E60012]' : 'text-[#0038FF]'
          }`}
          aria-label={running ? 'Pausar temporizador' : 'Iniciar temporizador'}
        >
          {String(turn).padStart(2, '0')}
        </button>
        <p className="mt-1 text-xs sm:text-sm font-medium text-[#0e0e10]/60">
          Toca para pausar / reanudar
        </p>

        {/* Controles de pausa y reproducción */}
        <div className="flex items-center gap-3 mt-3">
          <button
            type="button"
            onClick={pauseTimer}
            className={`w-10 h-10 rounded-xl border flex items-center justify-center transition-colors ${
              !running
                ? 'bg-[#0038FF] border-[#0038FF] text-white'
                : 'bg-white border-black/10 text-[#0038FF]'
            }`}
            aria-label="Pausar"
            aria-pressed={!running}
          >
            <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <rect x="6" y="4" width="4" height="16" rx="1" />
              <rect x="14" y="4" width="4" height="16" rx="1" />
            </svg>
          </button>
          <button
            type="button"
            onClick={startTimer}
            className={`w-10 h-10 rounded-xl border flex items-center justify-center transition-colors ${
              running
                ? 'bg-[#0038FF] border-[#0038FF] text-white'
                : 'bg-white border-black/10 text-[#0038FF]'
            }`}
            aria-label="Reanudar"
            aria-pressed={running}
          >
            <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <polygon points="6 4 20 12 6 20 6 4" />
            </svg>
          </button>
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
  )
}
