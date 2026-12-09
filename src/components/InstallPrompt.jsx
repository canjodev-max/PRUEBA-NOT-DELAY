import { useEffect, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'

const DISMISS_KEY = 'not-delay-install-dismissed'
const IOS_INSTRUCTIONS = 'En Safari, tocá el botón Compartir y después “Agregar a pantalla de inicio”.'

export default function InstallPrompt() {
  const reduce = useReducedMotion()
  const [deferredPrompt, setDeferredPrompt] = useState(null)
  const [visible, setVisible] = useState(false)
  const [isIOS, setIsIOS] = useState(false)
  const [isStandalone, setIsStandalone] = useState(false)
  const [dismissed, setDismissed] = useState(() => {
    try {
      return localStorage.getItem(DISMISS_KEY) === '1'
    } catch {
      return false
    }
  })

  useEffect(() => {
    const ios = /iPad|iPhone|iPod/.test(navigator.userAgent) && !window.MSStream
    const standalone = window.navigator.standalone === true || window.matchMedia('(display-mode: standalone)').matches
    setIsIOS(ios)
    setIsStandalone(standalone)

    const handler = (e) => {
      e.preventDefault()
      setDeferredPrompt(e)
      setVisible(true)
    }
    window.addEventListener('beforeinstallprompt', handler)
    return () => window.removeEventListener('beforeinstallprompt', handler)
  }, [])

  const dismiss = () => {
    setVisible(false)
    setDismissed(true)
    try {
      localStorage.setItem(DISMISS_KEY, '1')
    } catch {
      // no-op
    }
  }

  const install = async () => {
    if (!deferredPrompt) return
    setVisible(false)
    deferredPrompt.prompt()
    await deferredPrompt.userChoice
    setDeferredPrompt(null)
  }

  const show = !dismissed && !isStandalone && (visible || isIOS)

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          className="fixed bottom-4 left-4 right-4 sm:left-auto sm:right-4 sm:bottom-4 z-50 glass-effect rounded-2xl p-4 sm:p-5 border border-turquesa/30 max-w-sm shadow-xl"
          initial={reduce ? { opacity: 0 } : { opacity: 0, y: 20 }}
          animate={reduce ? { opacity: 1 } : { opacity: 1, y: 0 }}
          exit={reduce ? { opacity: 0 } : { opacity: 0, y: 20 }}
          transition={{ duration: 0.25 }}
          role="region"
          aria-label="Instalar Not Delay"
        >
          <div className="flex items-start gap-3">
            <div className="text-3xl" aria-hidden="true">📲</div>
            <div className="min-w-0">
              <p className="text-white font-bold text-sm sm:text-base">Instalá Not Delay</p>
              <p className="text-gray-300 text-xs sm:text-sm mt-1">
                {isIOS ? IOS_INSTRUCTIONS : 'Accedé rápido a los juegos desde tu pantalla de inicio.'}
              </p>
              <div className="flex items-center gap-2 mt-3">
                {!isIOS && deferredPrompt && (
                  <button
                    type="button"
                    onClick={install}
                    className="px-3 py-1.5 rounded-lg bg-gradient-to-r from-turquesa to-verde text-black font-bold text-xs sm:text-sm"
                  >
                    Instalar
                  </button>
                )}
                <button
                  type="button"
                  onClick={dismiss}
                  className="px-3 py-1.5 rounded-lg glass-effect text-white text-xs sm:text-sm"
                >
                  Ahora no
                </button>
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
