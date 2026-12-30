import { useRef, useState } from 'react';
import type { CSSProperties, ChangeEvent } from 'react';
import { Check, ImagePlus, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { BACKGROUND_CATEGORIES, BACKGROUNDS } from '@/data/backgrounds';
import type { BackgroundCategory, BackgroundItem, UploadedImageItem } from '@/types/quote';

export interface BackgroundPanelProps {
  selectedId: string;
  selectedUploadedImageId?: string;
  recentUploads: UploadedImageItem[];
  onSelectBackground: (bg: BackgroundItem) => void;
  onSelectRecentUpload: (item: UploadedImageItem) => void;
  onDeleteRecentUpload: (id: string) => void;
  onUploadPhoto: (file: File) => void;
}

type CategoryFilter = 'all' | Exclude<BackgroundCategory, 'upload'>;

const UPLOAD_TILE_ID = 'uploaded-photo';

function buildSwatchStyle(bg: BackgroundItem): CSSProperties {
  if (bg.kind === 'gradient') {
    if (bg.cssBackground) {
      return { background: bg.cssBackground };
    }
    if (bg.gradientStops && bg.gradientStops.colors.length >= 2) {
      return {
        backgroundImage: `linear-gradient(${bg.gradientStops.angle}deg, ${bg.gradientStops.colors.join(', ')})`,
      };
    }
  }

  if (bg.kind === 'solid') {
    return { backgroundColor: bg.solidColor ?? bg.cssBackground ?? '#f6f2eb' };
  }

  const baseColor =
    bg.solidColor ??
    bg.cssBackground ??
    (bg.tone === 'cool'
      ? '#e8edf0'
      : bg.tone === 'neutral'
        ? '#f2eee8'
        : '#f7f1e5');
  const stroke = bg.patternColor ?? 'rgba(94, 87, 78, 0.22)';

  switch (bg.pattern) {
    case 'ruled':
      return {
        backgroundColor: bg.solidColor ?? '#faf5ea',
        backgroundImage:
          'linear-gradient(90deg, rgba(92, 74, 52, 0.08) 0%, transparent 10%), linear-gradient(90deg, transparent 14%, rgba(184, 106, 94, 0.22) 14%, rgba(184, 106, 94, 0.22) 15%, transparent 15%), repeating-linear-gradient(180deg, transparent 0px, transparent 13px, rgba(154, 144, 130, 0.26) 13px, rgba(154, 144, 130, 0.26) 14px)',
      };
    case 'vintage-grid':
      return {
        backgroundColor: bg.solidColor ?? '#f6efe0',
        backgroundImage: `linear-gradient(to right, ${stroke} 1px, transparent 1px), linear-gradient(to bottom, ${stroke} 1px, transparent 1px)`,
        backgroundSize: '14px 14px',
      };
    case 'linen':
      return {
        backgroundColor: bg.solidColor ?? '#efe8db',
        backgroundImage: `repeating-linear-gradient(0deg, transparent 0px, transparent 3px, ${stroke} 3px, ${stroke} 4px), repeating-linear-gradient(90deg, transparent 0px, transparent 3px, rgba(94, 87, 78, 0.08) 3px, rgba(94, 87, 78, 0.08) 4px)`,
      };
    case 'parchment':
      return {
        backgroundColor: bg.solidColor ?? '#f3e8d2',
        backgroundImage:
          bg.cssBackground ??
          'radial-gradient(circle at 20% 20%, rgba(255,253,245,0.65), transparent 55%), radial-gradient(circle at 80% 80%, rgba(185,153,118,0.28), transparent 60%)',
      };
    case 'watercolor-warm':
      return {
        backgroundColor: bg.solidColor ?? '#fbf3e8',
        backgroundImage:
          bg.cssBackground ??
          'radial-gradient(circle at 18% 22%, rgba(235, 178, 134, 0.55), transparent 58%), radial-gradient(circle at 84% 78%, rgba(214, 132, 110, 0.42), transparent 56%)',
      };
    case 'watercolor-sage':
      return {
        backgroundColor: bg.solidColor ?? '#f0f3ec',
        backgroundImage:
          bg.cssBackground ??
          'radial-gradient(circle at 24% 25%, rgba(164, 189, 152, 0.5), transparent 56%), radial-gradient(circle at 78% 76%, rgba(132, 162, 138, 0.38), transparent 58%)',
      };
    case 'watercolor-dusk':
      return {
        backgroundColor: bg.solidColor ?? '#f1eaf0',
        backgroundImage:
          bg.cssBackground ??
          'radial-gradient(circle at 20% 20%, rgba(196, 176, 204, 0.48), transparent 58%), radial-gradient(circle at 82% 82%, rgba(226, 176, 158, 0.44), transparent 58%)',
      };
    case 'diya-glow':
      return {
        backgroundColor: bg.solidColor ?? '#2a1a14',
        backgroundImage:
          bg.cssBackground ??
          'radial-gradient(circle at 50% 62%, rgba(244, 182, 82, 0.58) 0%, rgba(180, 92, 42, 0.32) 38%, rgba(36, 20, 14, 0.96) 80%)',
      };
    case 'lotus-border':
      return {
        backgroundColor: bg.solidColor ?? '#fbf2ec',
        backgroundImage:
          bg.cssBackground ??
          'radial-gradient(circle at 50% 100%, rgba(216, 138, 140, 0.25), transparent 62%), radial-gradient(circle at 50% 0%, rgba(216, 138, 140, 0.2), transparent 55%)',
      };
    case 'mandala-corner':
      return {
        backgroundColor: bg.solidColor ?? '#f8f2e7',
      };
    case 'ink-frame':
      return {
        backgroundColor: bg.solidColor ?? '#faf6ee',
        backgroundImage: bg.cssBackground,
      };
    default:
      return bg.cssBackground
        ? { background: bg.cssBackground }
        : { backgroundColor: baseColor };
  }
}

function ProceduralOrnament({ bg }: { bg: BackgroundItem }) {
  const accent = bg.patternColor ?? 'rgba(139, 98, 64, 0.42)';

  if (bg.pattern === 'ink-frame' || bg.pattern === 'lotus-border') {
    return (
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-2 rounded-[4px] border"
        style={{ borderColor: accent }}
      />
    );
  }

  if (bg.pattern === 'mandala-corner') {
    return (
      <svg
        aria-hidden="true"
        viewBox="0 0 100 125"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-0 h-full w-full"
        style={{ color: accent }}
      >
        <g fill="none" stroke="currentColor" strokeOpacity="0.28" strokeWidth="1.2">
          <rect x="6" y="6" width="88" height="113" />
          <rect x="9" y="9" width="82" height="107" strokeOpacity="0.16" />
        </g>
        <g fill="none" stroke="currentColor" strokeOpacity="0.34" strokeWidth="1.1">
          <circle cx="0" cy="0" r="18" />
          <circle cx="0" cy="0" r="28" strokeOpacity="0.24" />
          <circle cx="0" cy="0" r="36" strokeOpacity="0.18" />
          <path d="M0 18 Q13 13 18 0 M0 28 Q20 20 28 0 M10 26 Q14 14 26 10" strokeOpacity="0.22" />
          <circle cx="100" cy="125" r="18" />
          <circle cx="100" cy="125" r="28" strokeOpacity="0.24" />
          <circle cx="100" cy="125" r="36" strokeOpacity="0.18" />
          <path d="M100 107 Q87 112 82 125 M100 97 Q80 105 72 125 M90 99 Q86 111 74 115" strokeOpacity="0.22" />
        </g>
      </svg>
    );
  }

  if (bg.pattern === 'diya-glow') {
    return (
      <span
        aria-hidden="true"
        className="pointer-events-none absolute bottom-3 left-1/2 h-3.5 w-2 -translate-x-1/2 rounded-full opacity-90"
        style={{
          background: 'linear-gradient(180deg, #fff6cf 0%, #f4a63a 70%, #b5541e 100%)',
        }}
      />
    );
  }

  return null;
}

export function BackgroundPanel({
  selectedId,
  selectedUploadedImageId,
  recentUploads,
  onSelectBackground,
  onSelectRecentUpload,
  onDeleteRecentUpload,
  onUploadPhoto,
}: BackgroundPanelProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [activeCategory, setActiveCategory] = useState<CategoryFilter>('all');

  const visibleBackgrounds =
    activeCategory === 'all'
      ? BACKGROUNDS
      : BACKGROUNDS.filter((item) => item.category === activeCategory);

  const isUploadKindSelected =
    selectedId === UPLOAD_TILE_ID || selectedId === 'upload';

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      onUploadPhoto(file);
    }
    event.target.value = '';
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center gap-2">
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handleFileChange}
          className="sr-only"
          aria-label="Upload photo from device"
        />
        <Button
          type="button"
          variant="outline"
          onClick={() => fileInputRef.current?.click()}
          className="min-h-[48px] w-full justify-center gap-2.5 rounded-xl border-dashed border-border-strong bg-card text-sm font-medium text-foreground transition-calm hover:bg-muted"
        >
          <ImagePlus className="size-4 shrink-0 text-primary" aria-hidden="true" />
          <span>Upload Photo</span>
        </Button>
      </div>

      {recentUploads.length > 0 ? (
        <div className="flex flex-col gap-2">
          <h3 className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
            Recent
          </h3>
          <div
            role="group"
            aria-label="Recent uploaded photos"
            className="no-scrollbar -mx-1 flex items-start gap-2.5 overflow-x-auto px-1 pb-1"
          >
            {recentUploads.map((item) => {
              const isSelected =
                isUploadKindSelected && selectedUploadedImageId === item.id;
              return (
                <div key={item.id} className="relative w-[76px] shrink-0">
                  <button
                    type="button"
                    aria-label={item.name}
                    aria-pressed={isSelected}
                    onClick={() => onSelectRecentUpload(item)}
                    className="group flex w-full flex-col gap-1 text-left focus-visible:outline-none"
                  >
                    <span
                      className={
                        isSelected
                          ? 'relative block aspect-[4/5] w-full overflow-hidden rounded-xl border-2 border-primary ring-2 ring-primary/25 transition-calm group-focus-visible:ring-2 group-focus-visible:ring-ring group-focus-visible:ring-offset-2 group-focus-visible:ring-offset-card'
                          : 'relative block aspect-[4/5] w-full overflow-hidden rounded-xl border border-border transition-calm group-hover:border-border-strong group-focus-visible:ring-2 group-focus-visible:ring-ring group-focus-visible:ring-offset-2 group-focus-visible:ring-offset-card'
                      }
                    >
                      <img
                        src={item.url}
                        alt={item.name}
                        className="h-full w-full object-cover"
                      />
                      {isSelected ? (
                        <span
                          aria-hidden="true"
                          className="absolute top-1 left-1 flex size-5 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-sm"
                        >
                          <Check className="size-3" strokeWidth={2.75} />
                        </span>
                      ) : null}
                    </span>
                    <span
                      className={
                        isSelected
                          ? 'truncate px-0.5 text-[11px] font-semibold text-primary'
                          : 'truncate px-0.5 text-[11px] font-medium text-muted-foreground'
                      }
                    >
                      {item.name}
                    </span>
                  </button>
                  <button
                    type="button"
                    aria-label="Remove uploaded photo"
                    onClick={(event) => {
                      event.stopPropagation();
                      onDeleteRecentUpload(item.id);
                    }}
                    className="absolute top-1 right-1 flex size-5 items-center justify-center rounded-full bg-foreground/75 text-background shadow-sm transition-colors duration-[180ms] ease-out hover:bg-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1 focus-visible:ring-offset-card motion-reduce:transition-none"
                  >
                    <X className="size-3" strokeWidth={2.5} aria-hidden="true" />
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      ) : null}

      <div className="relative">
        <div
          role="tablist"
          aria-label="Background categories"
          className="no-scrollbar -mx-1 flex items-center gap-1.5 overflow-x-auto px-1 py-0.5 pr-8 sm:flex-wrap sm:overflow-visible sm:pr-1"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeCategory === 'all'}
            onClick={() => setActiveCategory('all')}
            className={
              activeCategory === 'all'
                ? 'min-h-[44px] shrink-0 rounded-full border border-primary bg-primary px-4 text-sm font-medium text-primary-foreground transition-calm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card'
                : 'min-h-[44px] shrink-0 rounded-full border border-border bg-card px-4 text-sm font-medium text-muted-foreground transition-calm hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card'
            }
          >
            All
          </button>

          {BACKGROUND_CATEGORIES.map((category) => {
            const isActive = activeCategory === category.id;
            return (
              <button
                key={category.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveCategory(category.id)}
                className={
                  isActive
                    ? 'min-h-[44px] shrink-0 rounded-full border border-primary bg-primary px-4 text-sm font-medium text-primary-foreground transition-calm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card'
                    : 'min-h-[44px] shrink-0 rounded-full border border-border bg-card px-4 text-sm font-medium text-muted-foreground transition-calm hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card'
                }
              >
                {category.label}
              </button>
            );
          })}
        </div>

        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 -right-1 w-9 bg-gradient-to-l from-card via-card/85 to-transparent sm:hidden"
        />
      </div>

      <div
        role="group"
        aria-label="Choose background"
        className="grid grid-cols-3 gap-2.5 sm:grid-cols-4"
      >
        {visibleBackgrounds.map((bg) => {
          const isSelected = selectedId === bg.id;
          return (
            <button
              key={bg.id}
              type="button"
              aria-label={bg.name}
              aria-pressed={isSelected}
              onClick={() => onSelectBackground(bg)}
              className="group flex flex-col gap-1.5 text-left focus-visible:outline-none"
            >
              <span
                style={bg.kind !== 'photo' ? buildSwatchStyle(bg) : undefined}
                className={
                  isSelected
                    ? 'relative block aspect-[4/5] w-full overflow-hidden rounded-xl border-2 border-primary ring-2 ring-primary/25 transition-calm group-focus-visible:ring-2 group-focus-visible:ring-ring group-focus-visible:ring-offset-2 group-focus-visible:ring-offset-card'
                    : 'relative block aspect-[4/5] w-full overflow-hidden rounded-xl border border-border transition-calm group-hover:border-border-strong group-focus-visible:ring-2 group-focus-visible:ring-ring group-focus-visible:ring-offset-2 group-focus-visible:ring-offset-card'
                }
              >
                {bg.kind === 'photo' && bg.src ? (
                  <img
                    src={bg.src}
                    alt={bg.name}
                    loading="lazy"
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <ProceduralOrnament bg={bg} />
                )}

                {isSelected ? (
                  <span
                    aria-hidden="true"
                    className="absolute top-1.5 right-1.5 flex size-6 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-sm"
                  >
                    <Check className="size-3.5" strokeWidth={2.75} />
                  </span>
                ) : null}
              </span>
              <span
                className={
                  isSelected
                    ? 'truncate px-0.5 text-xs font-semibold text-primary'
                    : 'truncate px-0.5 text-xs font-medium text-muted-foreground'
                }
              >
                {bg.name}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
