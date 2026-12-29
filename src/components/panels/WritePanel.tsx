import { useEffect, useState } from 'react';
import {
  Check,
  RectangleVertical,
  RotateCcw,
  Square,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { DEFAULT_QUOTE_SAMPLE } from '@/data/fonts';
import type { AspectRatio } from '@/types/quote';

export interface WritePanelProps {
  text: string;
  aspectRatio: AspectRatio;
  onTextChange: (text: string) => void;
  onAspectRatioChange: (ratio: AspectRatio) => void;
  onClear: () => void;
}

const LONG_TEXT_THRESHOLD = 160;
const CONFIRM_CLEAR_THRESHOLD = 20;

export function WritePanel({
  text,
  aspectRatio,
  onTextChange,
  onAspectRatioChange,
  onClear,
}: WritePanelProps) {
  const [confirmingClear, setConfirmingClear] = useState(false);

  const hasText = text.trim().length > 0;
  const lineCount = hasText ? text.split('\n').length : 0;
  const showPortraitHint =
    text.length > LONG_TEXT_THRESHOLD && aspectRatio === '1:1';

  useEffect(() => {
    if (!confirmingClear) return;
    const timer = window.setTimeout(() => {
      setConfirmingClear(false);
    }, 4000);
    return () => window.clearTimeout(timer);
  }, [confirmingClear]);

  const handleTextChange = (nextText: string) => {
    if (confirmingClear) {
      setConfirmingClear(false);
    }
    onTextChange(nextText);
  };

  const handleClearClick = () => {
    if (!hasText) return;
    if (text.trim().length > CONFIRM_CLEAR_THRESHOLD && !confirmingClear) {
      setConfirmingClear(true);
      return;
    }
    setConfirmingClear(false);
    onClear();
  };

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col gap-2">
        <div className="flex min-h-[44px] items-center justify-between gap-2">
          <div className="flex items-baseline gap-2">
            <label
              htmlFor="quote-text-input"
              className="text-sm font-medium text-foreground"
            >
              Quote
            </label>
            {hasText ? (
              <span className="text-xs text-muted-foreground tabular-nums">
                {lineCount} {lineCount === 1 ? 'line' : 'lines'}
              </span>
            ) : null}
          </div>

          <Button
            type="button"
            variant={confirmingClear ? 'destructive' : 'ghost'}
            disabled={!hasText}
            onClick={handleClearClick}
            onBlur={() => setConfirmingClear(false)}
            aria-label={confirmingClear ? 'Confirm clear text' : 'Clear text'}
            className="min-h-[44px] shrink-0 gap-1.5 rounded-xl px-3 text-sm font-medium transition-calm"
          >
            <RotateCcw className="size-4 shrink-0" aria-hidden="true" />
            <span>{confirmingClear ? 'Confirm' : 'Clear'}</span>
          </Button>
        </div>

        <Textarea
          id="quote-text-input"
          value={text}
          onChange={(event) => handleTextChange(event.target.value)}
          placeholder={DEFAULT_QUOTE_SAMPLE}
          rows={5}
          spellCheck={false}
          style={{
            fontFamily:
              "'Noto Sans Devanagari', 'Plus Jakarta Sans', system-ui, sans-serif",
          }}
          className="devanagari-input min-h-[140px] resize-y rounded-xl border-input bg-card px-4 py-3.5 text-lg text-foreground placeholder:text-muted-foreground/75 transition-calm focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/30 md:text-lg"
        />

        {showPortraitHint ? (
          <button
            type="button"
            onClick={() => onAspectRatioChange('4:5')}
            className="self-start rounded-md px-1 py-0.5 text-left text-xs font-medium text-primary underline decoration-primary/40 underline-offset-4 transition-calm hover:decoration-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card"
          >
            Try Portrait 4:5 for longer text
          </button>
        ) : null}
      </div>

      <div className="flex flex-col gap-2">
        <span
          id="card-size-label"
          className="text-sm font-medium text-foreground"
        >
          Size
        </span>

        <div
          role="group"
          aria-labelledby="card-size-label"
          className="grid w-full grid-cols-2 gap-2.5"
        >
          <Button
            type="button"
            variant={aspectRatio === '1:1' ? 'default' : 'outline'}
            aria-pressed={aspectRatio === '1:1'}
            onClick={() => onAspectRatioChange('1:1')}
            className="min-h-[48px] justify-center gap-2 rounded-xl px-3 text-sm font-medium tabular-nums transition-calm"
          >
            <Square className="size-4 shrink-0" aria-hidden="true" />
            <span>Square 1:1</span>
            {aspectRatio === '1:1' ? (
              <Check className="size-3.5 shrink-0 opacity-90" aria-hidden="true" />
            ) : null}
          </Button>

          <Button
            type="button"
            variant={aspectRatio === '4:5' ? 'default' : 'outline'}
            aria-pressed={aspectRatio === '4:5'}
            onClick={() => onAspectRatioChange('4:5')}
            className="min-h-[48px] justify-center gap-2 rounded-xl px-3 text-sm font-medium tabular-nums transition-calm"
          >
            <RectangleVertical className="size-4 shrink-0" aria-hidden="true" />
            <span>Portrait 4:5</span>
            {aspectRatio === '4:5' ? (
              <Check className="size-3.5 shrink-0 opacity-90" aria-hidden="true" />
            ) : null}
          </Button>
        </div>
      </div>
    </div>
  );
}
