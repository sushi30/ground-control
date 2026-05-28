import { useEffect, useState } from 'react'
import YAML from 'yaml'

import AppShell from './components/AppShell'
import MermaidAdminPage from './components/MermaidAdminPage'
import { validateProtocol } from './protocol-engine/validateProtocol'
import type { ActionNode, Protocol, QuestionNode, TerminalNode } from './protocol-engine/types'
import sampleProtocolYaml from './protocols/unknown-crisis.v1.yaml?raw'

type Screen = 'home' | 'protocol-start'
type ProtocolMode = 'live' | 'practice'

const getPathname = () => (typeof window === 'undefined' ? '/' : window.location.pathname)
const normalizePathname = (pathname: string) => (pathname !== '/' ? pathname.replace(/\/+$/, '') || '/' : pathname)

type StartupState =
  | { protocol: Protocol; error: null }
  | { protocol: null; error: string[] }

const createStartupState = (): StartupState => {
  try {
    const parsedProtocol = YAML.parse(sampleProtocolYaml) as unknown
    const result = validateProtocol(parsedProtocol)

    if (!result.valid) {
      return { protocol: null, error: result.errors }
    }

    return { protocol: parsedProtocol as Protocol, error: null }
  } catch (error: unknown) {
    return {
      protocol: null,
      error: [error instanceof Error ? error.message : 'Failed to parse protocol YAML.'],
    }
  }
}

function App() {
  const [startup] = useState(createStartupState)
  const [pathname, setPathname] = useState(getPathname)
  const [screen, setScreen] = useState<Screen>('home')
  const [mode, setMode] = useState<ProtocolMode>('live')

  useEffect(() => {
    const handlePopState = () => {
      setPathname(getPathname())
    }

    window.addEventListener('popstate', handlePopState)
    return () => window.removeEventListener('popstate', handlePopState)
  }, [])

  const navigate = (nextPathname: string) => {
    if (typeof window === 'undefined') return
    if (normalizePathname(window.location.pathname) === normalizePathname(nextPathname)) return

    window.history.pushState({}, '', nextPathname)
    setPathname(nextPathname)
  }

  const currentPath = normalizePathname(pathname)
  const isMermaidRoute = currentPath === '/admin' || currentPath === '/mermaid'

  const startProtocol = (nextMode: ProtocolMode) => {
    setMode(nextMode)
    setScreen('protocol-start')
  }

  if (startup.error) {
    return (
      <div className="min-h-svh bg-[var(--gc-bg)] p-0 text-[var(--gc-text)]">
        <div className="flex min-h-svh w-full flex-col gap-4 overflow-hidden bg-[var(--gc-surface)] px-5 py-5">
          <header className="flex flex-col gap-3 border-b border-[var(--gc-line)] pb-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-1">
              <p className="text-sm font-bold text-[var(--gc-critical)]">פרוטוקול לא תקין</p>
              <h1 className="text-2xl font-bold tracking-[-0.02em] text-[var(--gc-text)]">יש שגיאה בהגדרת הזרימה</h1>
            </div>
          </header>

          <main className="grid flex-1 gap-4 lg:grid-cols-[minmax(0,1.5fr)_minmax(280px,0.5fr)]">
            <section className="space-y-4 rounded-[24px] border border-[rgba(196,69,54,0.28)] bg-[var(--gc-critical-bg)] p-5">
              <p className="text-lg leading-[1.55] text-[var(--gc-text)]">
                תקן/י את הקובץ `src/protocols/unknown-crisis.v1.yaml` כדי שהאפליקציה תיטען.
              </p>

              <div className="rounded-[18px] border border-[rgba(196,69,54,0.18)] bg-white p-4 text-sm leading-6 text-[var(--gc-text)]">
                <p className="mb-3 font-bold text-[var(--gc-critical)]">פרטי השגיאה</p>
                <ul className="space-y-2">
                  {startup.error.map((message) => (
                    <li key={message} className="rounded-[14px] bg-[var(--gc-critical-bg)] px-3 py-2 font-medium">
                      {message}
                    </li>
                  ))}
                </ul>
              </div>
            </section>

            <aside className="grid content-start gap-4">
              <div className="rounded-[24px] border border-[var(--gc-line)] bg-white p-4">
                <p className="text-sm font-bold text-[var(--gc-muted)]">נתיב</p>
                <p className="mt-2 text-lg font-bold text-[var(--gc-text)]">{currentPath}</p>
              </div>

              <div className="rounded-[24px] border border-[var(--gc-line)] bg-white p-4">
                <p className="text-sm font-bold text-[var(--gc-muted)]">מצב</p>
                <p className="mt-2 text-lg font-bold text-[var(--gc-text)]">טעינת פרוטוקול</p>
              </div>
            </aside>
          </main>
        </div>
      </div>
    )
  }

  if (isMermaidRoute) {
    return <MermaidAdminPage protocol={startup.protocol} onExit={() => navigate('/')} />
  }

  return (
    <AppShell>
      {screen === 'home' ? (
        <section className="flex min-h-full w-full flex-col justify-between gap-8 pb-2">
          <div className="space-y-7 pt-16">
            <div className="text-[15px] font-bold text-[var(--gc-primary)]">
              מצב ליווי בעברית, מימין לשמאל
            </div>

            <div className="space-y-4">
              <h1 className="text-[34px] font-bold leading-[1.12] tracking-[-0.018em] text-[var(--gc-text)]">
                עוזרים לך להישאר רגוע/ה בזמן שמישהו צריך אותך.
              </h1>
              <p className="text-lg leading-[1.55] text-[var(--gc-muted)]">
                מסך פתיחה סטטי ובטוח לתרגול זרימת סיוע ראשונית, בלי התחברות,
                בלי איסוף פרטים ובלי קריאות שרת.
              </p>
            </div>
          </div>

          <div className="space-y-3">
            <button
              className="flex min-h-[60px] w-full items-center justify-center rounded-[18px] border border-[var(--gc-primary)] bg-[var(--gc-primary)] px-[18px] py-4 text-lg font-bold text-white shadow-[0_12px_28px_rgba(46,111,109,0.28)] transition hover:bg-[var(--gc-primary-dark)] active:scale-[0.985] focus:outline-none focus-visible:ring-4 focus-visible:ring-teal-200"
              type="button"
              onClick={() => startProtocol('live')}
            >
              אני עוזר/ת למישהו עכשיו
            </button>
            <button
              className="flex min-h-[60px] w-full items-center justify-center rounded-[18px] border border-[rgba(46,111,109,0.35)] bg-white px-[18px] py-4 text-lg font-bold text-[var(--gc-primary)] transition hover:bg-[var(--gc-surface-soft)] active:scale-[0.985] focus:outline-none focus-visible:ring-4 focus-visible:ring-teal-200"
              type="button"
              onClick={() => startProtocol('practice')}
            >
              תרגול או סקירה לפני מצב אמת
            </button>
            <button
              className="flex min-h-[52px] w-full items-center justify-center rounded-[18px] border border-dashed border-[rgba(46,111,109,0.28)] bg-transparent px-[18px] py-4 text-sm font-bold text-[var(--gc-muted)] transition hover:border-[rgba(46,111,109,0.45)] hover:text-[var(--gc-text)] focus:outline-none focus-visible:ring-4 focus-visible:ring-teal-200"
              type="button"
              onClick={() => navigate('/admin')}
            >
              ניהול Mermaid
            </button>
          </div>
        </section>
      ) : (
        <ProtocolRunner protocol={startup.protocol} onExit={() => setScreen('home')} mode={mode} />
      )}
    </AppShell>
  )
}

