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
  const [downloadError, setDownloadError] = useState<string | null>(null)
  const [isDownloading, setIsDownloading] = useState(false)

  const downloadBlob = (blob: Blob, filename: string) => {
    const objectUrl = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = objectUrl
    link.download = filename
    document.body.appendChild(link)
    link.click()
    link.remove()

    window.setTimeout(() => URL.revokeObjectURL(objectUrl), 1000)
  }

  const downloadSvg = (svgText: string) => {
    const svgBlob = new Blob([svgText], { type: 'image/svg+xml;charset=utf-8' })
    downloadBlob(svgBlob, `${protocol.id || 'mermaid'}.svg`)
  }

  const loadImage = (url: string, timeoutMs: number) =>
    new Promise<HTMLImageElement>((resolve, reject) => {
      const image = new Image()
      image.decoding = 'async'

      const cleanup = () => {
        image.onload = null
        image.onerror = null
      }

      const timeoutId = window.setTimeout(() => {
        cleanup()
        reject(new Error('Timed out while loading Mermaid SVG.'))
      }, timeoutMs)

      image.onload = () => {
        window.clearTimeout(timeoutId)
        cleanup()
        resolve(image)
      }

      image.onerror = () => {
        window.clearTimeout(timeoutId)
        cleanup()
        reject(new Error('Failed to load Mermaid SVG.'))
      }

      image.src = url
    })

  const downloadPng = async () => {
    if (!svg || isDownloading) return

    setIsDownloading(true)
    setDownloadError(null)
    let exportedSvgText = ''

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

      exportedSvgText = new XMLSerializer().serializeToString(svgElement)
      const svgBlob = new Blob([exportedSvgText], { type: 'image/svg+xml;charset=utf-8' })
      const objectUrl = URL.createObjectURL(svgBlob)

      try {
        const pngBlob = await new Promise<Blob>((resolve, reject) => {
          void loadImage(objectUrl, 5000)
            .then((image) => {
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
            })
            .catch(reject)
        })

        downloadBlob(pngBlob, `${protocol.id || 'mermaid'}.png`)
      } finally {
        URL.revokeObjectURL(objectUrl)
      }
    } catch (error: unknown) {
      console.error('[MermaidAdminPage] png download failed', error)

      try {
        downloadSvg(exportedSvgText || svg)
        setDownloadError('הורדת PNG נכשלה או נתקעה, הורדתי SVG במקום.')
      } catch (fallbackError: unknown) {
        console.error('[MermaidAdminPage] svg fallback failed', fallbackError)
        setDownloadError('הורדת הקובץ נכשלה. נסה/י שוב.')
      }
    } finally {
      setIsDownloading(false)
    }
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
                <div className="space-y-4">
                  <div className="min-w-max" dangerouslySetInnerHTML={{ __html: svg }} />
                  <button
                    className="inline-flex min-h-11 items-center justify-center rounded-full border border-[rgba(46,111,109,0.25)] bg-[var(--gc-primary)] px-4 text-sm font-bold text-white transition hover:bg-[var(--gc-primary-dark)] disabled:cursor-not-allowed disabled:opacity-60"
                    type="button"
                    onClick={downloadPng}
                    disabled={isDownloading}
                  >
                    {isDownloading ? 'מוריד PNG...' : 'הורדת PNG'}
                  </button>
                  {downloadError ? (
                    <p className="text-sm font-semibold text-[var(--gc-warning)]">{downloadError}</p>
                  ) : null}
                </div>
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
