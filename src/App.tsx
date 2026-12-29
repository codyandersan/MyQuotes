import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react"
import { CheckCircle2, Info, AlertCircle } from "lucide-react"
import { Header } from "@/components/Header"
import { PreviewCard } from "@/components/PreviewCard"
import { SavedQuotesSheet } from "@/components/SavedQuotesSheet"
import { SettingsSheet } from "@/components/SettingsSheet"
import { TabBar } from "@/components/TabBar"
import { BackgroundPanel } from "@/components/panels/BackgroundPanel"
import { SharePanel } from "@/components/panels/SharePanel"
import { StylePanel } from "@/components/panels/StylePanel"
import { WritePanel } from "@/components/panels/WritePanel"
import { BACKGROUNDS, getBackgroundById } from "@/data/backgrounds"
import {
  canShareFiles,
  downloadBlob,
  exportCardBlob,
  renderThumbnailDataUrl,
  shareOrDownloadCard,
} from "@/lib/renderCard"
import {
  addSavedQuote,
  createDefaultState,
  createQuoteId,
  createSnippet,
  deleteSavedQuote,
  getUploadedImageUrl,
  loadDraft,
  loadSavedQuotes,
  loadSettings,
  saveDraft,
  saveSettings,
  saveUploadedImage,
} from "@/lib/storage"
import type {
  AppSettings,
  AspectRatio,
  BackgroundItem,
  QuoteCardState,
  SavedQuoteEntry,
  TabId,
} from "@/types/quote"

const UPLOAD_TILE_ID = "uploaded-photo"
const DESKTOP_QUERY = "(min-width: 1024px)"

type BusyAction = "share" | "download" | "save" | "copy" | null

interface FeedbackMessage {
  kind: "success" | "info" | "error"
  message: string
}

function subscribeDesktopQuery(callback: () => void): () => void {
  if (typeof window === "undefined") return () => {}
  const mql = window.matchMedia(DESKTOP_QUERY)
  mql.addEventListener("change", callback)
  return () => mql.removeEventListener("change", callback)
}

function getDesktopSnapshot(): boolean {
  if (typeof window === "undefined") return false
  return window.matchMedia(DESKTOP_QUERY).matches
}

function useIsDesktop(): boolean {
  return useSyncExternalStore(
    subscribeDesktopQuery,
    getDesktopSnapshot,
    () => false
  )
}

function createExportFilename(aspectRatio: AspectRatio): string {
  const stamp = new Date().toISOString().slice(0, 10)
  const suffix = aspectRatio === "4:5" ? "portrait" : "square"
  return `myquote-${stamp}-${suffix}.png`
}

function resolveInitialBackground(state: QuoteCardState): QuoteCardState {
  if (state.backgroundKind === "upload" && state.uploadedImageId) {
    return state
  }
  const matched = getBackgroundById(state.backgroundId)
  if (matched) return state
  const fallback = BACKGROUNDS[0]
  if (!fallback) return state
  return {
    ...state,
    backgroundId: fallback.id,
    backgroundKind: fallback.kind,
    textColorId: fallback.recommendedTextColor,
    dim: fallback.recommendedDim,
  }
}

