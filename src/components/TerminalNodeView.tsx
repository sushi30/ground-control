import type { TerminalNode } from '../protocol-engine/types'

type TerminalNodeViewProps = {
  node: TerminalNode
  onRestart: () => void
}

function TerminalNodeView({ node, onRestart }: TerminalNodeViewProps) {
  return (
    <div className="space-y-6">
      <div className="space-y-3">
        <h2 className="text-[30px] font-bold leading-[1.18] tracking-[-0.018em] text-[var(--gc-text)]">{node.title}</h2>
        {node.body ? <p className="text-lg leading-[1.55] text-[var(--gc-muted)]">{node.body}</p> : null}
      </div>
      <div className="flex gap-3 pt-1">
        <button className="min-h-11 rounded-full border border-[rgba(46,111,109,0.35)] bg-white px-4 text-sm font-bold text-[var(--gc-primary)] transition hover:bg-[var(--gc-surface-soft)]" type="button" onClick={onRestart}>
          התחלה מחדש
        </button>
      </div>
    </div>
  )
}

export default TerminalNodeView
