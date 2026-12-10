const BLADES = [
  { className: 'blade--blue', angle: '0deg' },
  { className: 'blade--green', angle: '90deg' },
  { className: 'blade--yellow', angle: '180deg' },
  { className: 'blade--red', angle: '270deg' }
]

const GLOWS = ['glow-1', 'glow-2', 'glow-3', 'glow-4']

export default function AnimatedBackground() {
  return (
    <div className="page-backdrop fixed inset-0 overflow-hidden bg-white" aria-hidden="true">
      {GLOWS.map((g) => (
        <div key={g} className={`ambient-glow ${g}`} />
      ))}
      {BLADES.map((b) => (
        <div
          key={b.className}
          className={`deco-blade ${b.className}`}
          style={{ '--angle': b.angle }}
        />
      ))}
    </div>
  )
}
