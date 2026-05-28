import { useEffect, useId, useMemo, useState } from 'react'

import type { Protocol } from '../protocol-engine/types'
import { buildMermaidOverview } from '../protocol-engine/buildMermaid'

type MermaidAdminPageProps = {
  protocol: Protocol
  onExit: () => void
}

const mermaidConfig = {
  startOnLoad: false,
  securityLevel: 'strict' as const,
  theme: 'base' as const,
  flowchart: {
    htmlLabels: false,
    useMaxWidth: false,
    nodeSpacing: 28,
    rankSpacing: 36,
  },
}

function MermaidAdminPage({ protocol, onExit }: MermaidAdminPageProps) {
  const diagram = useMemo(() => buildMermaidOverview(protocol), [protocol])
  const renderKey = useId().replace(/:/g, '')
  const [svg, setSvg] = useState('')
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false

    console.info('[MermaidAdminPage] mount', { route: window.location.pathname, protocolId: protocol.id })

    const renderDiagram = async () => {
      try {
        const { default: mermaid } = await import('mermaid')
        mermaid.initialize(mermaidConfig)
        const renderResult = await mermaid.render(`mermaid-${renderKey}`, diagram)

        if (cancelled) return
        setSvg(renderResult.svg)
        setError(null)
        console.info('[MermaidAdminPage] rendered', { nodeCount: Object.keys(protocol.nodes).length })
      } catch (renderError: unknown) {
        if (cancelled) return
        setSvg('')
        setError(renderError instanceof Error ? renderError.message : 'Failed to render Mermaid diagram.')
        console.error('[MermaidAdminPage] render failed', renderError)
      }
    }

    void renderDiagram()

    return () => {
      cancelled = true
      console.info('[MermaidAdminPage] unmount')
    }
  }, [diagram, protocol, renderKey])

  const nodeCount = Object.keys(protocol.nodes).length

  return (
    <div className="min-h-svh bg-[var(--gc-bg)] p-0 text-[var(--gc-text)]">
      <div className="flex min-h-svh w-full flex-col gap-4 overflow-hidden bg-[var(--gc-surface)]">
        <header className="flex flex-col gap-3 border-b border-[var(--gc-line)] px-5 py-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1">
            <p className="text-sm font-bold text-[var(--gc-primary)]">ניהול Mermaid</p>
            <h1 className="text-2xl font-bold tracking-[-0.02em] text-[var(--gc-text)]">מבט על הזרימה</h1>
          </div>

          <button
            className="inline-flex min-h-11 items-center justify-center rounded-full border border-[rgba(46,111,109,0.25)] bg-white px-4 text-sm font-bold text-[var(--gc-primary)] transition hover:bg-[var(--gc-surface-soft)] focus:outline-none focus-visible:ring-4 focus-visible:ring-teal-200"
            type="button"
            onClick={onExit}
          >
            חזרה לאפליקציה
          </button>
        </header>

        <main className="grid flex-1 gap-4 px-5 pb-5 lg:grid-cols-[minmax(0,1.5fr)_minmax(280px,0.5fr)]">
          <section className="overflow-hidden rounded-[24px] border border-[var(--gc-line)] bg-[var(--gc-surface-soft)] p-4">
            <div className="mb-3 flex items-center justify-between gap-3 text-sm text-[var(--gc-muted)]">
              <span>{protocol.id}</span>
              <span>{nodeCount} צמתים</span>
            </div>

            <div className="overflow-x-auto rounded-[20px] border border-white/70 bg-white p-4">
              {error ? (
                <div className="rounded-[16px] border border-[rgba(196,69,54,0.28)] bg-[var(--gc-critical-bg)] p-4 text-sm font-semibold text-[var(--gc-critical)]">
                  {error}
                </div>
              ) : svg ? (
                <div className="min-w-max" dangerouslySetInnerHTML={{ __html: svg }} />
              ) : (
                <div className="py-12 text-center text-sm font-semibold text-[var(--gc-muted)]">מעבד תרשים...</div>
              )}
            </div>
          </section>

          <aside className="grid content-start gap-4">
            <div className="rounded-[24px] border border-[var(--gc-line)] bg-white p-4">
              <p className="text-sm font-bold text-[var(--gc-muted)]">צומת התחלה</p>
              <p className="mt-2 text-lg font-bold text-[var(--gc-text)]">{protocol.startNodeId}</p>
            </div>

            <div className="rounded-[24px] border border-[var(--gc-line)] bg-white p-4">
              <p className="text-sm font-bold text-[var(--gc-muted)]">כותרת הפרוטוקול</p>
              <p className="mt-2 text-lg font-bold text-[var(--gc-text)]">{protocol.title}</p>
            </div>

            <div className="rounded-[24px] border border-[var(--gc-line)] bg-white p-4">
              <p className="text-sm font-bold text-[var(--gc-muted)]">נתיב</p>
              <p className="mt-2 text-lg font-bold text-[var(--gc-text)]">/admin</p>
            </div>
          </aside>
        </main>
      </div>
    </div>
  )
}

export default MermaidAdminPage
