import { useCallback, type KeyboardEvent } from "react"
import { Image, PenLine, Share2, SlidersHorizontal, type LucideIcon } from "lucide-react"
import type { TabId } from "@/types/quote"

interface TabDefinition {
  id: TabId
  label: string
  Icon: LucideIcon
}

const TABS: readonly TabDefinition[] = [
  { id: "write", label: "Write", Icon: PenLine },
  { id: "background", label: "Background", Icon: Image },
  { id: "style", label: "Style", Icon: SlidersHorizontal },
  { id: "share", label: "Share", Icon: Share2 },
]

interface TabBarProps {
  activeTab: TabId
  onChange: (tab: TabId) => void
}

const TAB_DOM_KEYS: Record<TabId, string> = {
  write: "write",
  background: "background",
  style: "style",
  share: "export",
}

export function TabBar({ activeTab, onChange }: TabBarProps) {
  const handleKeyDown = useCallback(
    (event: KeyboardEvent<HTMLDivElement>) => {
      const currentIndex = TABS.findIndex((tab) => tab.id === activeTab)
      if (currentIndex === -1) return

      let nextIndex = -1
      if (event.key === "ArrowRight") {
        nextIndex = (currentIndex + 1) % TABS.length
      } else if (event.key === "ArrowLeft") {
        nextIndex = (currentIndex - 1 + TABS.length) % TABS.length
      } else if (event.key === "Home") {
        nextIndex = 0
      } else if (event.key === "End") {
        nextIndex = TABS.length - 1
      }

      if (nextIndex !== -1) {
        event.preventDefault()
        const nextTab = TABS[nextIndex]
        onChange(nextTab.id)
        const nextButton = document.getElementById(`tab-${TAB_DOM_KEYS[nextTab.id]}`)
        nextButton?.focus()
      }
    },
    [activeTab, onChange]
  )

  return (
    <div
      role="tablist"
      aria-label="Quote editor steps"
      onKeyDown={handleKeyDown}
      className="grid grid-cols-4 border-b border-border bg-card"
    >
      {TABS.map(({ id, label, Icon }) => {
        const isActive = activeTab === id
        const domKey = TAB_DOM_KEYS[id]
        return (
          <button
            key={id}
            id={`tab-${domKey}`}
            type="button"
            role="tab"
            aria-selected={isActive}
            aria-controls={`tabpanel-${domKey}`}
            tabIndex={isActive ? 0 : -1}
            onClick={() => onChange(id)}
            className={
              isActive
                ? "relative flex min-h-[56px] flex-col items-center justify-center gap-1 px-1 text-xs font-semibold text-primary transition-colors duration-[190ms] ease-out focus-visible:z-10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring motion-reduce:transition-none"
                : "relative flex min-h-[56px] flex-col items-center justify-center gap-1 px-1 text-xs font-medium text-muted-foreground transition-colors duration-[190ms] ease-out hover:text-foreground focus-visible:z-10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring motion-reduce:transition-none"
            }
          >
            <Icon className="size-[18px] shrink-0" aria-hidden="true" />
            <span className="truncate">{label}</span>
            <span
              aria-hidden="true"
              className={
                isActive
                  ? "absolute inset-x-3 bottom-0 h-[2px] rounded-t-full bg-primary opacity-100 transition-opacity duration-[190ms] motion-reduce:transition-none"
                  : "absolute inset-x-3 bottom-0 h-[2px] rounded-t-full bg-primary opacity-0 transition-opacity duration-[190ms] motion-reduce:transition-none"
              }
            />
          </button>
        )
      })}
    </div>
  )
}
