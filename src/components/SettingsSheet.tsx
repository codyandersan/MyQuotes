import { useRef, useState, type ChangeEvent, type FormEvent } from "react"
import { Download, Upload } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Separator } from "@/components/ui/separator"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet"
import { Switch } from "@/components/ui/switch"
import type { AppSettings } from "@/types/quote"

interface BackupStatus {
  kind: "success" | "error"
  message: string
}

interface ExportBackupResult {
  quoteCount: number
  imageCount: number
}

interface ImportBackupResult {
  importedQuotes: number
  importedImages: number
  settingsUpdated: boolean
}

interface SettingsSheetProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  settings: AppSettings
  savedCount: number
  isDesktop: boolean
  onSave: (settings: AppSettings) => void
  onExportBackup: () => Promise<ExportBackupResult>
  onImportBackup: (file: File) => Promise<ImportBackupResult>
}

interface SettingsFormProps {
  initialSettings: AppSettings
  savedCount: number
  onSave: (settings: AppSettings) => void
  onExportBackup: () => Promise<ExportBackupResult>
  onImportBackup: (file: File) => Promise<ImportBackupResult>
  onClose: () => void
}

function formatQuoteCount(count: number): string {
  return `${count} ${count === 1 ? "quote" : "quotes"}`
}

function SettingsForm({
  initialSettings,
  savedCount,
  onSave,
  onExportBackup,
  onImportBackup,
  onClose,
}: SettingsFormProps) {
  const [signature, setSignature] = useState(initialSettings.signature)
  const [showOnCard, setShowOnCard] = useState(
    initialSettings.defaultShowSignature
  )
  const [backupBusy, setBackupBusy] = useState<"export" | "import" | null>(null)
  const [backupStatus, setBackupStatus] = useState<BackupStatus | null>(null)
  const fileInputRef = useRef<HTMLInputElement | null>(null)

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    onSave({
      signature: signature.trim(),
      defaultShowSignature: showOnCard,
    })
    onClose()
  }

  const handleExportClick = async () => {
    if (backupBusy !== null) return
    setBackupBusy("export")
    setBackupStatus(null)
    try {
      const result = await onExportBackup()
      setBackupStatus({
        kind: "success",
        message: `Exported ${formatQuoteCount(result.quoteCount)}.`,
      })
    } catch (err) {
      console.warn("Failed exporting backup:", err)
      setBackupStatus({
        kind: "error",
        message: "Could not export backup. Please try again.",
      })
    } finally {
      setBackupBusy(null)
    }
  }

  const handleImportClick = () => {
    if (backupBusy !== null) return
    fileInputRef.current?.click()
  }

  const handleFileChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    event.target.value = ""
    if (!file || backupBusy !== null) return
    setBackupBusy("import")
    setBackupStatus(null)
    try {
      const result = await onImportBackup(file)
      setBackupStatus({
        kind: "success",
        message: `Imported ${formatQuoteCount(result.importedQuotes)}.`,
      })
    } catch (err) {
      console.warn("Failed importing backup:", err)
      setBackupStatus({
        kind: "error",
        message: "Could not read backup file. Choose a valid MyQuote JSON file.",
      })
    } finally {
      setBackupBusy(null)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-1 flex-col overflow-hidden">
      <SheetHeader className="border-b border-border px-5 py-4 pr-14">
        <SheetTitle className="text-base font-semibold text-foreground">
          Settings
        </SheetTitle>
        <SheetDescription className="text-sm text-muted-foreground">
          Optional name shown beneath each quote.
        </SheetDescription>
      </SheetHeader>

      <div className="flex flex-1 flex-col gap-6 overflow-y-auto px-5 py-5">
        <div className="flex flex-col gap-2">
          <label
            htmlFor="settings-signature"
            className="text-sm font-medium text-foreground"
          >
            Signature
          </label>
          <Input
            id="settings-signature"
            type="text"
            value={signature}
            onChange={(event) => setSignature(event.target.value)}
            placeholder="Your name"
            maxLength={48}
            autoComplete="name"
            className="min-h-[48px] border-input bg-background px-3.5 text-base text-foreground placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-ring/40"
          />
        </div>

        <div className="flex min-h-[48px] items-center justify-between gap-4 border-t border-border pt-5">
          <label
            htmlFor="settings-show-signature"
            className="cursor-pointer text-sm font-medium text-foreground select-none"
          >
            Show on card
          </label>
          <Switch
            id="settings-show-signature"
            checked={showOnCard}
            onCheckedChange={setShowOnCard}
            className="focus-visible:ring-ring/40"
          />
        </div>

        <Separator />

        <div className="flex flex-col gap-3">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-sm font-medium text-foreground">Backup</h3>
            {savedCount > 0 && (
              <span className="text-xs text-muted-foreground tabular-nums">
                {formatQuoteCount(savedCount)}
              </span>
            )}
          </div>
          <p className="text-xs text-muted-foreground">
            Save a copy of your quotes to keep them safe.
          </p>

          <input
            ref={fileInputRef}
            type="file"
            accept="application/json,.json"
            onChange={(event) => {
              void handleFileChange(event)
            }}
            className="sr-only"
            tabIndex={-1}
            aria-hidden="true"
          />

          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            <Button
              type="button"
              variant="outline"
              disabled={backupBusy !== null}
              onClick={() => {
                void handleExportClick()
              }}
              className="min-h-[48px] gap-2 rounded-lg border-border bg-background text-sm font-medium text-foreground transition-colors duration-[190ms] hover:bg-secondary focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 motion-reduce:transition-none"
            >
              <Download className="size-4 shrink-0" aria-hidden="true" />
              <span>{backupBusy === "export" ? "Exporting..." : "Export backup"}</span>
            </Button>

            <Button
              type="button"
              variant="outline"
              disabled={backupBusy !== null}
              onClick={handleImportClick}
              className="min-h-[48px] gap-2 rounded-lg border-border bg-background text-sm font-medium text-foreground transition-colors duration-[190ms] hover:bg-secondary focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 motion-reduce:transition-none"
            >
              <Upload className="size-4 shrink-0" aria-hidden="true" />
              <span>{backupBusy === "import" ? "Importing..." : "Import backup"}</span>
            </Button>
          </div>

          {backupStatus && (
            <p
              role="status"
              aria-live="polite"
              className={
                backupStatus.kind === "error"
                  ? "text-xs font-medium text-destructive"
                  : "text-xs font-medium text-success"
              }
            >
              {backupStatus.message}
            </p>
          )}
        </div>

        <p className="text-xs text-muted-foreground">
          Saved only on this device.
        </p>
      </div>

      <SheetFooter className="mt-auto border-t border-border px-5 py-4">
        <Button
          type="submit"
          className="min-h-[48px] w-full rounded-lg bg-primary text-sm font-semibold text-primary-foreground transition-colors duration-[190ms] hover:bg-primary-hover focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 motion-reduce:transition-none"
        >
          Save
        </Button>
      </SheetFooter>
    </form>
  )
}

export function SettingsSheet({
  open,
  onOpenChange,
  settings,
  savedCount,
  isDesktop,
  onSave,
  onExportBackup,
  onImportBackup,
}: SettingsSheetProps) {
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side={isDesktop ? "right" : "bottom"}
        className={
          isDesktop
            ? "flex flex-col gap-0 border-l border-border bg-card p-0 sm:max-w-sm"
            : "flex max-h-[90dvh] flex-col gap-0 rounded-t-xl border-t border-border bg-card p-0 safe-bottom"
        }
      >
        {open && (
          <SettingsForm
            key={`${settings.signature}-${settings.defaultShowSignature ? "1" : "0"}`}
            initialSettings={settings}
            savedCount={savedCount}
            onSave={onSave}
            onExportBackup={onExportBackup}
            onImportBackup={onImportBackup}
            onClose={() => onOpenChange(false)}
          />
        )}
      </SheetContent>
    </Sheet>
  )
}
