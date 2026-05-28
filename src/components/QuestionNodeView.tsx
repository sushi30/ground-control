import type { QuestionNode } from '../protocol-engine/types'

type QuestionNodeViewProps = {
  node: QuestionNode
  onPick: (nextNodeId: string) => void
  canGoBack: boolean
  onBack: () => void
}

function QuestionNodeView({ node, onPick, canGoBack, onBack }: QuestionNodeViewProps) {
  return (
    <div className="space-y-6">
      <div className="space-y-4">
        <h2 className="text-[30px] font-bold leading-[1.18] tracking-[-0.018em] text-[var(--gc-text)]">{node.title}</h2>
        {node.body ? (
          <p className="rounded-[14px] border border-[var(--gc-line)] bg-[var(--gc-surface-soft)] px-[14px] py-3 text-base leading-[1.45] text-[var(--gc-muted)]">
            {node.body}
          </p>
        ) : null}
      </div>
      <div className="grid gap-3 pt-1">
        {node.options.map((option) => (
          <button
            key={option.nextNodeId}
            type="button"
            onClick={() => onPick(option.nextNodeId)}
            className="min-h-[60px] rounded-[18px] border border-[var(--gc-line)] bg-white px-[18px] py-4 text-center text-lg font-bold text-[var(--gc-text)] shadow-[0_6px_18px_rgba(30,41,51,0.04)] transition hover:border-[rgba(46,111,109,0.35)] active:scale-[0.985] focus:outline-none focus-visible:ring-4 focus-visible:ring-teal-200"
          >
            {option.label}
          </button>
        ))}
      </div>
      {canGoBack ? (
        <button className="min-h-11 rounded-full bg-[var(--gc-surface-soft)] px-4 text-sm font-bold text-[var(--gc-muted)] transition hover:text-[var(--gc-text)]" type="button" onClick={onBack}>
          חזרה
        </button>
      ) : null}
    </div>
  )
}

export default QuestionNodeView
