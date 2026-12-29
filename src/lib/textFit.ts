import type { FontOption } from '@/types/quote';

export interface FitTextResult {
  fontSize: number;
  lineHeightPx: number;
  lines: string[];
  signatureSize: number;
  signatureGap: number;
  blockHeight: number;
  startY: number;
  topBuffer: number;
  bottomBuffer: number;
}

const COMBINING_MARK_RE = /\p{M}/u;
const DEVANAGARI_VIRAMA = '\u094D';
const ZERO_WIDTH_JOINERS = /[\u200C\u200D]/u;

type SegmenterInstance = {
  segment(input: string): Iterable<{ segment: string }>;
};

type SegmenterConstructor = new (
  locale?: string,
  options?: { granularity: 'grapheme' | 'word' | 'sentence' },
) => SegmenterInstance;

function createGraphemeSegmenter(): SegmenterInstance | null {
  const candidate = (
    Intl as unknown as { Segmenter?: SegmenterConstructor }
  ).Segmenter;
  if (typeof candidate !== 'function') {
    return null;
  }
  try {
    return new candidate('hi', { granularity: 'grapheme' });
  } catch (err) {
    console.warn('Intl.Segmenter unavailable for grapheme splitting:', err);
    return null;
  }
}

const graphemeSegmenter = createGraphemeSegmenter();

function splitIntoGraphemes(token: string): string[] {
  if (graphemeSegmenter) {
    const out: string[] = [];
    for (const part of graphemeSegmenter.segment(token)) {
      out.push(part.segment);
    }
    return out;
  }

  // Fallback: keep combining marks, virama conjuncts, and joiners glued to their base character.
  const chars = Array.from(token);
  const clusters: string[] = [];
  for (let i = 0; i < chars.length; i += 1) {
    const ch = chars[i];
    const prev = clusters.length > 0 ? clusters[clusters.length - 1] : '';
    const attachToPrev =
      prev.length > 0 &&
      (COMBINING_MARK_RE.test(ch) ||
        ZERO_WIDTH_JOINERS.test(ch) ||
        prev.endsWith(DEVANAGARI_VIRAMA) ||
        ZERO_WIDTH_JOINERS.test(prev[prev.length - 1] ?? ''));
    if (attachToPrev) {
      clusters[clusters.length - 1] = prev + ch;
    } else {
      clusters.push(ch);
    }
  }
  return clusters;
}

function splitLongToken(
  ctx: CanvasRenderingContext2D,
  token: string,
  maxWidth: number,
): string[] {
  const graphemes = splitIntoGraphemes(token);
  if (graphemes.length <= 1) {
    return [token];
  }

  const pieces: string[] = [];
  let current = '';

  for (const cluster of graphemes) {
    const candidate = current + cluster;
    if (current.length > 0 && ctx.measureText(candidate).width > maxWidth) {
      pieces.push(current);
      current = cluster;
    } else {
      current = candidate;
    }
  }

  if (current.length > 0) {
    pieces.push(current);
  }

  return pieces;
}

export function wrapHindiText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
): string[] {
  const safeMaxWidth = Math.max(24, maxWidth);
  const normalized = text.replace(/\r\n/g, '\n').replace(/\r/g, '\n');
  const paragraphs = normalized.split('\n');
  const result: string[] = [];

  for (const rawLine of paragraphs) {
    const trimmed = rawLine.trim();
    if (trimmed.length === 0) {
      result.push('');
      continue;
    }

    const words = trimmed.split(/\s+/);
    let currentLine = '';

    for (const word of words) {
      const candidate = currentLine.length > 0 ? `${currentLine} ${word}` : word;
      if (ctx.measureText(candidate).width <= safeMaxWidth) {
        currentLine = candidate;
        continue;
      }

      if (currentLine.length > 0) {
        result.push(currentLine);
        currentLine = '';
      }

      if (ctx.measureText(word).width <= safeMaxWidth) {
        currentLine = word;
      } else {
        const chunks = splitLongToken(ctx, word, safeMaxWidth);
        for (let i = 0; i < chunks.length - 1; i += 1) {
          result.push(chunks[i]);
        }
        currentLine = chunks[chunks.length - 1] ?? '';
      }
    }

    if (currentLine.length > 0) {
      result.push(currentLine);
    }
  }

  let start = 0;
  while (start < result.length && result[start].trim().length === 0) {
    start += 1;
  }
  let end = result.length;
  while (end > start && result[end - 1].trim().length === 0) {
    end -= 1;
  }
  return result.slice(start, end);
}

function setCanvasFont(
  ctx: CanvasRenderingContext2D,
  font: FontOption,
  fontSize: number,
): void {
  ctx.font = `${font.weight} ${fontSize}px ${font.cssFamily}`;
}

