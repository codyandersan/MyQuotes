import type { FontId, FontOption, TextColorId, TextColorOption } from '@/types/quote';

export const FONTS: FontOption[] = [
  {
    id: 'noto-serif',
    label: 'Serif',
    sample: 'अ',
    family: 'Noto Serif Devanagari',
    cssFamily: "'Noto Serif Devanagari', Georgia, serif",
    weight: 500,
    lineHeight: 1.62,
    sizeScale: 1.0,
  },
  {
    id: 'noto-sans',
    label: 'Sans',
    sample: 'अ',
    family: 'Noto Sans Devanagari',
    cssFamily: "'Noto Sans Devanagari', system-ui, sans-serif",
    weight: 500,
    lineHeight: 1.58,
    sizeScale: 0.96,
  },
  {
    id: 'tiro',
    label: 'Classic',
    sample: 'अ',
    family: 'Tiro Devanagari Hindi',
    cssFamily: "'Tiro Devanagari Hindi', 'Noto Serif Devanagari', serif",
    weight: 400,
    lineHeight: 1.65,
    sizeScale: 1.05,
  },
  {
    id: 'kalam',
    label: 'Hand',
    sample: 'अ',
    family: 'Kalam',
    cssFamily: "'Kalam', 'Noto Sans Devanagari', cursive",
    weight: 400,
    lineHeight: 1.6,
    sizeScale: 0.90,
  },
  {
    id: 'rozha',
    label: 'Bold',
    sample: 'अ',
    family: 'Rozha One',
    cssFamily: "'Rozha One', 'Noto Serif Devanagari', serif",
    weight: 400,
    lineHeight: 1.56,
    sizeScale: 1.02,
  },
  {
    id: 'yatra',
    label: 'Folk',
    sample: 'अ',
    family: 'Yatra One',
    cssFamily: "'Yatra One', 'Noto Serif Devanagari', serif",
    weight: 400,
    lineHeight: 1.58,
    sizeScale: 0.99,
  },
  {
    id: 'amita',
    label: 'Callig',
    sample: 'अ',
    family: 'Amita',
    cssFamily: "'Amita', 'Noto Serif Devanagari', cursive",
    weight: 400,
    lineHeight: 1.72,
    sizeScale: 0.94,
  },
  {
    id: 'tillana',
    label: 'Script',
    sample: 'अ',
    family: 'Tillana',
    cssFamily: "'Tillana', 'Noto Sans Devanagari', cursive",
    weight: 500,
    lineHeight: 1.62,
    sizeScale: 0.92,
  },
  {
    id: 'inknut',
    label: 'Woodcut',
    sample: 'अ',
    family: 'Inknut Antiqua',
    cssFamily: "'Inknut Antiqua', 'Noto Serif Devanagari', serif",
    weight: 600,
    lineHeight: 1.68,
    sizeScale: 0.84,
  },
];

export const TEXT_COLORS: TextColorOption[] = [
  {
    id: 'ink',
    label: 'Ink',
    hex: '#1f1b17',
    shadow: 'none',
    isDarkText: true,
  },
  {
    id: 'charcoal',
    label: 'Charcoal',
    hex: '#332e29',
    shadow: 'none',
    isDarkText: true,
  },
  {
    id: 'white',
    label: 'White',
    hex: '#ffffff',
    shadow: '0 2px 14px rgba(18, 14, 10, 0.42)',
    isDarkText: false,
  },
  {
    id: 'cream',
    label: 'Cream',
    hex: '#fdf6e3',
    shadow: '0 2px 14px rgba(18, 14, 10, 0.45)',
    isDarkText: false,
  },
  {
    id: 'gold',
    label: 'Gold',
    hex: '#f4d078',
    shadow: '0 2px 16px rgba(14, 10, 6, 0.55)',
    isDarkText: false,
  },
  {
    id: 'maroon',
    label: 'Maroon',
    hex: '#6d2128',
    shadow: '0 1px 6px rgba(255, 250, 240, 0.25)',
    isDarkText: true,
  },
  {
    id: 'forest',
    label: 'Forest',
    hex: '#1f4232',
    shadow: '0 1px 6px rgba(255, 250, 240, 0.25)',
    isDarkText: true,
  },
];

export const DEFAULT_QUOTE_SAMPLE =
  'ख़ामोशी में भी एक संगीत होता है,\nबस सुनने वाला मन शांत होना चाहिए।';

export function getFontById(id: FontId): FontOption {
  const match = FONTS.find((font) => font.id === id);
  return match ?? FONTS[0];
}

export function getTextColorById(id: TextColorId): TextColorOption {
  const match = TEXT_COLORS.find((color) => color.id === id);
  return match ?? TEXT_COLORS[0];
}
