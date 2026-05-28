import { useState } from 'react'

import ActionNodeView from './ActionNodeView'
import ProtocolToolbar from './ProtocolToolbar'
import QuestionNodeView from './QuestionNodeView'
import TerminalNodeView from './TerminalNodeView'
import type { Protocol } from '../protocol-engine/types'
import { getProtocolProgress } from '../protocol-engine/progress'

export type ProtocolMode = 'live' | 'practice'

type ProtocolRunnerProps = {
  protocol: Protocol
  onExit: () => void
  initialNodeId?: string
}

function ProtocolRunner({ protocol, onExit, initialNodeId }: ProtocolRunnerProps) {
  const [history, setHistory] = useState<string[]>([])
  const [currentNodeId, setCurrentNodeId] = useState(initialNodeId ?? protocol.startNodeId)

  const currentNode = protocol.nodes[currentNodeId]
  const startNodeId = initialNodeId ?? protocol.startNodeId
  const progress = getProtocolProgress(protocol, currentNodeId)
  const isProgressComplete = progress.totalSegments > 0 && progress.filledSegments === progress.totalSegments

  const goBack = () => {
    const previous = history.at(-1)
    if (!previous) return

    setHistory((prev) => prev.slice(0, -1))
    setCurrentNodeId(previous)
  }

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
      <ProtocolToolbar canGoBack={history.length > 0} onBack={goBack} onHome={onExit} onRestart={restart} />

      <div className="flex flex-1 flex-col gap-6">
        <div className="flex-1">
          {!currentNode ? (
            <div className="rounded-[18px] border border-[rgba(196,69,54,0.35)] bg-[var(--gc-critical-bg)] px-4 py-4 text-lg font-bold text-[var(--gc-critical)]">
              חסר צומת פעיל בפרוטוקול.
            </div>
          ) : currentNode.type === 'question' ? (
            <QuestionNodeView
              node={currentNode}
              onPick={goToNode}
            />
          ) : currentNode.type === 'action' ? (
            <ActionNodeView
              node={currentNode}
              onNext={goToNode}
            />
          ) : (
            <TerminalNodeView
              node={currentNode}
              onRestart={restart}
            />
          )}
        </div>

        {progress.totalSegments > 0 ? (
          <div
            aria-label="התקדמות בפרוטוקול"
            aria-valuemin={0}
            aria-valuemax={progress.totalSegments}
            aria-valuenow={progress.filledSegments}
            className="mt-auto pt-6"
            role="progressbar"
          >
            <div className="flex gap-1 rounded-full bg-white/75 p-2 shadow-[0_8px_24px_rgba(30,41,51,0.08)] backdrop-blur">
              {Array.from({ length: progress.totalSegments }, (_, index) => (
                <span
                  key={index}
                  className={`h-2 flex-1 rounded-full ${index < progress.filledSegments ? (isProgressComplete ? 'bg-emerald-500' : 'bg-[var(--gc-primary)]') : 'bg-[var(--gc-line)]'}`}
                />
              ))}
            </div>
          </div>
        ) : null}
      </div>
    </section>
  )
}

export default ProtocolRunner
