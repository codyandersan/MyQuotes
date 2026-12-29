import { useEffect, useState } from "react"
import { PenLine, Trash2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet"
import type { SavedQuoteEntry } from "@/types/quote"

interface SavedQuotesSheetProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  quotes: SavedQuoteEntry[]
  activeQuoteId: string
  isDesktop: boolean
  onSelect: (entry: SavedQuoteEntry) => void
  onDelete: (id: string) => void
  onStartWriting: () => void
}

export function SavedQuotesSheet({
  open,
  onOpenChange,
  quotes,
  activeQuoteId,
  isDesktop,
  onSelect,
  onDelete,
  onStartWriting,
}: SavedQuotesSheetProps) {
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null)

  const handleOpenChange = (nextOpen: boolean) => {
    if (!nextOpen) {
      setConfirmDeleteId(null)
    }
    onOpenChange(nextOpen)
  }

  useEffect(() => {
    if (!confirmDeleteId) return
    const timer = window.setTimeout(() => {
      setConfirmDeleteId(null)
    }, 4000)
    return () => window.clearTimeout(timer)
  }, [confirmDeleteId])

  const handleDeleteClick = (id: string) => {
    if (confirmDeleteId === id) {
      onDelete(id)
      setConfirmDeleteId(null)
    } else {
      setConfirmDeleteId(id)
    }
  }

  return (
    <Sheet open={open} onOpenChange={handleOpenChange}>
      <SheetContent
        side={isDesktop ? "right" : "bottom"}
        className={
          isDesktop
            ? "flex flex-col gap-0 border-l border-border bg-card p-0 sm:max-w-md"
            : "flex max-h-[85dvh] flex-col gap-0 rounded-t-xl border-t border-border bg-card p-0 pb-[env(safe-area-inset-bottom)]"
        }
      >
        <SheetHeader className="border-b border-border px-5 py-4 pr-12">
          <div className="flex items-center gap-2">
            <SheetTitle className="text-base font-semibold text-foreground">
              Saved quotes
            </SheetTitle>
            {quotes.length > 0 && (
              <span className="inline-flex min-w-5 items-center justify-center rounded-full bg-secondary px-1.5 py-0.5 text-xs font-medium leading-none text-muted-foreground tabular-nums">
                {quotes.length}
              </span>
            )}
          </div>
          <SheetDescription className="text-sm text-muted-foreground">
            Tap any card to open and edit it.
          </SheetDescription>
        </SheetHeader>

        <div className="flex-1 overflow-y-auto px-5 py-5">
          {quotes.length === 0 ? (
            <div className="flex flex-col items-center justify-center gap-4 py-12 text-center">
              <p className="text-sm text-muted-foreground">
                No saved quotes yet.
              </p>
              <Button
                type="button"
                onClick={() => {
                  onOpenChange(false)
                  onStartWriting()
                }}
                className="min-h-[48px] gap-2 rounded-lg bg-primary px-5 text-sm font-semibold text-primary-foreground transition-colors duration-[190ms] hover:bg-primary/90 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 motion-reduce:transition-none"
              >
                <PenLine className="size-4" aria-hidden="true" />
                <span>Write a quote</span>
              </Button>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3">
              {quotes.map((entry) => {
                const isActive = entry.id === activeQuoteId
                const isConfirming = confirmDeleteId === entry.id
                const aspectClass =
                  entry.aspectRatio === "4:5" ? "aspect-[4/5]" : "aspect-square"

                return (
                  <div
                    key={entry.id}
                    className={
                      isActive
                        ? "group flex flex-col overflow-hidden rounded-lg border-2 border-primary bg-background"
                        : "group flex flex-col overflow-hidden rounded-lg border border-border bg-background"
                    }
                  >
                    <button
                      type="button"
                      onClick={() => {
                        onSelect(entry)
                        onOpenChange(false)
                      }}
                      aria-label={`Open quote: ${entry.snippet || "Saved quote"}`}
                      className="flex flex-col text-left transition-opacity duration-[190ms] hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring motion-reduce:transition-none"
                    >
                      <div className={`w-full overflow-hidden bg-secondary ${aspectClass}`}>
                        {entry.thumbnailDataUrl ? (
                          <img
                            src={entry.thumbnailDataUrl}
                            alt={entry.snippet || "Saved quote card"}
                            className="size-full object-cover"
                            loading="lazy"
                          />
                        ) : (
                          <div className="flex size-full items-center justify-center p-3 text-center text-xs text-muted-foreground">
                            {entry.snippet || "Quote"}
                          </div>
                        )}
                      </div>
                      <p className="line-clamp-2 px-2.5 pt-2 text-xs leading-snug text-foreground">
                        {entry.snippet || "Untitled quote"}
                      </p>
                    </button>

                    <div className="mt-auto flex items-center justify-between gap-2 px-2 py-1">
                      <span className="text-xs font-medium text-muted-foreground tabular-nums">
                        {entry.aspectRatio}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleDeleteClick(entry.id)}
                        aria-label={
                          isConfirming
                            ? "Confirm delete quote"
                            : "Delete saved quote"
                        }
                        className={
                          isConfirming
                            ? "inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-1 rounded-md bg-destructive px-2.5 text-xs font-medium text-destructive-foreground transition-colors duration-[190ms] hover:bg-destructive/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none"
                            : "inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-md text-muted-foreground transition-colors duration-[190ms] hover:bg-secondary hover:text-destructive focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none"
                        }
                      >
                        <Trash2 className="size-4 shrink-0" aria-hidden="true" />
                        {isConfirming && <span>Delete?</span>}
                      </button>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </SheetContent>
    </Sheet>
  )
}
