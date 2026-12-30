import { useEffect, useRef, useState } from "react"
import { AlertCircle } from "lucide-react"
import { renderCardToCanvas } from "@/lib/renderCard"
import type { BackgroundItem, QuoteCardState } from "@/types/quote"

interface PreviewCardProps {
  state: QuoteCardState
  background: BackgroundItem | null
  uploadedImageUrl: string | null
  signature: string
  isCompacted?: boolean
}

export function PreviewCard({
  state,
  background,
  uploadedImageUrl,
  signature,
  isCompacted = false,
}: PreviewCardProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const renderSeqRef = useRef(0)
  const [fontsTick, setFontsTick] = useState(0)
  const [renderError, setRenderError] = useState<string | null>(null)

  useEffect(() => {
    if (typeof document === "undefined" || !("fonts" in document)) return
    let active = true
    document.fonts.ready
      .then(() => {
        if (active) {
          setFontsTick((tick) => tick + 1)
        }
      })
      .catch((err) => {
        console.warn("Font readiness listener warning:", err)
      })
    return () => {
      active = false
    }
  }, [])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const currentSeq = renderSeqRef.current + 1
    renderSeqRef.current = currentSeq

    const rafId = window.requestAnimationFrame(() => {
      const rect = canvas.getBoundingClientRect()
      const displayWidth = rect.width > 0 ? rect.width : 420
      const targetWidth = Math.min(640, Math.max(320, Math.round(displayWidth)))
      const dpr = Math.min(2, window.devicePixelRatio || 1)

      renderCardToCanvas(canvas, state, background, {
        uploadedImageUrl,
        signature,
        targetWidth,
        devicePixelRatio: dpr,
      })
        .then(() => {
          if (renderSeqRef.current === currentSeq) {
            setRenderError(null)
          }
        })
        .catch((err) => {
          console.warn("Preview card render failed:", err)
          if (renderSeqRef.current === currentSeq) {
            setRenderError("Could not update preview. Try another background.")
          }
        })
    })

    return () => {
      window.cancelAnimationFrame(rafId)
    }
  }, [state, background, uploadedImageUrl, signature, fontsTick])

  const aspectClass =
    state.aspectRatio === "4:5"
      ? "aspect-[4/5] w-auto max-w-full max-h-[264px] sm:max-h-[320px] md:max-h-[376px] lg:max-h-none lg:w-full"
      : "aspect-square w-auto max-w-full max-h-[260px] sm:max-h-[316px] md:max-h-[372px] lg:max-h-none lg:w-full"

  const stageClass = isCompacted
    ? "paper-stage flex h-[168px] w-full flex-col items-center justify-center overflow-hidden rounded-xl lg:h-auto lg:p-6"
    : "paper-stage flex h-[288px] w-full flex-col items-center justify-center overflow-hidden rounded-xl p-3 sm:h-[348px] sm:p-4 md:h-[408px] lg:h-auto lg:p-6"

  const scaleClass = isCompacted
    ? "origin-center scale-[0.58] sm:scale-[0.48] md:scale-[0.41] lg:scale-100 transition-transform duration-200 ease-out will-change-transform motion-reduce:transition-none"
    : "origin-center scale-100 transition-transform duration-200 ease-out will-change-transform motion-reduce:transition-none"

  return (
    <section
      aria-label="Live quote card preview"
      className={stageClass}
    >
      <div
        className={`quote-canvas-frame relative overflow-hidden rounded-md bg-stage ${aspectClass} ${scaleClass}`}
      >
        <canvas
          ref={canvasRef}
          role="img"
          aria-label={
            state.text.trim().length > 0
              ? `Quote card preview: ${state.text.trim()}`
              : "Quote card preview showing sample Hindi text"
          }
          className="block size-full"
        />
      </div>

      {renderError && (
        <p
          role="alert"
          className="mt-3 flex items-center gap-1.5 text-xs font-medium text-destructive"
        >
          <AlertCircle className="size-3.5 shrink-0" aria-hidden="true" />
          <span>{renderError}</span>
        </p>
      )}
    </section>
  )
}
