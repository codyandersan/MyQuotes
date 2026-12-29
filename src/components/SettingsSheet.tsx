import { useState, type FormEvent } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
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

interface SettingsSheetProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  settings: AppSettings
  isDesktop: boolean
  onSave: (settings: AppSettings) => void
}

interface SettingsFormProps {
  initialSettings: AppSettings
  onSave: (settings: AppSettings) => void
  onClose: () => void
}

function SettingsForm({
  initialSettings,
  onSave,
  onClose,
}: SettingsFormProps) {
  const [signature, setSignature] = useState(initialSettings.signature)
  const [showOnCard, setShowOnCard] = useState(
    initialSettings.defaultShowSignature
  )

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    onSave({
      signature: signature.trim(),
      defaultShowSignature: showOnCard,
    })
    onClose()
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-1 flex-col">
      <SheetHeader className="border-b border-border px-5 py-4 pr-12">
        <SheetTitle className="text-base font-semibold text-foreground">
          Settings
        </SheetTitle>
        <SheetDescription className="text-sm text-muted-foreground">
          Optional name shown beneath each quote.
        </SheetDescription>
      </SheetHeader>

      <div className="flex flex-col gap-6 px-5 py-5">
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
  isDesktop,
  onSave,
}: SettingsSheetProps) {
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side={isDesktop ? "right" : "bottom"}
        className={
          isDesktop
            ? "flex flex-col gap-0 border-l border-border bg-card p-0 sm:max-w-sm"
            : "flex flex-col gap-0 rounded-t-xl border-t border-border bg-card p-0 safe-bottom"
        }
      >
        {open && (
          <SettingsForm
            key={`${settings.signature}-${settings.defaultShowSignature ? "1" : "0"}`}
            initialSettings={settings}
            onSave={onSave}
            onClose={() => onOpenChange(false)}
          />
        )}
      </SheetContent>
    </Sheet>
  )
}
