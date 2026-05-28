import type { ActionNode } from '../protocol-engine/types'

type ActionNodeViewProps = {
  node: ActionNode
  onContinue: () => void
  canGoBack: boolean
  onBack: () => void
}

function ActionNodeView({ node, onContinue, canGoBack, onBack }: ActionNodeViewProps) {
  const sections = [
    { label: 'עשו עכשיו', items: node.doThis, variant: 'primary' },
    { label: 'אמרו', items: node.sayThis, variant: 'script' },
    { label: 'שאלו', items: node.askThis, variant: 'default' },
    { label: 'הימנעו', items: node.avoidThis, variant: 'warning' },
  ] as const

  return (
    <div className="space-y-6">
      <div className="space-y-3">
        <p className={`text-[15px] font-bold ${node.priority === 'critical' ? 'text-[var(--gc-critical)]' : 'text-[var(--gc-primary)]'}`}>
          {node.priority === 'critical' ? 'פעולה מיידית' : 'פעולה'}
        </p>
        <h2 className="text-[30px] font-bold leading-[1.18] tracking-[-0.018em] text-[var(--gc-text)]">{node.title}</h2>
        {node.body ? <p className="text-lg leading-[1.55] text-[var(--gc-muted)]">{node.body}</p> : null}
      </div>
      <div className="grid gap-3">
        {sections
          .filter(({ items }) => items && items.length > 0)
          .map(({ label, items, variant }) => {
            const isPrimary = variant === 'primary'
            const isWarning = variant === 'warning'
            const widgetClass = node.priority === 'critical' && isPrimary
              ? 'border-[rgba(196,69,54,0.35)] bg-[var(--gc-critical-bg)] text-[var(--gc-text)]'
              : isPrimary
                ? 'border-[var(--gc-primary)] bg-[var(--gc-primary)] text-white'
              : isWarning
                ? 'border-[rgba(183,121,31,0.38)] bg-[var(--gc-warning-bg)] text-[var(--gc-text)]'
                : node.priority === 'critical' && variant === 'default'
                  ? 'border-[rgba(196,69,54,0.35)] bg-[var(--gc-critical-bg)] text-[var(--gc-text)]'
                  : 'border-[var(--gc-line)] bg-white text-[var(--gc-text)]'
            const labelClass = node.priority === 'critical' && isPrimary
              ? 'text-[var(--gc-critical)]'
              : isPrimary
                ? 'text-white/80'
              : isWarning
                ? 'text-[var(--gc-warning)]'
                : node.priority === 'critical' && variant === 'default'
                  ? 'text-[var(--gc-critical)]'
                  : 'text-[var(--gc-primary)]'

            return (
              <div key={label} className={`rounded-[18px] border px-4 py-4 shadow-[0_8px_22px_rgba(30,41,51,0.045)] ${widgetClass}`}>
                <p className={`mb-2 text-[13px] font-bold ${labelClass}`}>{label}</p>
                <ul className="space-y-3">
                  {items!.map((item) => (
                    <li key={item} className={variant === 'script' ? 'text-2xl font-bold leading-[1.35]' : 'text-[22px] font-bold leading-[1.34] tracking-[-0.01em]'}>
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            )
          })}
        {node.actions?.length ? (
          <div className="grid gap-3">
            {node.actions.map((action) => (
              <a key={action.href} className="grid min-h-[60px] place-items-center rounded-[18px] border border-[var(--gc-text)] bg-[var(--gc-text)] px-[18px] py-4 text-center text-lg font-bold text-white shadow-[0_12px_28px_rgba(30,41,51,0.18)] transition hover:bg-slate-800 focus:outline-none focus-visible:ring-4 focus-visible:ring-slate-300" href={action.href}>
                {action.label}
              </a>
            ))}
          </div>
        ) : null}
      </div>
      <div className="flex gap-3 pt-1">
        {canGoBack ? (
          <button className="min-h-11 rounded-full bg-[var(--gc-surface-soft)] px-4 text-sm font-bold text-[var(--gc-muted)] transition hover:text-[var(--gc-text)]" type="button" onClick={onBack}>
            חזרה
          </button>
        ) : null}
        {node.nextNodeId ? (
          <button className="min-h-11 rounded-full bg-[var(--gc-primary)] px-4 text-sm font-bold text-white shadow-[0_8px_18px_rgba(46,111,109,0.2)] transition hover:bg-[var(--gc-primary-dark)]" type="button" onClick={onContinue}>
            המשך/י
          </button>
        ) : null}
      </div>
    </div>
  )
}

export default ActionNodeView