export function App() {
  const isDesktop = useIsDesktop()

  const [settings, setSettings] = useState<AppSettings>(() => loadSettings())
  const [state, setState] = useState<QuoteCardState>(() => {
    const initialSettings = loadSettings()
    const draft = loadDraft()
    const base = draft ?? createDefaultState(initialSettings.defaultShowSignature)
    return resolveInitialBackground(base)
  })
  const [savedQuotes, setSavedQuotes] = useState<SavedQuoteEntry[]>(() =>
    loadSavedQuotes()
  )
  const [activeTab, setActiveTab] = useState<TabId>("write")
  const [uploadedAsset, setUploadedAsset] = useState<{
    id: string
    url: string | null
  } | null>(null)
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [savedOpen, setSavedOpen] = useState(false)
  const [busyAction, setBusyAction] = useState<BusyAction>(null)
  const [shareFeedback, setShareFeedback] = useState<FeedbackMessage | null>(
    null
  )
  const [notice, setNotice] = useState<FeedbackMessage | null>(null)

  const canNativeShare = useMemo(() => canShareFiles(), [])
  const noticeTimerRef = useRef<number | null>(null)

  const showNotice = useCallback((next: FeedbackMessage) => {
    setNotice(next)
    if (noticeTimerRef.current !== null) {
      window.clearTimeout(noticeTimerRef.current)
    }
    noticeTimerRef.current = window.setTimeout(() => {
      setNotice(null)
      noticeTimerRef.current = null
    }, 3600)
  }, [])

  useEffect(() => {
    return () => {
      if (noticeTimerRef.current !== null) {
        window.clearTimeout(noticeTimerRef.current)
      }
    }
  }, [])

  // Auto-save draft changes with a calm 250ms debounce.
  useEffect(() => {
    const timer = window.setTimeout(() => {
      saveDraft(state)
    }, 250)
    return () => window.clearTimeout(timer)
  }, [state])

  // Load persisted uploaded photo ObjectURL from IndexedDB when referenced.
  useEffect(() => {
    const uploadId = state.uploadedImageId
    if (!uploadId) return
    let cancelled = false
    getUploadedImageUrl(uploadId)
      .then((url) => {
        if (!cancelled) {
          setUploadedAsset({ id: uploadId, url })
        }
      })
      .catch((err) => {
        console.warn("Could not restore uploaded photo:", err)
        if (!cancelled) {
          setUploadedAsset({ id: uploadId, url: null })
        }
      })
    return () => {
      cancelled = true
    }
  }, [state.uploadedImageId])

  const uploadedImageUrl =
    state.uploadedImageId && uploadedAsset?.id === state.uploadedImageId
      ? uploadedAsset.url
      : null

  const activeBackground: BackgroundItem | null = useMemo(() => {
    if (state.backgroundKind === "upload") return null
    return getBackgroundById(state.backgroundId) ?? BACKGROUNDS[0] ?? null
  }, [state.backgroundId, state.backgroundKind])

  const hasText = state.text.trim().length > 0
  const hasSignature = settings.signature.trim().length > 0
  const effectiveSignature = hasSignature ? settings.signature.trim() : ""

  const updateState = useCallback((patch: Partial<QuoteCardState>) => {
    setShareFeedback(null)
    setState((prev) => ({
      ...prev,
      ...patch,
      updatedAt: Date.now(),
    }))
  }, [])

  const handleSelectBackground = useCallback((bg: BackgroundItem) => {
    setShareFeedback(null)
    if (bg.id === UPLOAD_TILE_ID) {
      setState((prev) => ({
        ...prev,
        backgroundId: UPLOAD_TILE_ID,
        backgroundKind: "upload",
        textColorId: "white",
        dim: 0.35,
        updatedAt: Date.now(),
      }))
      return
    }
    setState((prev) => ({
      ...prev,
      backgroundId: bg.id,
      backgroundKind: bg.kind,
      textColorId: bg.recommendedTextColor,
      dim: bg.recommendedDim,
      updatedAt: Date.now(),
    }))
  }, [])

  const handleUploadPhoto = useCallback(
    async (file: File) => {
      if (!file.type.startsWith("image/")) {
        showNotice({
          kind: "error",
          message: "Please choose an image file.",
        })
        return
      }
      try {
        const id = await saveUploadedImage(file)
        const url = await getUploadedImageUrl(id)
        if (!url) {
          throw new Error("Could not read uploaded photo back.")
        }
        setUploadedAsset({ id, url })
        setShareFeedback(null)
        setState((prev) => ({
          ...prev,
          backgroundId: UPLOAD_TILE_ID,
          backgroundKind: "upload",
          uploadedImageId: id,
          textColorId: "white",
          dim: 0.35,
          updatedAt: Date.now(),
        }))
        showNotice({
          kind: "success",
          message: "Photo added.",
        })
      } catch (err) {
        console.warn("Failed saving uploaded photo:", err)
        showNotice({
          kind: "error",
          message: "Could not load photo. Try a smaller image.",
        })
      }
    },
    [showNotice]
  )

  const persistSnapshot = useCallback(async (): Promise<boolean> => {
    if (!hasText) return false
    try {
      const thumbnailDataUrl = await renderThumbnailDataUrl(
        state,
        activeBackground,
        uploadedImageUrl,
        effectiveSignature
      )
      const entry: SavedQuoteEntry = {
        id: state.id,
        text: state.text,
        snippet: createSnippet(state.text),
        aspectRatio: state.aspectRatio,
        backgroundId: state.backgroundId,
        backgroundKind: state.backgroundKind,
        uploadedImageId: state.uploadedImageId,
        alignH: state.alignH,
        alignV: state.alignV,
        fontId: state.fontId,
        fontScale: state.fontScale,
        textColorId: state.textColorId,
        dim: state.dim,
        showSignature: state.showSignature,
        thumbnailDataUrl,
        savedAt: Date.now(),
      }
      const next = addSavedQuote(entry)
      setSavedQuotes(next)
      return true
    } catch (err) {
      console.warn("Failed saving quote snapshot:", err)
      return false
    }
  }, [activeBackground, effectiveSignature, hasText, state, uploadedImageUrl])

  const handleShare = useCallback(async () => {
    if (!hasText || busyAction !== null) return
    setBusyAction("share")
    setShareFeedback(null)
    try {
      const blob = await exportCardBlob(
        state,
        activeBackground,
        uploadedImageUrl,
        effectiveSignature
      )
      void persistSnapshot()
      const outcome = await shareOrDownloadCard(
        blob,
        createExportFilename(state.aspectRatio),
        state.text
      )
      if (outcome === "shared") {
        setShareFeedback({ kind: "success", message: "Shared!" })
      } else if (outcome === "downloaded") {
        setShareFeedback({
          kind: "info",
          message: "Saved! Open Facebook and pick this image from your Gallery.",
        })
      }
    } catch (err) {
      console.warn("Share action failed:", err)
      setShareFeedback({
        kind: "error",
        message: "Could not share card. Try Download instead.",
      })
    } finally {
      setBusyAction(null)
    }
  }, [
    activeBackground,
    busyAction,
    effectiveSignature,
    hasText,
    persistSnapshot,
    state,
    uploadedImageUrl,
  ])

  const handleDownload = useCallback(async () => {
    if (!hasText || busyAction !== null) return
    setBusyAction("download")
    setShareFeedback(null)
    try {
      const blob = await exportCardBlob(
        state,
        activeBackground,
        uploadedImageUrl,
        effectiveSignature
      )
      void persistSnapshot()
      downloadBlob(blob, createExportFilename(state.aspectRatio))
      setShareFeedback({
        kind: "success",
        message: "Saved! Open Facebook and pick this image from your Gallery.",
      })
    } catch (err) {
      console.warn("Download action failed:", err)
      setShareFeedback({
        kind: "error",
        message: "Could not download image. Please try again.",
      })
    } finally {
      setBusyAction(null)
    }
  }, [
    activeBackground,
    busyAction,
    effectiveSignature,
    hasText,
    persistSnapshot,
    state,
    uploadedImageUrl,
  ])

  const handleCopyText = useCallback(async () => {
    if (!hasText || busyAction !== null) return
    setBusyAction("copy")
    setShareFeedback(null)
    try {
      if (
        typeof navigator === "undefined" ||
        !navigator.clipboard ||
        typeof navigator.clipboard.writeText !== "function"
      ) {
        throw new Error("Clipboard API unavailable.")
      }
      await navigator.clipboard.writeText(state.text.trim())
      setShareFeedback({ kind: "success", message: "Text copied." })
    } catch (err) {
      console.warn("Copy text failed:", err)
      setShareFeedback({
        kind: "error",
        message: "Could not copy text. Select it in Write to copy.",
      })
    } finally {
      setBusyAction(null)
    }
  }, [busyAction, hasText, state.text])

  const handleSaveQuote = useCallback(async () => {
    if (!hasText || busyAction !== null) return
    setBusyAction("save")
    setShareFeedback(null)
    try {
      const saved = await persistSnapshot()
      if (saved) {
        setShareFeedback({ kind: "success", message: "Saved to your quotes." })
      } else {
        setShareFeedback({
          kind: "error",
          message: "Could not save draft. Storage may be full.",
        })
      }
    } finally {
      setBusyAction(null)
    }
  }, [busyAction, hasText, persistSnapshot])

  const handleNewQuote = useCallback(() => {
    const fresh = resolveInitialBackground(
      createDefaultState(settings.defaultShowSignature)
    )
    setState(fresh)
    setShareFeedback(null)
    setActiveTab("write")
  }, [settings.defaultShowSignature])

  const handleClearText = useCallback(() => {
    updateState({ text: "", id: createQuoteId() })
  }, [updateState])

  const handleSelectSavedQuote = useCallback(
    (entry: SavedQuoteEntry) => {
      setShareFeedback(null)
      setState(
        resolveInitialBackground({
          id: entry.id,
          text: entry.text,
          aspectRatio: entry.aspectRatio,
          backgroundId: entry.backgroundId,
          backgroundKind: entry.backgroundKind,
          uploadedImageId: entry.uploadedImageId,
          alignH: entry.alignH,
          alignV: entry.alignV,
          fontId: entry.fontId,
          fontScale: entry.fontScale,
          textColorId: entry.textColorId,
          dim: entry.dim,
          showSignature: entry.showSignature,
          updatedAt: Date.now(),
        })
      )
      setActiveTab("write")
      showNotice({ kind: "info", message: "Quote opened." })
    },
    [showNotice]
  )

  const handleDeleteSavedQuote = useCallback(
    (id: string) => {
      const next = deleteSavedQuote(id)
      setSavedQuotes(next)
      showNotice({ kind: "info", message: "Quote deleted." })
    },
    [showNotice]
  )

  const handleSaveSettings = useCallback(
    (nextSettings: AppSettings) => {
      saveSettings(nextSettings)
      setSettings(nextSettings)
      setState((prev) => ({
        ...prev,
        showSignature: nextSettings.defaultShowSignature,
        updatedAt: Date.now(),
      }))
      showNotice({ kind: "success", message: "Settings saved." })
    },
    [showNotice]
  )

  const selectedBackgroundId =
    state.backgroundKind === "upload" ? UPLOAD_TILE_ID : state.backgroundId

  return (
    <div className="flex min-h-dvh flex-col bg-background text-foreground">
      <Header
        savedCount={savedQuotes.length}
        onOpenSaved={() => setSavedOpen(true)}
        onOpenSettings={() => setSettingsOpen(true)}
      />

      <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-4 px-4 pt-4 safe-bottom sm:px-6 lg:grid lg:grid-cols-[minmax(0,460px)_minmax(0,480px)] lg:items-start lg:justify-between lg:gap-8 lg:py-8">
        <div className="w-full lg:sticky lg:top-20 lg:max-w-[460px]">
          <PreviewCard
            state={state}
            background={activeBackground}
            uploadedImageUrl={uploadedImageUrl}
            signature={effectiveSignature}
          />
        </div>

        <section
          aria-label="Quote controls"
          className="flex w-full flex-col overflow-hidden rounded-xl border border-border bg-card lg:max-w-[480px]"
        >
          <TabBar activeTab={activeTab} onChange={setActiveTab} />

          <div
            id={`tabpanel-${activeTab === "share" ? "export" : activeTab}`}
            role="tabpanel"
            aria-labelledby={`tab-${activeTab === "share" ? "export" : activeTab}`}
            className="p-4 sm:p-5"
          >
            {activeTab === "write" && (
              <WritePanel
                text={state.text}
                aspectRatio={state.aspectRatio}
                onTextChange={(text) => updateState({ text })}
                onAspectRatioChange={(aspectRatio) =>
                  updateState({ aspectRatio })
                }
                onClear={handleClearText}
              />
            )}

            {activeTab === "background" && (
              <BackgroundPanel
                selectedId={selectedBackgroundId}
                uploadedImageUrl={uploadedImageUrl}
                onSelectBackground={handleSelectBackground}
                onUploadPhoto={(file) => {
                  void handleUploadPhoto(file)
                }}
              />
            )}

            {activeTab === "style" && (
              <StylePanel
                state={state}
                hasSignature={hasSignature}
                onChange={updateState}
                onOpenSettings={() => setSettingsOpen(true)}
              />
            )}

            {activeTab === "share" && (
              <SharePanel
                hasText={hasText}
                aspectRatio={state.aspectRatio}
                busyAction={busyAction}
                feedback={shareFeedback}
                canNativeShare={canNativeShare}
                onShare={() => {
                  void handleShare()
                }}
                onDownload={() => {
                  void handleDownload()
                }}
                onCopyText={() => {
                  void handleCopyText()
                }}
                onSaveQuote={() => {
                  void handleSaveQuote()
                }}
                onNewQuote={handleNewQuote}
              />
            )}
          </div>
        </section>
      </main>

      {notice && (
        <div
          role="status"
          aria-live="polite"
          className="pointer-events-none fixed top-[calc(4rem+env(safe-area-inset-top))] left-1/2 z-40 w-max max-w-[calc(100%-2rem)] -translate-x-1/2"
        >
          <div
            className={
              notice.kind === "error"
                ? "flex items-center gap-2 rounded-lg border border-destructive/25 bg-destructive-subtle px-4 py-2.5 text-sm font-medium text-destructive shadow-sm"
                : notice.kind === "success"
                  ? "flex items-center gap-2 rounded-lg border border-success/25 bg-success-subtle px-4 py-2.5 text-sm font-medium text-success shadow-sm"
                  : "flex items-center gap-2 rounded-lg border border-border bg-card px-4 py-2.5 text-sm font-medium text-foreground shadow-sm"
            }
          >
            {notice.kind === "error" ? (
              <AlertCircle className="size-4 shrink-0" aria-hidden="true" />
            ) : notice.kind === "success" ? (
              <CheckCircle2 className="size-4 shrink-0" aria-hidden="true" />
            ) : (
              <Info className="size-4 shrink-0 text-primary" aria-hidden="true" />
            )}
            <span>{notice.message}</span>
          </div>
        </div>
      )}

      <SettingsSheet
        open={settingsOpen}
        onOpenChange={setSettingsOpen}
        settings={settings}
        isDesktop={isDesktop}
        onSave={handleSaveSettings}
      />

      <SavedQuotesSheet
        open={savedOpen}
        onOpenChange={setSavedOpen}
        quotes={savedQuotes}
        activeQuoteId={state.id}
        isDesktop={isDesktop}
        onSelect={handleSelectSavedQuote}
        onDelete={handleDeleteSavedQuote}
        onStartWriting={() => setActiveTab("write")}
      />
    </div>
  )
}

export default App
