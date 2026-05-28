import type { ReactNode } from 'react'

type ProtocolToolbarProps = {
  canGoBack: boolean
  onBack: () => void
  onHome: () => void
  onRestart: () => void
}

function ProtocolToolbar({ canGoBack, onBack, onHome, onRestart }: ProtocolToolbarProps) {
  return (
    <div dir="ltr" className="flex items-center justify-start gap-2">
      <ToolbarButton label="חזרה למסך הבית" onClick={onHome}>
        <HomeIcon />
      </ToolbarButton>

      <ToolbarButton label="חזרה לצעד הקודם" disabled={!canGoBack} onClick={onBack}>
        <BackIcon />
      </ToolbarButton>

      <ToolbarButton label="התחלה מחדש" onClick={onRestart}>
        <RestartIcon />
      </ToolbarButton>
    </div>
  )
}

function ToolbarButton({
  label,
  onClick,
  disabled,
  children,
}: {
  label: string
  onClick: () => void
  disabled?: boolean
  children: ReactNode
}) {
  return (
    <button
      aria-label={label}
      className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[var(--gc-line)] bg-white text-[var(--gc-muted)] shadow-[0_6px_18px_rgba(30,41,51,0.06)] transition hover:border-[rgba(46,111,109,0.35)] hover:text-[var(--gc-text)] focus:outline-none focus-visible:ring-4 focus-visible:ring-teal-200 disabled:cursor-not-allowed disabled:opacity-40"
      disabled={disabled}
      title={label}
      type="button"
      onClick={onClick}
    >
      {children}
    </button>
  )
}

function HomeIcon() {
  return (
    <svg aria-hidden="true" fill="none" viewBox="0 0 24 24" className="h-5 w-5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 10.5 12 3l9 7.5" />
      <path d="M5.5 9.5V21h13V9.5" />
      <path d="M9 21v-6h6v6" />
    </svg>
  )
}

function BackIcon() {
  return (
    <svg aria-hidden="true" fill="none" viewBox="0 0 24 24" className="h-5 w-5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M9 18 15 12l-6-6" />
    </svg>
  )
}

function RestartIcon() {
  return (
    <svg aria-hidden="true" fill="none" viewBox="0 0 24 24" className="h-5 w-5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 12a9 9 0 0 1 15.3-6.3L21 8" />
      <path d="M21 3v5h-5" />
      <path d="M21 12a9 9 0 0 1-15.3 6.3L3 16" />
      <path d="M8 21H3v-5" />
    </svg>
  )
}

export default ProtocolToolbar
