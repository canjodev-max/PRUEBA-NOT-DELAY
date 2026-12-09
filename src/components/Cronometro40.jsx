import { useState, useEffect, useRef } from 'react'
import { motion } from 'framer-motion'

export default function Cronometro40() {
  const [time, setTime] = useState(40)
  const [running, setRunning] = useState(false)
  const [audioError, setAudioError] = useState(false)
  const audioContextRef = useRef(null)
  const runningRef = useRef(false)

  useEffect(() => { runningRef.current = running }, [running])

  useEffect(() => {
    return () => {
      try { audioContextRef.current?.close?.() } catch { /* no-op */ }
    }
  }, [])

  const playBeep = async () => {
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
  }

  useEffect(() => {
    if (!running) return
    const i = setInterval(() => {
      if (!runningRef.current) return
      setTime((p) => {
        if (p <= 1) {
          void playBeep()
          setRunning(false)
          return 0
        }
        return p - 1
      })
    }, 1000)
    return () => clearInterval(i)
  }, [running])

  const tap = () => {
    if (!running) {
      if (time === 0) setTime(40)
      setRunning(true)
    } else {
      setTime(40)
    }
  }

  const onKeyDown = (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      tap()
    }
  }

  return (
    <div
      className="relative w-full h-[70vh] sm:h-[75vh] flex flex-col items-center justify-center select-none"
      onClick={tap}
      role="button"
      tabIndex={0}
      aria-label={running ? 'Reiniciar cronómetro de 40 segundos' : 'Iniciar cronómetro de 40 segundos'}
      onKeyDown={onKeyDown}
    >
      <motion.div
        key={time}
        className={`font-black leading-none text-glow ${time <= 10 ? 'text-rojo' : time <= 20 ? 'text-amarillo' : 'text-turquesa'} text-[45vw] sm:text-[40vw] md:text-[35vw] lg:text-[30vw] xl:text-[25vw]`}
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.25 }}
      >
        {time}
      </motion.div>
      <motion.p className="mt-4 text-xs sm:text-sm md:text-base text-gray-300 text-center px-4" animate={{ opacity: running ? 0.7 : 1 }}>
        {running ? 'Toca para reiniciar' : time === 0 ? 'Tiempo terminado. Toca para reiniciar' : 'Toca para iniciar'}
      </motion.p>
      {audioError && <p className="mt-2 text-xs text-amarillo">Aviso: no se pudo reproducir el sonido en este dispositivo.</p>}
    </div>
  )
}
