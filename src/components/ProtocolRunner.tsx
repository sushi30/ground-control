import { useState } from 'react'

import ActionNodeView from './ActionNodeView'
import QuestionNodeView from './QuestionNodeView'
import TerminalNodeView from './TerminalNodeView'
import type { Protocol } from '../protocol-engine/types'

export type ProtocolMode = 'live' | 'practice'

type ProtocolRunnerProps = {
  protocol: Protocol
  mode: ProtocolMode
  onExit: () => void
  exitLabel?: string
  initialNodeId?: string
}

function ProtocolRunner({ protocol, mode, onExit, exitLabel = 'חזרה למסך הבית', initialNodeId }: ProtocolRunnerProps) {
  const [history, setHistory] = useState<string[]>([])
  const [currentNodeId, setCurrentNodeId] = useState(initialNodeId ?? protocol.startNodeId)

  const currentNode = protocol.nodes[currentNodeId]
  const startNodeId = initialNodeId ?? protocol.startNodeId

  const restart = () => {
    setHistory([])
    setCurrentNodeId(startNodeId)
  }

  const goToNode = (nextNodeId: string) => {
    setHistory((prev) => [...prev, currentNodeId])
    setCurrentNodeId(nextNodeId)
  }

  return (
    <section className="flex min-h-full w-full flex-col gap-6 pb-2">
      <div className="flex min-h-9 items-center justify-between gap-3 text-sm font-semibold text-[var(--gc-muted)]">
        <button
          className="inline-flex min-h-9 items-center rounded-full px-0 py-2 text-sm font-semibold text-[var(--gc-muted)] transition hover:text-[var(--gc-text)] focus:outline-none focus-visible:ring-4 focus-visible:ring-slate-200"
          type="button"
          onClick={onExit}
        >
          {exitLabel}
        </button>
        <button
          className="inline-flex min-h-9 items-center rounded-full px-0 py-2 text-sm font-semibold text-[var(--gc-primary)] transition hover:text-[var(--gc-primary-dark)] focus:outline-none focus-visible:ring-4 focus-visible:ring-teal-200"
          type="button"
          onClick={restart}
        >
          התחלה מחדש
        </button>
      </div>

      <div className="space-y-2">
        <p className="text-[15px] font-bold text-[var(--gc-primary)]">
          {mode === 'live' ? 'התחלת ליווי' : 'מצב תרגול'}
        </p>
        <h1 className="text-[30px] font-bold leading-[1.18] tracking-[-0.018em] text-[var(--gc-text)]">
          {protocol.title}
        </h1>
      </div>

      {!currentNode ? (
        <div className="rounded-[18px] border border-[rgba(196,69,54,0.35)] bg-[var(--gc-critical-bg)] px-4 py-4 text-lg font-bold text-[var(--gc-critical)]">
          חסר צומת פעיל בפרוטוקול.
        </div>
      ) : currentNode.type === 'question' ? (
        <QuestionNodeView
          node={currentNode}
          onPick={goToNode}
          canGoBack={history.length > 0}
          onBack={() => {
            const previous = history.at(-1)
            if (!previous) return
            setHistory((prev) => prev.slice(0, -1))
            setCurrentNodeId(previous)
          }}
        />
      ) : currentNode.type === 'action' ? (
        <ActionNodeView
          node={currentNode}
          onContinue={() => currentNode.nextNodeId && goToNode(currentNode.nextNodeId)}
          canGoBack={history.length > 0}
          onBack={() => {
            const previous = history.at(-1)
            if (!previous) return
            setHistory((prev) => prev.slice(0, -1))
            setCurrentNodeId(previous)
          }}
        />
      ) : (
        <TerminalNodeView
          node={currentNode}
          onRestart={restart}
          canGoBack={history.length > 0}
          onBack={() => {
            const previous = history.at(-1)
            if (!previous) return
            setHistory((prev) => prev.slice(0, -1))
            setCurrentNodeId(previous)
          }}
        />
      )}
    </section>
  )
}

export default ProtocolRunner
