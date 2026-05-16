import { useState } from 'react'

import AppShell from './components/AppShell'

type Screen = 'home' | 'protocol-start'
type ProtocolMode = 'live' | 'practice'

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
        <section className="flex w-full flex-col gap-6 rounded-[2rem] bg-white px-5 py-6 shadow-xl shadow-slate-200/80 sm:px-8 sm:py-8">
          <button
            className="min-h-11 self-start rounded-full bg-slate-100 px-4 text-sm font-bold text-slate-700 transition hover:bg-slate-200 focus:outline-none focus-visible:ring-4 focus-visible:ring-slate-200"
            type="button"
            onClick={() => setScreen('home')}
          >
            חזרה למסך הבית
          </button>

          <div className="space-y-3">
            <p className="text-sm font-black uppercase tracking-[0.2em] text-teal-700">
              {mode === 'live' ? 'התחלת ליווי' : 'מצב תרגול'}
            </p>
            <h1 className="text-3xl font-black leading-tight tracking-tight text-slate-950 sm:text-4xl">
              לפני שמתחילים, ודאו שאתם במקום בטוח ויכולים לדבר בנחת.
            </h1>
            <p className="text-lg leading-8 text-slate-600">
              זהו מסך פרוטוקול סטטי בלבד. בהמשך יתווספו שלבים דינמיים, אבל
              כרגע המטרה היא לוודא שהמעטפת מוכנה ל-RTL ולמובייל.
            </p>
          </div>

          <div className="grid gap-3">
            {['נשמו נשימה איטית אחת', 'שאלו: איפה את/ה עכשיו?', 'שמרו על טון קצר וברור'].map(
              (step) => (
                <div
                  className="rounded-3xl border border-teal-100 bg-teal-50 px-4 py-4 text-lg font-bold text-teal-950"
                  key={step}
                >
                  {step}
                </div>
              ),
            )}
          </div>
        </section>
      )}
    </AppShell>
  )
}

export default App
