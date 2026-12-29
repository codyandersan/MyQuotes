import {
  AlignCenter,
  AlignCenterHorizontal,
  AlignEndHorizontal,
  AlignLeft,
  AlignRight,
  AlignStartHorizontal,
  Check,
  Pencil,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { Slider } from '@/components/ui/slider';
import { Switch } from '@/components/ui/switch';
import { FONTS, TEXT_COLORS } from '@/data/fonts';
import type {
  HorizontalAlign,
  QuoteCardState,
  VerticalAlign,
} from '@/types/quote';

export interface StylePanelProps {
  state: QuoteCardState;
  hasSignature: boolean;
  onChange: (patch: Partial<QuoteCardState>) => void;
  onOpenSettings: () => void;
}

const MIN_FONT_SCALE = -3;
const MAX_FONT_SCALE = 3;

const HORIZONTAL_OPTIONS: Array<{
  id: HorizontalAlign;
  label: string;
  Icon: typeof AlignLeft;
}> = [
  { id: 'left', label: 'Left', Icon: AlignLeft },
  { id: 'center', label: 'Center', Icon: AlignCenter },
  { id: 'right', label: 'Right', Icon: AlignRight },
];

const VERTICAL_OPTIONS: Array<{
  id: VerticalAlign;
  label: string;
  Icon: typeof AlignStartHorizontal;
}> = [
  { id: 'top', label: 'Top', Icon: AlignStartHorizontal },
  { id: 'middle', label: 'Middle', Icon: AlignCenterHorizontal },
  { id: 'bottom', label: 'Bottom', Icon: AlignEndHorizontal },
];

export function StylePanel({
  state,
  hasSignature,
  onChange,
  onOpenSettings,
}: StylePanelProps) {
  const shadePercent = Math.round(state.dim * 100);
  const scaleBadge =
    state.fontScale === 0
      ? null
      : state.fontScale > 0
        ? `+${state.fontScale}`
        : `${state.fontScale}`;

  const handleScaleStep = (delta: number) => {
    const nextScale = Math.max(
      MIN_FONT_SCALE,
      Math.min(MAX_FONT_SCALE, state.fontScale + delta)
    );
    onChange({ fontScale: nextScale });
  };

  return (
    <div className="flex flex-col gap-5">
      <section aria-labelledby="style-align-label" className="flex flex-col gap-2.5">
        <span
          id="style-align-label"
          className="text-sm font-medium text-foreground"
        >
          Align
        </span>

        <div className="flex flex-col gap-2">
          <div
            role="group"
            aria-label="Horizontal alignment"
            className="grid grid-cols-3 gap-2"
          >
            {HORIZONTAL_OPTIONS.map(({ id, label, Icon }) => {
              const isActive = state.alignH === id;
              return (
                <Button
                  key={id}
                  type="button"
                  variant={isActive ? 'default' : 'outline'}
                  aria-pressed={isActive}
                  aria-label={`Align ${label}`}
                  onClick={() => onChange({ alignH: id })}
                  className="min-h-[48px] gap-1.5 rounded-xl px-2 text-sm font-medium transition-colors duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"
                >
                  <Icon className="size-4 shrink-0" aria-hidden="true" />
                  <span>{label}</span>
                </Button>
              );
            })}
          </div>

          <div
            role="group"
            aria-label="Vertical alignment"
            className="grid grid-cols-3 gap-2"
          >
            {VERTICAL_OPTIONS.map(({ id, label, Icon }) => {
              const isActive = state.alignV === id;
              return (
                <Button
                  key={id}
                  type="button"
                  variant={isActive ? 'default' : 'outline'}
                  aria-pressed={isActive}
                  aria-label={`Align ${label}`}
                  onClick={() => onChange({ alignV: id })}
                  className="min-h-[48px] gap-1.5 rounded-xl px-2 text-sm font-medium transition-colors duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"
                >
                  <Icon className="size-4 shrink-0" aria-hidden="true" />
                  <span>{label}</span>
                </Button>
              );
            })}
          </div>
        </div>
      </section>

      <Separator />

      <section aria-labelledby="style-font-label" className="flex flex-col gap-2.5">
        <span
          id="style-font-label"
          className="text-sm font-medium text-foreground"
        >
          Font
        </span>

        <div
          role="group"
          aria-labelledby="style-font-label"
          className="grid grid-cols-3 gap-2"
        >
          {FONTS.map((font) => {
            const isActive = state.fontId === font.id;
            return (
              <button
                key={font.id}
                type="button"
                aria-pressed={isActive}
                onClick={() => onChange({ fontId: font.id })}
                className={
                  isActive
                    ? 'relative flex min-h-[64px] flex-col items-center justify-center gap-0.5 rounded-xl border-2 border-primary bg-primary-subtle px-2 py-2 text-foreground transition-calm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card'
                    : 'relative flex min-h-[64px] flex-col items-center justify-center gap-0.5 rounded-xl border border-border bg-card px-2 py-2 text-foreground transition-calm hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card'
                }
              >
                {isActive ? (
                  <span
                    className="absolute top-1.5 right-1.5 flex size-4 items-center justify-center rounded-full bg-primary text-primary-foreground"
                    aria-hidden="true"
                  >
                    <Check className="size-2.5" strokeWidth={3} />
                  </span>
                ) : null}
                <span
                  className="text-2xl leading-tight"
                  style={{
                    fontFamily: font.cssFamily,
                    fontWeight: font.weight,
                  }}
                >
                  {font.sample}
                </span>
                <span className="text-xs font-medium text-muted-foreground">
                  {font.label}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      <Separator />

      <section aria-labelledby="style-size-label" className="flex flex-col gap-2.5">
        <div className="flex items-baseline justify-between gap-2">
          <span
            id="style-size-label"
            className="text-sm font-medium text-foreground"
          >
            Size
          </span>
          {scaleBadge !== null ? (
            <span className="text-xs font-medium text-muted-foreground tabular-nums">
              {scaleBadge}
            </span>
          ) : null}
        </div>

        <div
          role="group"
          aria-labelledby="style-size-label"
          className="grid grid-cols-3 gap-2"
        >
          <Button
            type="button"
            variant="outline"
            disabled={state.fontScale <= MIN_FONT_SCALE}
            aria-label="Decrease text size"
            onClick={() => handleScaleStep(-1)}
            className="min-h-[48px] rounded-xl text-base font-semibold transition-colors duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"
          >
            A−
          </Button>

          <Button
            type="button"
            variant={state.fontScale === 0 ? 'default' : 'outline'}
            aria-pressed={state.fontScale === 0}
            onClick={() => onChange({ fontScale: 0 })}
            className="min-h-[48px] rounded-xl text-sm font-medium transition-colors duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"
          >
            Auto
          </Button>

          <Button
            type="button"
            variant="outline"
            disabled={state.fontScale >= MAX_FONT_SCALE}
            aria-label="Increase text size"
            onClick={() => handleScaleStep(1)}
            className="min-h-[48px] rounded-xl text-base font-semibold transition-colors duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"
          >
            A+
          </Button>
        </div>
      </section>

      <Separator />

      <section aria-labelledby="style-color-label" className="flex flex-col gap-2.5">
        <span
          id="style-color-label"
          className="text-sm font-medium text-foreground"
        >
          Color
        </span>

        <div
          role="group"
          aria-labelledby="style-color-label"
          className="grid grid-cols-7 gap-1 sm:gap-2"
        >
          {TEXT_COLORS.map((color) => {
            const isActive = state.textColorId === color.id;
            const checkClassName = color.isDarkText
              ? 'size-4 text-white'
              : 'size-4 text-foreground';
            return (
              <button
                key={color.id}
                type="button"
                aria-label={color.label}
                aria-pressed={isActive}
                title={color.label}
                onClick={() => onChange({ textColorId: color.id })}
                style={{ backgroundColor: color.hex }}
                className={
                  isActive
                    ? 'flex aspect-square w-full max-w-11 min-h-[40px] min-w-[40px] items-center justify-center justify-self-center rounded-full border border-foreground/25 ring-2 ring-primary ring-offset-2 ring-offset-card transition-calm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring'
                    : 'flex aspect-square w-full max-w-11 min-h-[40px] min-w-[40px] items-center justify-center justify-self-center rounded-full border border-foreground/20 transition-calm hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card'
                }
              >
                {isActive ? (
                  <Check
                    className={checkClassName}
                    strokeWidth={2.75}
                    aria-hidden="true"
                  />
                ) : null}
              </button>
            );
          })}
        </div>
      </section>

      <Separator />

      <section aria-labelledby="style-shade-label" className="flex flex-col gap-2">
        <div className="flex items-baseline justify-between gap-2">
          <label
            id="style-shade-label"
            htmlFor="shade-slider"
            className="text-sm font-medium text-foreground"
          >
            Shade
          </label>
          <span className="text-sm font-medium text-muted-foreground tabular-nums">
            {shadePercent}%
          </span>
        </div>

        <Slider
          id="shade-slider"
          aria-label="Shade"
          min={0}
          max={0.75}
          step={0.05}
          value={[state.dim]}
          onValueChange={(values) => {
            const nextValue = values[0];
            if (typeof nextValue === 'number') {
              onChange({ dim: nextValue });
            }
          }}
          className="min-h-[40px] cursor-pointer py-3"
        />
      </section>

      <Separator />

      <section className="flex min-h-[48px] items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Switch
            id="show-signature-switch"
            checked={state.showSignature}
            onCheckedChange={(checked) =>
              onChange({ showSignature: checked })
            }
          />
          <label
            htmlFor="show-signature-switch"
            className="cursor-pointer text-sm font-medium text-foreground select-none"
          >
            Show name
          </label>
        </div>

        <Button
          type="button"
          variant="ghost"
          onClick={onOpenSettings}
          className="min-h-[44px] gap-1.5 rounded-xl px-3 text-sm font-medium text-primary hover:text-primary transition-colors duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"
        >
          <Pencil className="size-3.5 shrink-0" aria-hidden="true" />
          <span>{hasSignature ? 'Edit' : 'Add'}</span>
        </Button>
      </section>
    </div>
  );
}
