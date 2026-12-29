import { useEffect, useState } from 'react';
import {
  AlertCircle,
  BookmarkPlus,
  CheckCircle2,
  Copy,
  Download,
  FilePlus2,
  Info,
  Loader2,
  Share2,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import type { AspectRatio } from '@/types/quote';

export interface SharePanelProps {
  hasText: boolean;
  aspectRatio: AspectRatio;
  busyAction: 'share' | 'download' | 'save' | 'copy' | null;
  feedback: { kind: 'success' | 'info' | 'error'; message: string } | null;
  canNativeShare: boolean;
  onShare: () => void;
  onDownload: () => void;
  onCopyText: () => void;
  onSaveQuote: () => void;
  onNewQuote: () => void;
}

export function SharePanel({
  hasText,
  aspectRatio,
  busyAction,
  feedback,
  canNativeShare,
  onShare,
  onDownload,
  onCopyText,
  onSaveQuote,
  onNewQuote,
}: SharePanelProps) {
  const [confirmingNew, setConfirmingNew] = useState(false);

  const isBusy = busyAction !== null;
  const actionsDisabled = !hasText || isBusy;
  const isConfirmingNew = hasText && confirmingNew;
  const dimensions = aspectRatio === '4:5' ? '1080 × 1350' : '1080 × 1080';

  useEffect(() => {
    if (!isConfirmingNew) return;
    const timer = window.setTimeout(() => {
      setConfirmingNew(false);
    }, 4000);
    return () => window.clearTimeout(timer);
  }, [isConfirmingNew]);

  const handleNewQuoteClick = () => {
    if (hasText && !isConfirmingNew) {
      setConfirmingNew(true);
      return;
    }
    setConfirmingNew(false);
    onNewQuote();
  };

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col gap-2.5">
        {canNativeShare ? (
          <>
            <Button
              type="button"
              variant="default"
              disabled={actionsDisabled}
              onClick={onShare}
              className="min-h-[54px] w-full gap-2.5 rounded-xl text-base font-semibold transition-colors duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"
            >
              {busyAction === 'share' ? (
                <Loader2
                  className="size-5 shrink-0 animate-spin"
                  aria-hidden="true"
                />
              ) : (
                <Share2 className="size-5 shrink-0" aria-hidden="true" />
              )}
              <span>Share</span>
            </Button>

            <Button
              type="button"
              variant="outline"
              disabled={actionsDisabled}
              onClick={onDownload}
              className="min-h-[54px] w-full gap-2.5 rounded-xl text-base font-medium transition-colors duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"
            >
              {busyAction === 'download' ? (
                <Loader2
                  className="size-5 shrink-0 animate-spin"
                  aria-hidden="true"
                />
              ) : (
                <Download className="size-5 shrink-0" aria-hidden="true" />
              )}
              <span>Download</span>
            </Button>
          </>
        ) : (
          <Button
            type="button"
            variant="default"
            disabled={actionsDisabled}
            onClick={onDownload}
            className="min-h-[54px] w-full gap-2.5 rounded-xl text-base font-semibold transition-colors duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"
          >
            {busyAction === 'download' ? (
              <Loader2
                className="size-5 shrink-0 animate-spin"
                aria-hidden="true"
              />
            ) : (
              <Download className="size-5 shrink-0" aria-hidden="true" />
            )}
            <span>Download</span>
          </Button>
        )}

        {!hasText ? (
          <p className="text-center text-sm text-muted-foreground">
            Write a quote to share or download.
          </p>
        ) : null}
      </div>

      <div className="grid grid-cols-2 gap-2.5">
        <Button
          type="button"
          variant="outline"
          disabled={actionsDisabled}
          onClick={onCopyText}
          className="min-h-[48px] gap-2 rounded-xl text-sm font-medium transition-colors duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"
        >
          {busyAction === 'copy' ? (
            <Loader2
              className="size-4 shrink-0 animate-spin"
              aria-hidden="true"
            />
          ) : (
            <Copy className="size-4 shrink-0" aria-hidden="true" />
          )}
          <span>Copy text</span>
        </Button>

        <Button
          type="button"
          variant="outline"
          disabled={actionsDisabled}
          onClick={onSaveQuote}
          className="min-h-[48px] gap-2 rounded-xl text-sm font-medium transition-colors duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"
        >
          {busyAction === 'save' ? (
            <Loader2
              className="size-4 shrink-0 animate-spin"
              aria-hidden="true"
            />
          ) : (
            <BookmarkPlus className="size-4 shrink-0" aria-hidden="true" />
          )}
          <span>Save draft</span>
        </Button>
      </div>

      {feedback ? (
        <div
          role="status"
          aria-live="polite"
          className={
            feedback.kind === 'error'
              ? 'flex items-start gap-2.5 rounded-xl border border-destructive/25 bg-destructive-subtle px-3.5 py-3 text-sm text-destructive'
              : feedback.kind === 'success'
                ? 'flex items-start gap-2.5 rounded-xl border border-success/20 bg-success-subtle px-3.5 py-3 text-sm text-success'
                : 'flex items-start gap-2.5 rounded-xl border border-border bg-secondary px-3.5 py-3 text-sm text-foreground'
          }
        >
          {feedback.kind === 'error' ? (
            <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          ) : feedback.kind === 'success' ? (
            <CheckCircle2 className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          ) : (
            <Info className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          )}
          <span className="leading-snug">{feedback.message}</span>
        </div>
      ) : null}

      <p className="text-center text-xs text-muted-foreground tabular-nums">
        PNG · {dimensions}
      </p>

      <Separator />

      <Button
        type="button"
        variant="ghost"
        disabled={isBusy}
        onClick={handleNewQuoteClick}
        onBlur={() => setConfirmingNew(false)}
        aria-label={isConfirmingNew ? 'Confirm start fresh' : 'New quote'}
        className={
          isConfirmingNew
            ? 'min-h-[48px] w-full gap-2 rounded-xl border border-destructive/25 bg-destructive-subtle text-sm font-medium text-destructive hover:bg-destructive-subtle hover:text-destructive transition-colors duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none'
            : 'min-h-[48px] w-full gap-2 rounded-xl text-sm font-medium text-muted-foreground hover:text-foreground transition-colors duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none'
        }
      >
        <FilePlus2 className="size-4 shrink-0" aria-hidden="true" />
        <span>{isConfirmingNew ? 'Start fresh?' : 'New quote'}</span>
      </Button>
    </div>
  );
}
