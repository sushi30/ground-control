import { useEffect, useId, useMemo, useRef, useState } from 'react'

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
  const chartContainerRef = useRef<HTMLDivElement | null>(null)
  const [svg, setSvg] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [isDownloading, setIsDownloading] = useState(false)
  const [isFullscreen, setIsFullscreen] = useState(false)

  const downloadPng = async () => {
    if (!svg || isDownloading) return

    setIsDownloading(true)

    try {
      const parser = new DOMParser()
      const parsed = parser.parseFromString(svg, 'image/svg+xml')
      const svgElement = parsed.documentElement

      if (!svgElement.getAttribute('xmlns')) {
        svgElement.setAttribute('xmlns', 'http://www.w3.org/2000/svg')
      }

      const viewBox = svgElement.getAttribute('viewBox')?.split(/\s+/).map(Number)
      const width = Number(svgElement.getAttribute('width')) || viewBox?.[2] || 1600
      const height = Number(svgElement.getAttribute('height')) || viewBox?.[3] || 900

      const svgText = new XMLSerializer().serializeToString(svgElement)
      const svgBlob = new Blob([svgText], { type: 'image/svg+xml;charset=utf-8' })
      const objectUrl = URL.createObjectURL(svgBlob)

      try {
        const image = new Image()
        image.decoding = 'async'

      const pngBlob = await new Promise<Blob>((resolve, reject) => {
        image.onload = () => {
          const canvas = document.createElement('canvas')
          canvas.width = width
          canvas.height = height

            const context = canvas.getContext('2d')
            if (!context) {
              reject(new Error('Canvas rendering is unavailable.'))
              return
            }

            context.fillStyle = '#ffffff'
            context.fillRect(0, 0, width, height)
            context.drawImage(image, 0, 0, width, height)
            canvas.toBlob((blob) => {
              if (blob) {
                resolve(blob)
                return
              }

              reject(new Error('Failed to create PNG blob.'))
            }, 'image/png')
          }

          image.onerror = () => reject(new Error('Failed to load Mermaid SVG.'))
          image.src = objectUrl
        })

        const link = document.createElement('a')
        link.href = URL.createObjectURL(pngBlob)
        link.download = `${protocol.id || 'mermaid'}.png`
        document.body.appendChild(link)
        link.click()
        link.remove()
        URL.revokeObjectURL(link.href)
      } finally {
        URL.revokeObjectURL(objectUrl)
      }
    } finally {
      setIsDownloading(false)
    }
  }

  const toggleFullscreen = async () => {
    const container = chartContainerRef.current
    if (!container) return

    if (document.fullscreenElement) {
      await document.exitFullscreen()
      return
    }

    await container.requestFullscreen()
  }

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

  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(document.fullscreenElement === chartContainerRef.current)
    }

    document.addEventListener('fullscreenchange', handleFullscreenChange)
    handleFullscreenChange()

    return () => document.removeEventListener('fullscreenchange', handleFullscreenChange)
  }, [])

  const nodeCount = Object.keys(protocol.nodes).length

  return (
    <div className="h-svh bg-[var(--gc-bg)] p-0 text-[var(--gc-text)]">
      <div className="grid h-full min-h-0 w-full grid-rows-[auto_1fr] overflow-hidden bg-[var(--gc-surface)]">
        <header className="flex flex-col gap-3 border-b border-[var(--gc-line)] px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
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

        <main className="grid min-h-0 gap-4 overflow-hidden px-5 py-5 lg:grid-cols-[minmax(0,1.5fr)_minmax(280px,0.5fr)]">
          <section className="flex min-h-0 flex-col overflow-hidden rounded-[24px] border border-[var(--gc-line)] bg-[var(--gc-surface-soft)] p-4">
            <div className="mb-3 flex items-center justify-between gap-3 text-sm text-[var(--gc-muted)]">
              <span>{protocol.id}</span>
              <span>{nodeCount} צמתים</span>
            </div>

            <div ref={chartContainerRef} className="relative min-h-0 flex-1 overflow-auto rounded-[20px] border border-white/70 bg-white p-4">
              {svg ? (
                <div className="absolute right-4 top-4 z-10 flex gap-2">
                  <button
                    className="inline-flex min-h-10 items-center justify-center rounded-full border border-[rgba(46,111,109,0.25)] bg-white/95 px-4 text-sm font-bold text-[var(--gc-primary)] shadow-[0_8px_24px_rgba(30,41,51,0.12)] backdrop-blur transition hover:bg-[var(--gc-surface-soft)] disabled:cursor-not-allowed disabled:opacity-60 focus:outline-none focus-visible:ring-4 focus-visible:ring-teal-200"
                    type="button"
                    onClick={downloadPng}
                    disabled={isDownloading}
                  >
                    {isDownloading ? 'מוריד PNG...' : 'הורדת PNG'}
                  </button>
                  <button
                    className="inline-flex min-h-10 items-center justify-center rounded-full border border-[rgba(46,111,109,0.25)] bg-[var(--gc-primary)] px-4 text-sm font-bold text-white shadow-[0_8px_24px_rgba(30,41,51,0.12)] transition hover:bg-[var(--gc-primary-dark)] focus:outline-none focus-visible:ring-4 focus-visible:ring-teal-200"
                    type="button"
                    onClick={() => void toggleFullscreen()}
                  >
                    {isFullscreen ? 'יציאה ממסך מלא' : 'מסך מלא'}
                  </button>
                </div>
              ) : null}

              {error ? (
                <div className="rounded-[16px] border border-[rgba(196,69,54,0.28)] bg-[var(--gc-critical-bg)] p-4 text-sm font-semibold text-[var(--gc-critical)]">
                  {error}
                </div>
              ) : svg ? (
                <div className="space-y-4 pt-14">
                  <div className="min-w-max" dangerouslySetInnerHTML={{ __html: svg }} />
                </div>
              ) : (
                <div className="py-12 text-center text-sm font-semibold text-[var(--gc-muted)]">מעבד תרשים...</div>
              )}
            </div>
          </section>

          <aside className="grid min-h-0 content-start gap-4 overflow-auto">
            <div className="rounded-[24px] border border-[var(--gc-line)] bg-white p-4">
              <p className="text-sm font-bold text-[var(--gc-muted)]">צומת התחלה</p>
              <p className="mt-2 text-lg font-bold text-[var(--gc-text)]">{protocol.startNodeId}</p>
            </div>

            <div className="rounded-[24px] border border-[var(--gc-line)] bg-white p-4">
              <p className="text-sm font-bold text-[var(--gc-muted)]">כותרת הפרוטוקול</p>
              <p className="mt-2 text-lg font-bold text-[var(--gc-text)]">{protocol.title}</p>
            </div>
          </aside>
        </main>
      </div>
    </div>
  )
}

export default MermaidAdminPage
