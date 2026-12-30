export type AspectRatio = '1:1' | '4:5';

export type HorizontalAlign = 'left' | 'center' | 'right';

export type VerticalAlign = 'top' | 'middle' | 'bottom';

export type BackgroundCategory =
  | 'nature'
  | 'sky'
  | 'devotional'
  | 'paper'
  | 'gradients'
  | 'diary'
  | 'upload';

export type BackgroundKind =
  | 'photo'
  | 'gradient'
  | 'solid'
  | 'paper-svg'
  | 'diary-svg'
  | 'devotional-svg'
  | 'upload';

export type FontId =
  | 'noto-serif'
  | 'noto-sans'
  | 'tiro'
  | 'kalam'
  | 'rozha'
  | 'yatra'
  | 'amita'
  | 'tillana'
  | 'inknut';

export type TextColorId =
  | 'ink'
  | 'charcoal'
  | 'white'
  | 'cream'
  | 'gold'
  | 'maroon'
  | 'forest';

export type TabId = 'write' | 'background' | 'style' | 'share';

export type BackgroundPattern =
  | 'ruled'
  | 'vintage-grid'
  | 'linen'
  | 'parchment'
  | 'watercolor-warm'
  | 'watercolor-sage'
  | 'watercolor-dusk'
  | 'lotus-border'
  | 'diya-glow'
  | 'mandala-corner'
  | 'ink-frame';

export interface BackgroundItem {
  id: string;
  name: string;
  category: Exclude<BackgroundCategory, 'upload'>;
  kind: Exclude<BackgroundKind, 'upload'>;
  src?: string;
  cssBackground?: string;
  gradientStops?: {
    angle: number;
    colors: string[];
  };
  solidColor?: string;
  pattern?: BackgroundPattern;
  patternColor?: string;
  recommendedTextColor: TextColorId;
  recommendedDim: number;
  tone: 'warm' | 'cool' | 'neutral';
  credit?: string;
  license?: string;
}

export interface FontOption {
  id: FontId;
  label: string;
  sample: string;
  family: string;
  cssFamily: string;
  weight: number;
  lineHeight: number;
  sizeScale: number;
}

export interface TextColorOption {
  id: TextColorId;
  label: string;
  hex: string;
  shadow: string;
  isDarkText: boolean;
}

export interface QuoteCardState {
  id: string;
  text: string;
  aspectRatio: AspectRatio;
  backgroundId: string;
  backgroundKind: BackgroundKind;
  uploadedImageId?: string;
  alignH: HorizontalAlign;
  alignV: VerticalAlign;
  fontId: FontId;
  fontScale: number;
  textColorId: TextColorId;
  dim: number;
  showSignature: boolean;
  updatedAt: number;
}

export interface AppSettings {
  signature: string;
  defaultShowSignature: boolean;
}

export interface SavedQuoteEntry {
  id: string;
  text: string;
  snippet: string;
  aspectRatio: AspectRatio;
  backgroundId: string;
  backgroundKind: BackgroundKind;
  uploadedImageId?: string;
  alignH: HorizontalAlign;
  alignV: VerticalAlign;
  fontId: FontId;
  fontScale: number;
  textColorId: TextColorId;
  dim: number;
  showSignature: boolean;
  thumbnailDataUrl: string;
  savedAt: number;
}

export interface BackupPayload {
  version: 1;
  app: 'MyQuote';
  exportedAt: string;
  settings: AppSettings;
  draft: QuoteCardState | null;
  quotes: SavedQuoteEntry[];
  uploadedImages: Record<string, string>;
}

export interface UploadedImageItem {
  id: string;
  name: string;
  createdAt: number;
  url: string;
}
