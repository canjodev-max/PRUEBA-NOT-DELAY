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
      const raw = localStorage.getItem(DISMISS_KEY)
      if (!raw) return false
      if (raw === '1') return true
      const ts = Number(raw)
      if (!Number.isFinite(ts)) return false
      return Date.now() - ts < 1000 * 60 * 60 * 24 * 14 // 14 días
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
    const onInstalled = () => {
      setVisible(false)
      setDeferredPrompt(null)
      setIsStandalone(true)
    }
    window.addEventListener('beforeinstallprompt', handler)
    window.addEventListener('appinstalled', onInstalled)
    return () => {
      window.removeEventListener('beforeinstallprompt', handler)
      window.removeEventListener('appinstalled', onInstalled)
    }
  }, [])

  const dismiss = () => {
    setVisible(false)
    setDismissed(true)
    try {
      localStorage.setItem(DISMISS_KEY, String(Date.now()))
    } catch {
      // no-op
    }
  }

  const install = async () => {
    if (!deferredPrompt) return
    setVisible(false)
    try {
      deferredPrompt.prompt()
      await deferredPrompt.userChoice
    } finally {
      setDeferredPrompt(null)
    }
  }

  const show = !dismissed && !isStandalone && (visible || isIOS)

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          className="fixed bottom-4 left-4 right-4 sm:left-auto sm:right-4 sm:bottom-4 z-50 bg-white rounded-2xl p-4 sm:p-5 border border-black/10 max-w-sm shadow-2xl"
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
              <p className="font-outfit text-[#0e0e10] font-black text-sm sm:text-base">Instalá Not Delay</p>
              <p className="text-[#0e0e10]/60 text-xs sm:text-sm mt-1">
                {isIOS ? IOS_INSTRUCTIONS : 'Accedé rápido a los juegos desde tu pantalla de inicio.'}
              </p>
              <div className="flex items-center gap-2 mt-3">
                {!isIOS && deferredPrompt && (
                  <button
                    type="button"
                    onClick={install}
                    className="px-3 py-1.5 rounded-lg bg-[#0038FF] text-white font-bold text-xs sm:text-sm"
                  >
                    Instalar
                  </button>
                )}
                <button
                  type="button"
                  onClick={dismiss}
                  className="px-3 py-1.5 rounded-lg bg-black/5 text-[#0e0e10] font-bold text-xs sm:text-sm"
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
