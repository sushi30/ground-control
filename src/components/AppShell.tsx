import type { ReactNode } from 'react'

import EmergencyButton from './EmergencyButton'

type AppShellProps = {
  children: ReactNode
}

function AppShell({ children }: AppShellProps) {
  return (
    <div className="min-h-svh px-4 pb-24 pt-4 text-[var(--gc-text)] sm:grid sm:place-items-center sm:px-6 sm:py-7">
      <div className="mx-auto flex min-h-[calc(100svh-7rem)] w-full max-w-[390px] flex-col overflow-hidden rounded-[38px] border border-slate-900/10 bg-[var(--gc-surface)] shadow-[0_18px_50px_rgba(30,41,51,0.12)] sm:h-[760px] sm:min-h-0">
        <header className="flex min-h-9 items-center justify-between gap-3 px-[22px] pt-7 text-sm font-semibold text-[var(--gc-muted)]">
          <div>
            <p className="font-bold text-[var(--gc-primary)]">כלי הנחיה</p>
          </div>
          <div className="flex h-9 w-9 items-center justify-center rounded-2xl bg-[var(--gc-surface-soft)] text-base font-black text-[var(--gc-primary)]">
            ג
          </div>
        </header>

        <main className="flex flex-1 overflow-y-auto px-[22px] pb-8 pt-7">{children}</main>
      </div>

      <EmergencyButton />
    </div>
  )
}

export default AppShell
