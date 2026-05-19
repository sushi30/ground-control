function EmergencyButton() {
  return (
    <a
      className="fixed inset-x-4 bottom-4 z-50 flex min-h-14 items-center justify-center rounded-[18px] bg-[var(--gc-critical)] px-5 py-4 text-center text-lg font-bold text-white shadow-[0_14px_32px_rgba(196,69,54,0.28)] ring-4 ring-white/90 transition hover:bg-red-700 focus:outline-none focus-visible:ring-4 focus-visible:ring-red-200 sm:inset-x-auto sm:left-6 sm:min-w-72"
      href="tel:100"
      aria-label="מצב חירום, התקשרו עכשיו למאה"
    >
      מצב חירום? התקשרו 100
    </a>
  )
}

export default EmergencyButton
