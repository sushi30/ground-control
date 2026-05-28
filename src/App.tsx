import { useEffect, useState } from 'react'
import YAML from 'yaml'

import { getAdminNodeIdFromPath } from './adminRoutes'
import AppShell from './components/AppShell'
import MermaidAdminPage from './components/MermaidAdminPage'
import ProtocolRunner, { type ProtocolMode } from './components/ProtocolRunner'
import { validateProtocol } from './protocol-engine/validateProtocol'
import type { Protocol } from './protocol-engine/types'
import sampleProtocolYaml from './protocols/unknown-crisis.v1.yaml?raw'

type Screen = 'home' | 'protocol-start'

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
  const adminNodeId = getAdminNodeIdFromPath(currentPath)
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

  if (adminNodeId) {
    return (
      <AppShell>
        <ProtocolRunner
          key={adminNodeId}
          protocol={startup.protocol}
          mode="practice"
          initialNodeId={adminNodeId}
          exitLabel="חזרה לתרשים"
          onExit={() => navigate('/admin')}
        />
      </AppShell>
    )
  }

  if (currentPath === '/admin/node' || currentPath.startsWith('/admin/node/')) {
    return (
      <AppShell>
        <section className="flex min-h-full w-full flex-col justify-between gap-8 pb-2">
          <div className="space-y-4 pt-16">
            <p className="text-[15px] font-bold text-[var(--gc-critical)]">נתיב admin לא תקין</p>
            <h1 className="text-[34px] font-bold leading-[1.12] tracking-[-0.018em] text-[var(--gc-text)]">
              צומת ה-admin המבוקש לא נמצא
            </h1>
            <p className="text-lg leading-[1.55] text-[var(--gc-muted)]">{currentPath}</p>
          </div>

          <button
            className="flex min-h-[60px] w-full items-center justify-center rounded-[18px] border border-[var(--gc-primary)] bg-[var(--gc-primary)] px-[18px] py-4 text-lg font-bold text-white shadow-[0_12px_28px_rgba(46,111,109,0.28)] transition hover:bg-[var(--gc-primary-dark)] active:scale-[0.985] focus:outline-none focus-visible:ring-4 focus-visible:ring-teal-200"
            type="button"
            onClick={() => navigate('/admin')}
          >
            חזרה לתרשים
          </button>
        </section>
      </AppShell>
    )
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
          </div>
        </section>
      ) : (
        <ProtocolRunner protocol={startup.protocol} onExit={() => setScreen('home')} mode={mode} />
      )}
    </AppShell>
  )
}

export default App