function measureBlock(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  font: FontOption,
  fontSize: number,
  hasSignature: boolean,
): {
  lines: string[];
  lineHeightPx: number;
  topBuffer: number;
  bottomBuffer: number;
  signatureSize: number;
  signatureGap: number;
  blockHeight: number;
  widestLine: number;
} {
  setCanvasFont(ctx, font, fontSize);
  const lines = wrapHindiText(ctx, text, maxWidth);
  const lineHeightPx = fontSize * font.lineHeight;
  // Extra vertical breathing room keeps Devanagari upper/lower matras unobstructed.
  const topBuffer = Math.ceil(fontSize * 0.3);
  const bottomBuffer = Math.ceil(fontSize * 0.3);

  let widestLine = 0;
  for (const line of lines) {
    if (line.length === 0) continue;
    const width = ctx.measureText(line).width;
    if (width > widestLine) widestLine = width;
  }

  const textHeight = Math.max(1, lines.length) * lineHeightPx;
  const signatureSize = hasSignature
    ? Math.max(Math.round(maxWidth * 0.024), Math.min(Math.round(fontSize * 0.44), Math.round(maxWidth * 0.052)))
    : 0;
  const signatureGap = hasSignature ? Math.round(Math.max(fontSize * 0.55, signatureSize * 1.15)) : 0;
  const signatureHeight = hasSignature ? signatureSize * 1.35 : 0;

  const blockHeight =
    topBuffer + textHeight + (hasSignature ? signatureGap + signatureHeight : 0) + bottomBuffer;

  return {
    lines,
    lineHeightPx,
    topBuffer,
    bottomBuffer,
    signatureSize,
    signatureGap,
    blockHeight,
    widestLine,
  };
}

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

function findMaxFittingSize(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxHeight: number,
  font: FontOption,
  minSize: number,
  maxSize: number,
  hasSignature: boolean,
): number {
  let lo = minSize;
  let hi = maxSize;
  let best = minSize;

  for (let i = 0; i < 16; i += 1) {
    const mid = (lo + hi) / 2;
    const measured = measureBlock(ctx, text, maxWidth, font, mid, hasSignature);
    const fitsHeight = measured.blockHeight <= maxHeight;
    const fitsWidth = measured.widestLine <= maxWidth + 0.5;
    if (fitsHeight && fitsWidth) {
      best = mid;
      lo = mid;
    } else {
      hi = mid;
    }
    if (hi - lo < 0.75) {
      break;
    }
  }

  return Math.floor(best);
}

export function autoFitCardText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxHeight: number,
  font: FontOption,
  fontScale: number,
  hasSignature: boolean,
): FitTextResult {
  const safeWidth = Math.max(40, maxWidth);
  const safeHeight = Math.max(40, maxHeight);
  const cleanText = text
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n')
    .replace(/^(?:[ \t]*\n)+/, '')
    .replace(/(?:\n[ \t]*)+$/, '');

  const rawLength = cleanText.trim().length;
  const hardParagraphs = cleanText.split('\n').length;

  // Pick a balanced editorial upper bound so very short lines look refined rather than oversized.
  let ceilingFactor = 0.098;
  if (rawLength <= 18 && hardParagraphs === 1) {
    ceilingFactor = 0.118;
  } else if (rawLength <= 42 && hardParagraphs <= 2) {
    ceilingFactor = 0.104;
  } else if (rawLength <= 90) {
    ceilingFactor = 0.088;
  } else if (rawLength <= 160) {
    ceilingFactor = 0.074;
  } else {
    ceilingFactor = 0.064;
  }

  const minFontSize = Math.max(11, Math.floor(safeWidth * 0.025));
  const scaledCeiling = Math.max(
    minFontSize,
    Math.floor(safeWidth * ceilingFactor * font.sizeScale),
  );
  const absoluteCeiling = Math.floor(safeWidth * 0.125 * font.sizeScale);

  const autoBaseSize = findMaxFittingSize(
    ctx,
    cleanText,
    safeWidth,
    safeHeight,
    font,
    minFontSize,
    scaledCeiling,
    hasSignature,
  );

  const clampedScale = clamp(Math.round(fontScale), -3, 3);
  const scaleMultiplier = 1 + clampedScale * 0.11;
  const targetSize = clamp(
    Math.round(autoBaseSize * scaleMultiplier),
    minFontSize,
    Math.max(minFontSize, absoluteCeiling),
  );

  // If the user scales text up beyond the safe box, pull down just enough to prevent clipping.
  let finalSize = targetSize;
  let metrics = measureBlock(ctx, cleanText, safeWidth, font, finalSize, hasSignature);
  if (metrics.blockHeight > safeHeight || metrics.widestLine > safeWidth + 0.5) {
    finalSize = findMaxFittingSize(
      ctx,
      cleanText,
      safeWidth,
      safeHeight,
      font,
      minFontSize,
      targetSize,
      hasSignature,
    );
    metrics = measureBlock(ctx, cleanText, safeWidth, font, finalSize, hasSignature);
  }

  const startY = Math.max(0, (safeHeight - metrics.blockHeight) / 2) + metrics.topBuffer;

  return {
    fontSize: finalSize,
    lineHeightPx: metrics.lineHeightPx,
    lines: metrics.lines,
    signatureSize: metrics.signatureSize,
    signatureGap: metrics.signatureGap,
    blockHeight: metrics.blockHeight,
    startY,
    topBuffer: metrics.topBuffer,
    bottomBuffer: metrics.bottomBuffer,
  };
}
