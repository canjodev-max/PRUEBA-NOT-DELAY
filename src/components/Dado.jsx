import { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion'

const RESULT_COLORS = ['#E60012', '#0038FF', '#A06A00', '#007A2F']

export default function Dado() {
  const reduce = useReducedMotion()
  const [value, setValue] = useState(1)
  const [color, setColor] = useState(RESULT_COLORS[0])
  const [isRolling, setIsRolling] = useState(false)
  const intervalRef = useRef(null)

  useEffect(() => () => {
    if (intervalRef.current) clearInterval(intervalRef.current)
  }, [])

  const roll = () => {
    if (isRolling) return
    setIsRolling(true)
    let count = 0
    intervalRef.current = setInterval(() => {
      setValue(Math.floor(Math.random() * 6) + 1)
      count += 1
      if (count > 10) {
        clearInterval(intervalRef.current)
        intervalRef.current = null
        setValue(Math.floor(Math.random() * 6) + 1)
        setColor(RESULT_COLORS[Math.floor(Math.random() * RESULT_COLORS.length)])
        setIsRolling(false)
      }
    }, 100)
  }

  const pattern = {
    1: [[4]],
    2: [[0], [8]],
    3: [[0], [4], [8]],
    4: [[0, 2], [6, 8]],
    5: [[0, 2], [4], [6, 8]],
    6: [[0, 2], [3, 5], [6, 8]]
  }[value] || [[4]]
  const dots = new Set(pattern.flat())

  return (
    <motion.div
      className="w-full h-[70vh] sm:h-[75vh] flex flex-col items-center justify-center cursor-pointer px-4 text-[#0e0e10]"
      onClick={roll}
      onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); roll() } }}
      role="button"
      tabIndex={0}
      aria-label={`Lanzar dado. Resultado actual: ${value}.`}
      aria-busy={isRolling}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
    >
      <motion.p className="text-[#0e0e10]/60 text-sm sm:text-base md:text-lg mb-4 sm:mb-6 text-center" animate={{ opacity: isRolling ? 0.6 : 1 }}>
        👆 Toca para lanzar
      </motion.p>
      <motion.div
        animate={reduce ? {} : {
          rotateX: isRolling ? [0, 360, 720, 1080] : 0,
          rotateY: isRolling ? [0, 360, 720, 1080] : 0,
          scale: isRolling ? [1, 1.1, 1.2, 1] : 1
        }}
        transition={{ duration: 1, ease: 'easeOut' }}
        className="w-[70vw] h-[70vw] max-w-[280px] max-h-[280px] sm:w-64 sm:h-64 bg-gradient-to-br from-white to-gray-100 rounded-2xl border border-black/10 shadow-xl flex items-center justify-center relative overflow-hidden"
        style={{ transformStyle: 'preserve-3d' }}
        aria-hidden="true"
      >
        <div className="grid grid-cols-3 grid-rows-3 w-full h-full p-6">
          {[...Array(9)].map((_, i) => (
            <div key={i} className="flex items-center justify-center">
              <AnimatePresence>
                {dots.has(i) && (
                  <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }} className="w-6 h-6 bg-black rounded-full" />
                )}
              </AnimatePresence>
            </div>
          ))}
        </div>
      </motion.div>
      <div className="mt-4 sm:mt-6 text-center">
        <p className="text-[#0e0e10]/60 text-xs sm:text-sm md:text-base mb-1 sm:mb-2">Resultado</p>
        <motion.div key={value} initial={{ scale: 1.5, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="font-outfit text-6xl sm:text-7xl md:text-8xl lg:text-9xl font-black drop-shadow-sm" style={{ color }}>
          {value}
        </motion.div>
      </div>
    </motion.div>
  )
}
