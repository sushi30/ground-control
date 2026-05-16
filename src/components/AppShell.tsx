import type { ReactNode } from 'react'

import EmergencyButton from './EmergencyButton'

type AppShellProps = {
  children: ReactNode
}

function AppShell({ children }: AppShellProps) {
  return (
    <div className="min-h-svh bg-stone-100 text-slate-950">
      <div className="mx-auto flex min-h-svh w-full max-w-3xl flex-col px-4 pb-28 pt-4 sm:px-6 sm:pt-6">
        <header className="mb-4 flex min-h-14 items-center justify-between rounded-3xl border border-white/70 bg-white/85 px-4 py-3 shadow-sm backdrop-blur">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-teal-700">
              Ground Control
            </p>
            <p className="mt-1 text-sm font-medium text-slate-600">
              תמיכה שקטה בזמן אמת
            </p>
          </div>
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-teal-900 text-xl font-black text-white">
            ג
          </div>
        </header>

        <main className="flex flex-1">{children}</main>
      </div>

      <EmergencyButton />
    </div>
  )
}

export default AppShell
