import type { TerminalNode } from '../protocol-engine/types'

type TerminalNodeViewProps = {
  node: TerminalNode
  onRestart: () => void
  canGoBack: boolean
  onBack: () => void
}

function TerminalNodeView({ node, onRestart, canGoBack, onBack }: TerminalNodeViewProps) {
  return (
    <div className="space-y-6">
      <div className="space-y-3">
        <p className="text-[15px] font-bold text-[var(--gc-primary)]">סיום</p>
        <h2 className="text-[30px] font-bold leading-[1.18] tracking-[-0.018em] text-[var(--gc-text)]">{node.title}</h2>
        {node.body ? <p className="text-lg leading-[1.55] text-[var(--gc-muted)]">{node.body}</p> : null}
      </div>
      <div className="flex gap-3 pt-1">
        {canGoBack ? (
          <button className="min-h-11 rounded-full bg-[var(--gc-surface-soft)] px-4 text-sm font-bold text-[var(--gc-muted)] transition hover:text-[var(--gc-text)]" type="button" onClick={onBack}>
            חזרה
          </button>
        ) : null}
        <button className="min-h-11 rounded-full border border-[rgba(46,111,109,0.35)] bg-white px-4 text-sm font-bold text-[var(--gc-primary)] transition hover:bg-[var(--gc-surface-soft)]" type="button" onClick={onRestart}>
          התחלה מחדש
        </button>
      </div>
    </div>
  )
}

export default TerminalNodeView
