import { Bookmark, Settings } from "lucide-react"

interface HeaderProps {
  savedCount: number
  onOpenSaved: () => void
  onOpenSettings: () => void
}

export function Header({ savedCount, onOpenSaved, onOpenSettings }: HeaderProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-border bg-card/95 pt-[env(safe-area-inset-top)] backdrop-blur-xs">
      <div className="mx-auto flex h-14 w-full max-w-5xl items-center justify-between px-4 sm:px-6">
        <div className="flex items-center gap-2.5">
          <svg
            viewBox="0 0 100 100"
            className="size-7 shrink-0"
            aria-hidden="true"
            focusable="false"
          >
            <rect width="100" height="100" rx="22" className="fill-primary" />
            <g className="fill-primary-foreground">
              <path d="M43.0 30.5C31.8 32.5 23.0 41.8 23.0 54.0c0 8.8 5.2 14.5 12.2 14.5 6.0 0 10.6-4.2 10.6-9.9 0-5.4-3.8-9.2-9.2-9.2-1.4 0-2.6.2-3.5.7.9-5.8 4.9-10.7 11.4-12.5L43.0 30.5z" />
              <path d="M73.5 30.5C62.3 32.5 53.5 41.8 53.5 54.0c0 8.8 5.2 14.5 12.2 14.5 6.0 0 10.6-4.2 10.6-9.9 0-5.4-3.8-9.2-9.2-9.2-1.4 0-2.6.2-3.5.7.9-5.8 4.9-10.7 11.4-12.5L73.5 30.5z" />
            </g>
          </svg>
          <h1 className="text-base font-semibold tracking-tight text-foreground leading-none">
            MyQuote
          </h1>
        </div>

        <nav className="flex items-center gap-1" aria-label="Primary">
          <button
            type="button"
            onClick={onOpenSaved}
            className="relative inline-flex min-h-[48px] items-center gap-2 rounded-lg px-3 text-sm font-medium text-foreground transition-colors duration-[190ms] ease-out hover:bg-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card active:bg-muted motion-reduce:transition-none"
            aria-label={savedCount > 0 ? `Saved (${savedCount})` : "Saved"}
          >
            <Bookmark className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
            <span>Saved</span>
            {savedCount > 0 && (
              <span className="inline-flex min-w-5 items-center justify-center rounded-full bg-primary px-1.5 py-0.5 text-xs font-semibold leading-none text-primary-foreground tabular-nums">
                {savedCount}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={onOpenSettings}
            className="inline-flex min-h-[48px] items-center gap-2 rounded-lg px-3 text-sm font-medium text-foreground transition-colors duration-[190ms] ease-out hover:bg-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card active:bg-muted motion-reduce:transition-none"
            aria-label="Settings"
          >
            <Settings className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
            <span>Settings</span>
          </button>
        </nav>
      </div>
    </header>
  )
}
