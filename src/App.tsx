import { useState } from 'react'
import YAML from 'yaml'

import AppShell from './components/AppShell'
import { validateProtocol } from './protocol-engine/validateProtocol'
import type { ActionNode, Protocol, QuestionNode, TerminalNode } from './protocol-engine/types'
import sampleProtocolYaml from './protocols/unknown-crisis.v1.yaml?raw'

type Screen = 'home' | 'protocol-start'
type ProtocolMode = 'live' | 'practice'

const parsedProtocol = YAML.parse(sampleProtocolYaml) as unknown

const protocol = (() => {
  const result = validateProtocol(parsedProtocol)
  if (!result.valid) {
    throw new Error(`Invalid protocol:\n${result.errors.join('\n')}`)
  }

  return parsedProtocol as Protocol
})()

function App() {
  const [screen, setScreen] = useState<Screen>('home')
  const [mode, setMode] = useState<ProtocolMode>('live')

  const startProtocol = (nextMode: ProtocolMode) => {
    setMode(nextMode)
    setScreen('protocol-start')
  }

  return (
    <AppShell>
      {screen === 'home' ? (
        <section className="flex w-full flex-col justify-between gap-8 rounded-[2rem] bg-white px-5 py-6 shadow-xl shadow-slate-200/80 sm:px-8 sm:py-8">
          <div className="space-y-6">
            <div className="inline-flex min-h-11 items-center rounded-full bg-teal-50 px-4 text-sm font-bold text-teal-800">
              מצב ליווי בעברית, מימין לשמאל
            </div>

            <div className="space-y-4">
              <h1 className="text-4xl font-black leading-tight tracking-tight text-slate-950 sm:text-5xl">
                עוזרים לך להישאר רגוע/ה בזמן שמישהו צריך אותך.
              </h1>
              <p className="text-lg leading-8 text-slate-600">
                מסך פתיחה סטטי ובטוח לתרגול זרימת סיוע ראשונית, בלי התחברות,
                בלי איסוף פרטים ובלי קריאות שרת.
              </p>
            </div>
          </div>

          <div className="space-y-3">
            <button
              className="flex min-h-16 w-full items-center justify-center rounded-3xl bg-teal-800 px-6 py-4 text-xl font-black text-white shadow-lg shadow-teal-900/25 transition hover:bg-teal-900 focus:outline-none focus-visible:ring-4 focus-visible:ring-teal-200"
              type="button"
              onClick={() => startProtocol('live')}
            >
              אני עוזר/ת למישהו עכשיו
            </button>
            <button
              className="flex min-h-14 w-full items-center justify-center rounded-3xl border border-slate-200 bg-slate-50 px-6 py-4 text-lg font-bold text-slate-800 transition hover:bg-slate-100 focus:outline-none focus-visible:ring-4 focus-visible:ring-slate-200"
              type="button"
              onClick={() => startProtocol('practice')}
            >
              תרגול או סקירה לפני מצב אמת
            </button>
          </div>
        </section>
      ) : (
        <ProtocolRunner protocol={protocol} onExit={() => setScreen('home')} mode={mode} />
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
    <section className="flex w-full flex-col gap-6 rounded-[2rem] bg-white px-5 py-6 shadow-xl shadow-slate-200/80 sm:px-8 sm:py-8">
      <div className="flex items-center justify-between gap-3">
        <button
          className="min-h-11 rounded-full bg-slate-100 px-4 text-sm font-bold text-slate-700 transition hover:bg-slate-200 focus:outline-none focus-visible:ring-4 focus-visible:ring-slate-200"
          type="button"
          onClick={onExit}
        >
          חזרה למסך הבית
        </button>
        <button
          className="min-h-11 rounded-full bg-teal-50 px-4 text-sm font-bold text-teal-800 transition hover:bg-teal-100 focus:outline-none focus-visible:ring-4 focus-visible:ring-teal-200"
          type="button"
          onClick={restart}
        >
          התחלה מחדש
        </button>
      </div>

      <div className="space-y-2">
        <p className="text-sm font-black uppercase tracking-[0.2em] text-teal-700">
          {mode === 'live' ? 'התחלת ליווי' : 'מצב תרגול'}
        </p>
        <h1 className="text-3xl font-black leading-tight tracking-tight text-slate-950 sm:text-4xl">
          {protocol.title}
        </h1>
      </div>

      {!currentNode ? (
        <div className="rounded-3xl border border-red-200 bg-red-50 px-4 py-4 text-lg font-bold text-red-900">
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
    <div className="space-y-5">
      <div className="space-y-3">
        <h2 className="text-2xl font-black leading-tight text-slate-950">{node.title}</h2>
        {node.body ? <p className="text-lg leading-8 text-slate-600">{node.body}</p> : null}
      </div>
      <div className="grid gap-3">
        {node.options.map((option) => (
          <button
            key={option.nextNodeId}
            type="button"
            onClick={() => onPick(option.nextNodeId)}
            className="min-h-16 rounded-3xl bg-teal-800 px-5 py-4 text-right text-xl font-black text-white transition hover:bg-teal-900 focus:outline-none focus-visible:ring-4 focus-visible:ring-teal-200"
          >
            {option.label}
          </button>
        ))}
      </div>
      {canGoBack ? (
        <button className="min-h-11 rounded-full bg-slate-100 px-4 text-sm font-bold text-slate-700" type="button" onClick={onBack}>
          חזרה
        </button>
      ) : null}
    </div>
  )
}

function ActionView({ node, onContinue, canGoBack, onBack }: { node: ActionNode; onContinue: () => void; canGoBack: boolean; onBack: () => void }) {
  const sections = [
    ['מה להגיד', node.sayThis],
    ['מה לשאול', node.askThis],
    ['מה לעשות', node.doThis],
    ['מה להימנע ממנו', node.avoidThis],
  ] as const

  return (
    <div className="space-y-5">
      <div className="space-y-3 rounded-3xl bg-teal-50 px-4 py-4">
        <h2 className="text-2xl font-black leading-tight text-teal-950">{node.title}</h2>
        {node.body ? <p className="text-lg leading-8 text-teal-900">{node.body}</p> : null}
      </div>
      <div className="grid gap-3">
        {sections
          .filter(([, items]) => items && items.length > 0)
          .map(([label, items]) => (
            <div key={label} className="rounded-3xl border border-slate-200 bg-white px-4 py-4">
              <p className="text-sm font-black uppercase tracking-[0.18em] text-slate-500">{label}</p>
              <ul className="mt-3 space-y-2 text-lg leading-8 text-slate-800">
                {items!.map((item) => (
                  <li key={item}>• {item}</li>
                ))}
              </ul>
            </div>
          ))}
        {node.actions?.length ? (
          <div className="grid gap-3">
            {node.actions.map((action) => (
              <a key={action.href} className="min-h-14 rounded-3xl bg-slate-900 px-5 py-4 text-center text-lg font-bold text-white" href={action.href}>
                {action.label}
              </a>
            ))}
          </div>
        ) : null}
      </div>
      <div className="flex gap-3">
        {canGoBack ? (
          <button className="min-h-11 rounded-full bg-slate-100 px-4 text-sm font-bold text-slate-700" type="button" onClick={onBack}>
            חזרה
          </button>
        ) : null}
        {node.nextNodeId ? (
          <button className="min-h-11 rounded-full bg-teal-800 px-4 text-sm font-bold text-white" type="button" onClick={onContinue}>
            המשך/י
          </button>
        ) : null}
      </div>
    </div>
  )
}

function TerminalView({ node, onRestart, canGoBack, onBack }: { node: TerminalNode; onRestart: () => void; canGoBack: boolean; onBack: () => void }) {
  return (
    <div className="space-y-5">
      <div className="space-y-3 rounded-3xl bg-slate-50 px-4 py-4">
        <h2 className="text-2xl font-black leading-tight text-slate-950">{node.title}</h2>
        {node.body ? <p className="text-lg leading-8 text-slate-600">{node.body}</p> : null}
      </div>
      <div className="flex gap-3">
        {canGoBack ? (
          <button className="min-h-11 rounded-full bg-slate-100 px-4 text-sm font-bold text-slate-700" type="button" onClick={onBack}>
            חזרה
          </button>
        ) : null}
        <button className="min-h-11 rounded-full bg-teal-800 px-4 text-sm font-bold text-white" type="button" onClick={onRestart}>
          התחלה מחדש
        </button>
      </div>
    </div>
  )
}

export default App