type ProtocolRunnerProps = {
  protocol: Protocol
  mode: ProtocolMode
  onExit: () => void
}

function ProtocolRunner({ protocol, mode, onExit }: ProtocolRunnerProps) {
  const [history, setHistory] = useState<string[]>([])
  const [currentNodeId, setCurrentNodeId] = useState(protocol.startNodeId)

  const currentNode = protocol.nodes[currentNodeId]

  const restart = () => {
    setHistory([])
    setCurrentNodeId(protocol.startNodeId)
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
          חזרה למסך הבית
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
        <QuestionView node={currentNode} onPick={goToNode} canGoBack={history.length > 0} onBack={() => {
          const previous = history.at(-1)
          if (!previous) return
          setHistory((prev) => prev.slice(0, -1))
          setCurrentNodeId(previous)
        }} />
      ) : currentNode.type === 'action' ? (
        <ActionView node={currentNode} onContinue={() => currentNode.nextNodeId && goToNode(currentNode.nextNodeId)} canGoBack={history.length > 0} onBack={() => {
          const previous = history.at(-1)
          if (!previous) return
          setHistory((prev) => prev.slice(0, -1))
          setCurrentNodeId(previous)
        }} />
      ) : (
        <TerminalView node={currentNode} onRestart={restart} canGoBack={history.length > 0} onBack={() => {
          const previous = history.at(-1)
          if (!previous) return
          setHistory((prev) => prev.slice(0, -1))
          setCurrentNodeId(previous)
        }} />
      )}
    </section>
  )
}

function QuestionView({ node, onPick, canGoBack, onBack }: { node: QuestionNode; onPick: (nextNodeId: string) => void; canGoBack: boolean; onBack: () => void }) {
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

function ActionView({ node, onContinue, canGoBack, onBack }: { node: ActionNode; onContinue: () => void; canGoBack: boolean; onBack: () => void }) {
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

function TerminalView({ node, onRestart, canGoBack, onBack }: { node: TerminalNode; onRestart: () => void; canGoBack: boolean; onBack: () => void }) {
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

export default App
