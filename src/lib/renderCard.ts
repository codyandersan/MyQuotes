import { DEFAULT_QUOTE_SAMPLE, getFontById, getTextColorById } from '@/data/fonts';
import { autoFitCardText } from '@/lib/textFit';
import type {
  AspectRatio,
  BackgroundItem,
  BackgroundPattern,
  FontOption,
  QuoteCardState,
} from '@/types/quote';

export interface RenderCardOptions {
  uploadedImageUrl?: string | null;
  signature?: string;
  targetWidth?: number;
  devicePixelRatio?: number;
}

const imageCache = new Map<string, Promise<HTMLImageElement>>();
let grainCanvasCache: HTMLCanvasElement | null = null;

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

export function getCanvasDimensions(
  aspectRatio: AspectRatio,
  targetWidth = 1080,
): { width: number; height: number } {
  const width = Math.max(120, Math.round(targetWidth));
  const height = aspectRatio === '4:5' ? Math.round((width * 5) / 4) : width;
  return { width, height };
}

function getGrainPatternCanvas(): HTMLCanvasElement | null {
  if (typeof document === 'undefined') return null;
  if (grainCanvasCache) return grainCanvasCache;

  const size = 256;
  const tile = document.createElement('canvas');
  tile.width = size;
  tile.height = size;
  const tctx = tile.getContext('2d');
  if (!tctx) return null;

  const imageData = tctx.createImageData(size, size);
  const data = imageData.data;

  // Deterministic LCG keeps grain identical between preview and PNG export.
  let seed = 0x5f3759df;
  const nextRand = (): number => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 0xffffffff;
  };

  for (let i = 0; i < data.length; i += 4) {
    const n = nextRand();
    const shade = n > 0.5 ? 255 : 28;
    const alpha = Math.floor(Math.abs(n - 0.5) * 2 * 38);
    data[i] = shade;
    data[i + 1] = shade;
    data[i + 2] = shade;
    data[i + 3] = alpha;
  }

  tctx.putImageData(imageData, 0, 0);
  grainCanvasCache = tile;
  return tile;
}

function overlayPaperGrain(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  opacity: number,
): void {
  const grain = getGrainPatternCanvas();
  if (!grain) return;
  const pattern = ctx.createPattern(grain, 'repeat');
  if (!pattern) return;

  ctx.save();
  ctx.globalAlpha = clamp(opacity, 0, 0.2);
  ctx.fillStyle = pattern;
  ctx.fillRect(0, 0, width, height);
  ctx.restore();
}

export async function ensureFontLoaded(
  font: FontOption,
  timeoutMs = 2800,
): Promise<void> {
  if (typeof document === 'undefined' || !('fonts' in document)) {
    return;
  }

  const descriptor = `${font.weight} 48px "${font.family}"`;
  const timeoutPromise = new Promise<void>((resolve) => {
    window.setTimeout(resolve, timeoutMs);
  });

  const loadPromise = (async () => {
    try {
      await Promise.all([
        document.fonts.load(descriptor, 'अआकखगघचछजझटठडढणतथदधनपफबभमयरलवशषसह'),
        document.fonts.load(descriptor, '— A B'),
      ]);
      await document.fonts.ready;
    } catch (err) {
      console.warn(`Font load warning for ${font.family}:`, err);
    }
  })();

  await Promise.race([loadPromise, timeoutPromise]);
}

export function evictImageCache(src: string): void {
  imageCache.delete(src);
}

export function loadImage(src: string): Promise<HTMLImageElement> {
  const shouldCache = !src.startsWith('blob:');
  if (shouldCache) {
    const cached = imageCache.get(src);
    if (cached) return cached;
  }

  const promise = new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image();
    if (/^https?:\/\//i.test(src)) {
      img.crossOrigin = 'anonymous';
    }
    img.decoding = 'async';
    img.onload = () => resolve(img);
    img.onerror = () => {
      if (shouldCache) {
        imageCache.delete(src);
      }
      reject(new Error(`Failed to load background image: ${src}`));
    };
    img.src = src;
  });

  if (shouldCache) {
    imageCache.set(src, promise);
  }
  return promise;
}

function drawCoverImage(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  width: number,
  height: number,
): void {
  const imgW = img.naturalWidth || img.width;
  const imgH = img.naturalHeight || img.height;
  if (imgW <= 0 || imgH <= 0) return;

  const scale = Math.max(width / imgW, height / imgH);
  const drawW = imgW * scale;
  const drawH = imgH * scale;
  const offsetX = (width - drawW) / 2;
  const offsetY = (height - drawH) / 2;

  ctx.drawImage(img, offsetX, offsetY, drawW, drawH);
}

function hexToRgba(hex: string, alpha: number): string {
  const clean = hex.replace('#', '').trim();
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((c) => c + c)
          .join('')
      : clean;
  if (!/^[0-9a-fA-F]{6}$/.test(full)) {
    return `rgba(90, 74, 58, ${alpha})`;
  }
  const r = Number.parseInt(full.slice(0, 2), 16);
  const g = Number.parseInt(full.slice(2, 4), 16);
  const b = Number.parseInt(full.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${clamp(alpha, 0, 1)})`;
}

function isDarkHex(hex: string): boolean {
  const clean = hex.replace('#', '').trim();
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((c) => c + c)
          .join('')
      : clean;
  if (!/^[0-9a-fA-F]{6}$/.test(full)) return false;
  const r = Number.parseInt(full.slice(0, 2), 16) / 255;
  const g = Number.parseInt(full.slice(2, 4), 16) / 255;
  const b = Number.parseInt(full.slice(4, 6), 16) / 255;
  const luma = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  return luma < 0.48;
}

function isDarkBackground(bg: BackgroundItem | null): boolean {
  if (!bg) return false;
  if (bg.solidColor) return isDarkHex(bg.solidColor);
  if (bg.gradientStops?.colors.length) {
    return isDarkHex(bg.gradientStops.colors[0]);
  }
  return false;
}

function drawCssAngleGradient(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  angleDeg: number,
  colors: string[],
): void {
  const palette = colors.length > 0 ? colors : ['#f4ece0', '#e7dbc9'];
  if (palette.length === 1) {
    ctx.fillStyle = palette[0];
    ctx.fillRect(0, 0, width, height);
    return;
  }

  // CSS gradient angle: 0deg points upward, 90deg points right.
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  const cx = width / 2;
  const cy = height / 2;
  const halfLen = (Math.abs(width * Math.cos(rad)) + Math.abs(height * Math.sin(rad))) / 2;

  const x0 = cx - Math.cos(rad) * halfLen;
  const y0 = cy - Math.sin(rad) * halfLen;
  const x1 = cx + Math.cos(rad) * halfLen;
  const y1 = cy + Math.sin(rad) * halfLen;

  const grad = ctx.createLinearGradient(x0, y0, x1, y1);
  palette.forEach((color, idx) => {
    const stop = palette.length === 1 ? 0 : idx / (palette.length - 1);
    grad.addColorStop(stop, color);
  });

  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, width, height);
}

function drawBaseFill(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  bg: BackgroundItem | null,
  fallbackBase: string,
): void {
  if (bg?.gradientStops && bg.gradientStops.colors.length >= 2) {
    drawCssAngleGradient(ctx, width, height, bg.gradientStops.angle, bg.gradientStops.colors);
    return;
  }
  ctx.fillStyle = bg?.solidColor ?? fallbackBase;
  ctx.fillRect(0, 0, width, height);
}

function drawParchment(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  bg: BackgroundItem | null,
): void {
  drawBaseFill(ctx, width, height, bg, '#f3ecde');

  // Subtle organic tonal warmth clouds
  const washes = [
    { x: 0.18, y: 0.16, r: 0.56, color: 'rgba(218, 198, 166, 0.22)' },
    { x: 0.84, y: 0.82, r: 0.62, color: 'rgba(205, 182, 148, 0.24)' },
    { x: 0.5, y: 0.48, r: 0.48, color: 'rgba(255, 251, 243, 0.28)' },
  ];
  for (const wash of washes) {
    const g = ctx.createRadialGradient(
      width * wash.x,
      height * wash.y,
      0,
      width * wash.x,
      height * wash.y,
      Math.max(width, height) * wash.r,
    );
    g.addColorStop(0, wash.color);
    g.addColorStop(1, 'rgba(243, 236, 222, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, width, height);
  }

  // Gentle edge vignette like deckle cotton paper
  const vig = ctx.createRadialGradient(
    width / 2,
    height / 2,
    Math.min(width, height) * 0.28,
    width / 2,
    height / 2,
    Math.max(width, height) * 0.72,
  );
  vig.addColorStop(0, 'rgba(120, 96, 68, 0)');
  vig.addColorStop(1, 'rgba(112, 88, 60, 0.11)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, width, height);

  // Sparse organic cotton fibers
  ctx.save();
  ctx.strokeStyle = hexToRgba(bg?.patternColor ?? '#8b7355', 0.08);
  ctx.lineWidth = Math.max(0.6, width * 0.0012);
  let seed = 4219;
  const rand = (): number => {
    seed = (Math.imul(seed, 48271) % 2147483647) >>> 0;
    return seed / 2147483647;
  };
  for (let i = 0; i < 65; i += 1) {
    const x = rand() * width;
    const y = rand() * height;
    const len = width * (0.006 + rand() * 0.012);
    const angle = rand() * Math.PI;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(
      x + Math.cos(angle + 0.4) * len * 0.5,
      y + Math.sin(angle + 0.4) * len * 0.5,
      x + Math.cos(angle) * len,
      y + Math.sin(angle) * len,
    );
    ctx.stroke();
  }
  ctx.restore();

  overlayPaperGrain(ctx, width, height, 0.065);
}

function drawLinen(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  bg: BackgroundItem | null,
): void {
  drawBaseFill(ctx, width, height, bg, '#eee9df');
  const thread = bg?.patternColor ?? '#9e9280';
  const step = Math.max(4, Math.round(width * 0.0075));

  ctx.save();
  ctx.lineWidth = Math.max(0.5, step * 0.14);

  // Horizontal weft threads
  for (let y = 0; y < height; y += step) {
    const shade = (y / step) % 2 === 0 ? 0.085 : 0.045;
    ctx.strokeStyle = hexToRgba(thread, shade);
    ctx.beginPath();
    ctx.moveTo(0, y + 0.5);
    ctx.lineTo(width, y + 0.5);
    ctx.stroke();
  }

  // Vertical warp threads
  for (let x = 0; x < width; x += step) {
    const shade = (x / step) % 2 === 0 ? 0.07 : 0.038;
    ctx.strokeStyle = hexToRgba(thread, shade);
    ctx.beginPath();
    ctx.moveTo(x + 0.5, 0);
    ctx.lineTo(x + 0.5, height);
    ctx.stroke();
  }
  ctx.restore();

  const sheen = ctx.createLinearGradient(0, 0, width, height);
  sheen.addColorStop(0, 'rgba(255, 253, 248, 0.22)');
  sheen.addColorStop(0.5, 'rgba(255, 253, 248, 0)');
  sheen.addColorStop(1, 'rgba(110, 96, 78, 0.09)');
  ctx.fillStyle = sheen;
  ctx.fillRect(0, 0, width, height);

  overlayPaperGrain(ctx, width, height, 0.045);
}

function drawWatercolor(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  bg: BackgroundItem | null,
  variant: 'warm' | 'sage' | 'dusk',
): void {
  const palettes: Record<
    'warm' | 'sage' | 'dusk',
    { base: string; blooms: Array<{ x: number; y: number; r: number; color: string }> }
  > = {
    warm: {
      base: '#faf4ec',
      blooms: [
        { x: 0.16, y: 0.18, r: 0.55, color: 'rgba(232, 180, 152, 0.42)' },
        { x: 0.86, y: 0.22, r: 0.48, color: 'rgba(241, 206, 156, 0.36)' },
        { x: 0.78, y: 0.84, r: 0.58, color: 'rgba(218, 156, 144, 0.35)' },
        { x: 0.24, y: 0.8, r: 0.46, color: 'rgba(236, 198, 168, 0.30)' },
        { x: 0.5, y: 0.5, r: 0.42, color: 'rgba(255, 252, 246, 0.52)' },
      ],
    },
    sage: {
      base: '#f4f6f1',
      blooms: [
        { x: 0.14, y: 0.2, r: 0.56, color: 'rgba(170, 194, 173, 0.42)' },
        { x: 0.85, y: 0.16, r: 0.44, color: 'rgba(198, 210, 182, 0.38)' },
        { x: 0.82, y: 0.82, r: 0.58, color: 'rgba(148, 176, 159, 0.36)' },
        { x: 0.2, y: 0.84, r: 0.5, color: 'rgba(215, 208, 186, 0.34)' },
        { x: 0.5, y: 0.5, r: 0.4, color: 'rgba(250, 252, 248, 0.48)' },
      ],
    },
    dusk: {
      base: '#f2eff4',
      blooms: [
        { x: 0.18, y: 0.16, r: 0.56, color: 'rgba(178, 186, 212, 0.44)' },
        { x: 0.86, y: 0.24, r: 0.52, color: 'rgba(222, 186, 190, 0.38)' },
        { x: 0.76, y: 0.84, r: 0.54, color: 'rgba(170, 162, 198, 0.34)' },
        { x: 0.22, y: 0.78, r: 0.5, color: 'rgba(232, 204, 188, 0.36)' },
        { x: 0.5, y: 0.48, r: 0.42, color: 'rgba(250, 248, 252, 0.46)' },
      ],
    },
  };

  const spec = palettes[variant];
  drawBaseFill(ctx, width, height, bg, spec.base);

  const maxDim = Math.max(width, height);
  for (const bloom of spec.blooms) {
    const cx = width * bloom.x;
    const cy = height * bloom.y;
    const r = maxDim * bloom.r;
    const g = ctx.createRadialGradient(cx, cy, r * 0.08, cx, cy, r);
    g.addColorStop(0, bloom.color);
    g.addColorStop(0.65, bloom.color.replace(/[\d.]+\)$/, (m) => `${Number.parseFloat(m) * 0.4})`));
    g.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, width, height);
  }

  overlayPaperGrain(ctx, width, height, 0.06);
}

function drawRuledDiary(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  bg: BackgroundItem | null,
): void {
  drawBaseFill(ctx, width, height, bg, '#faf5ea');

  // Soft left gutter shadow simulating an open diary page
  const gutter = ctx.createLinearGradient(0, 0, width * 0.09, 0);
  gutter.addColorStop(0, 'rgba(92, 74, 52, 0.14)');
  gutter.addColorStop(1, 'rgba(92, 74, 52, 0)');
  ctx.fillStyle = gutter;
  ctx.fillRect(0, 0, width * 0.09, height);

  const lineColor = bg?.patternColor ?? '#8da4b8';
  const topStart = height * 0.115;
  const bottomEnd = height * 0.91;
  const lineGap = Math.max(24, height * 0.056);

  ctx.save();
  ctx.strokeStyle = hexToRgba(lineColor, 0.34);
  ctx.lineWidth = Math.max(0.8, width * 0.0014);

  for (let y = topStart; y <= bottomEnd; y += lineGap) {
    ctx.beginPath();
    ctx.moveTo(width * 0.05, y);
    ctx.lineTo(width * 0.95, y);
    ctx.stroke();
  }

  // Classic header double rule
  ctx.strokeStyle = hexToRgba('#b86a5e', 0.36);
  ctx.lineWidth = Math.max(0.9, width * 0.0015);
  const headerY = topStart - lineGap * 0.55;
  if (headerY > height * 0.05) {
    ctx.beginPath();
    ctx.moveTo(width * 0.05, headerY);
    ctx.lineTo(width * 0.95, headerY);
    ctx.stroke();
  }

  // Left vertical margin rule
  const marginX = width * 0.105;
  ctx.strokeStyle = hexToRgba('#b86a5e', 0.3);
  ctx.beginPath();
  ctx.moveTo(marginX, height * 0.045);
  ctx.lineTo(marginX, height * 0.955);
  ctx.stroke();
  ctx.restore();

  overlayPaperGrain(ctx, width, height, 0.048);
}

function drawVintageGrid(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  bg: BackgroundItem | null,
): void {
  drawBaseFill(ctx, width, height, bg, '#f3ebda');
  const lineColor = bg?.patternColor ?? '#9c8a6e';
  const cell = Math.max(12, Math.round(width * 0.028));

  ctx.save();
  let col = 0;
  for (let x = 0; x <= width; x += cell) {
    const isMajor = col % 4 === 0;
    ctx.strokeStyle = hexToRgba(lineColor, isMajor ? 0.22 : 0.11);
    ctx.lineWidth = isMajor ? Math.max(0.9, width * 0.0014) : Math.max(0.5, width * 0.0009);
    ctx.beginPath();
    ctx.moveTo(x + 0.5, 0);
    ctx.lineTo(x + 0.5, height);
    ctx.stroke();
    col += 1;
  }

  let row = 0;
  for (let y = 0; y <= height; y += cell) {
    const isMajor = row % 4 === 0;
    ctx.strokeStyle = hexToRgba(lineColor, isMajor ? 0.22 : 0.11);
    ctx.lineWidth = isMajor ? Math.max(0.9, width * 0.0014) : Math.max(0.5, width * 0.0009);
    ctx.beginPath();
    ctx.moveTo(0, y + 0.5);
    ctx.lineTo(width, y + 0.5);
    ctx.stroke();
    row += 1;
  }

  // Quiet editorial perimeter hairline
  const inset = Math.round(width * 0.055);
  ctx.strokeStyle = hexToRgba(lineColor, 0.34);
  ctx.lineWidth = Math.max(1, width * 0.0016);
  ctx.strokeRect(inset, inset, width - inset * 2, height - inset * 2);
  ctx.restore();

  overlayPaperGrain(ctx, width, height, 0.055);
}

function drawInkFrame(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  bg: BackgroundItem | null,
): void {
  drawBaseFill(ctx, width, height, bg, '#faf6ee');
  const darkBase = isDarkBackground(bg);
  const strokeColor = bg?.patternColor ?? (darkBase ? '#dfc084' : '#6c5a46');

  const outer = Math.round(width * 0.05);
  const inner = Math.round(width * 0.068);
  const corner = Math.round(width * 0.022);

  ctx.save();
  ctx.strokeStyle = hexToRgba(strokeColor, darkBase ? 0.48 : 0.38);
  ctx.lineWidth = Math.max(1.1, width * 0.002);
  ctx.strokeRect(outer, outer, width - outer * 2, height - outer * 2);

  ctx.strokeStyle = hexToRgba(strokeColor, darkBase ? 0.26 : 0.22);
  ctx.lineWidth = Math.max(0.8, width * 0.0012);
  ctx.strokeRect(inner, inner, width - inner * 2, height - inner * 2);

  // Small mitered diamond ornaments at corners
  const corners = [
    [inner, inner],
    [width - inner, inner],
    [inner, height - inner],
    [width - inner, height - inner],
  ];
  const r = Math.max(3, corner * 0.28);
  ctx.fillStyle = hexToRgba(strokeColor, darkBase ? 0.52 : 0.42);
  for (const [cx, cy] of corners) {
    ctx.beginPath();
    ctx.moveTo(cx, cy - r);
    ctx.lineTo(cx + r, cy);
    ctx.lineTo(cx, cy + r);
    ctx.lineTo(cx - r, cy);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();

  overlayPaperGrain(ctx, width, height, 0.045);
}

function drawLotusMotif(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  scale: number,
  color: string,
  flipVertical: boolean,
): void {
  ctx.save();
  ctx.translate(cx, cy);
  if (flipVertical) ctx.scale(1, -1);
  ctx.strokeStyle = color;
  ctx.lineWidth = Math.max(0.9, scale * 0.036);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  // Center petal
  ctx.beginPath();
  ctx.moveTo(0, -scale * 0.52);
  ctx.bezierCurveTo(scale * 0.22, -scale * 0.25, scale * 0.2, scale * 0.08, 0, scale * 0.24);
  ctx.bezierCurveTo(-scale * 0.2, scale * 0.08, -scale * 0.22, -scale * 0.25, 0, -scale * 0.52);
  ctx.stroke();

  // Inner side petals
  for (const dir of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(0, scale * 0.24);
    ctx.bezierCurveTo(
      dir * scale * 0.28,
      scale * 0.14,
      dir * scale * 0.46,
      -scale * 0.12,
      dir * scale * 0.34,
      -scale * 0.38,
    );
    ctx.bezierCurveTo(
      dir * scale * 0.18,
      -scale * 0.24,
      dir * scale * 0.1,
      -scale * 0.02,
      0,
      scale * 0.24,
    );
    ctx.stroke();
  }

  // Outer side petals
  for (const dir of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(0, scale * 0.24);
    ctx.bezierCurveTo(
      dir * scale * 0.4,
      scale * 0.26,
      dir * scale * 0.72,
      scale * 0.04,
      dir * scale * 0.64,
      -scale * 0.16,
    );
    ctx.bezierCurveTo(
      dir * scale * 0.42,
      -scale * 0.12,
      dir * scale * 0.24,
      scale * 0.04,
      0,
      scale * 0.24,
    );
    ctx.stroke();
  }

  // Small center stem dot
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(0, scale * 0.34, Math.max(1.5, scale * 0.055), 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

function drawLotusBorder(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  bg: BackgroundItem | null,
): void {
  drawBaseFill(ctx, width, height, bg, '#faf4ea');
  const darkBase = isDarkBackground(bg);
  const accent = bg?.patternColor ?? (darkBase ? '#e4c284' : '#9c6244');
  const inset = Math.round(width * 0.06);
  const motifScale = width * 0.068;

  ctx.save();
  // Subtle halo behind top and bottom
  const topGlow = ctx.createRadialGradient(
    width / 2,
    height * 0.09,
    0,
    width / 2,
    height * 0.09,
    width * 0.42,
  );
  topGlow.addColorStop(0, hexToRgba(accent, darkBase ? 0.14 : 0.09));
  topGlow.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = topGlow;
  ctx.fillRect(0, 0, width, height);

  // Fine perimeter line broken softly around the lotus emblems
  ctx.strokeStyle = hexToRgba(accent, darkBase ? 0.45 : 0.34);
  ctx.lineWidth = Math.max(1, width * 0.0016);
  ctx.strokeRect(inset, inset, width - inset * 2, height - inset * 2);

  const lineStroke = hexToRgba(accent, darkBase ? 0.62 : 0.48);
  const gapHalf = motifScale * 0.92;
  const topY = inset + Math.round(width * 0.036);
  const bottomY = height - inset - Math.round(width * 0.036);

  ctx.strokeStyle = hexToRgba(accent, darkBase ? 0.32 : 0.26);
  ctx.lineWidth = Math.max(0.8, width * 0.0012);
  for (const y of [topY, bottomY]) {
    ctx.beginPath();
    ctx.moveTo(inset + width * 0.04, y);
    ctx.lineTo(width / 2 - gapHalf, y);
    ctx.moveTo(width / 2 + gapHalf, y);
    ctx.lineTo(width - inset - width * 0.04, y);
    ctx.stroke();
  }

  drawLotusMotif(ctx, width / 2, topY, motifScale, lineStroke, false);
  drawLotusMotif(ctx, width / 2, bottomY, motifScale, lineStroke, true);
  ctx.restore();

  overlayPaperGrain(ctx, width, height, 0.05);
}

function drawDiyaGlow(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  bg: BackgroundItem | null,
): void {
  if (bg?.gradientStops && bg.gradientStops.colors.length >= 2) {
    drawCssAngleGradient(ctx, width, height, bg.gradientStops.angle, bg.gradientStops.colors);
  } else {
    drawCssAngleGradient(ctx, width, height, 180, ['#2a1814', '#4a251b', '#22120e']);
  }

  const glowColor = bg?.patternColor ?? '#f2be6b';
  const maxDim = Math.max(width, height);

  // Warm ambient lantern bloom rising from lower center
  const outerBloom = ctx.createRadialGradient(
    width * 0.5,
    height * 0.88,
    0,
    width * 0.5,
    height * 0.82,
    maxDim * 0.68,
  );
  outerBloom.addColorStop(0, hexToRgba(glowColor, 0.42));
  outerBloom.addColorStop(0.35, hexToRgba(glowColor, 0.18));
  outerBloom.addColorStop(0.75, hexToRgba(glowColor, 0.04));
  outerBloom.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = outerBloom;
  ctx.fillRect(0, 0, width, height);

  const innerCore = ctx.createRadialGradient(
    width * 0.5,
    height * 0.91,
    0,
    width * 0.5,
    height * 0.91,
    maxDim * 0.18,
  );
  innerCore.addColorStop(0, 'rgba(255, 240, 198, 0.48)');
  innerCore.addColorStop(0.55, hexToRgba(glowColor, 0.16));
  innerCore.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = innerCore;
  ctx.fillRect(0, 0, width, height);

  // Soft bokeh specks of warm amber dust
  ctx.save();
  let seed = 8801;
  const rand = (): number => {
    seed = (Math.imul(seed, 48271) % 2147483647) >>> 0;
    return seed / 2147483647;
  };
  for (let i = 0; i < 24; i += 1) {
    const bx = width * (0.1 + rand() * 0.8);
    const by = height * (0.12 + rand() * 0.78);
    const br = width * (0.002 + rand() * 0.007);
    const alpha = 0.08 + rand() * 0.18;
    ctx.fillStyle = hexToRgba(glowColor, alpha);
    ctx.beginPath();
    ctx.arc(bx, by, br, 0, Math.PI * 2);
    ctx.fill();
  }

  // Subtle double hairline brass frame
  const inset = Math.round(width * 0.056);
  ctx.strokeStyle = hexToRgba(glowColor, 0.3);
  ctx.lineWidth = Math.max(1, width * 0.0015);
  ctx.strokeRect(inset, inset, width - inset * 2, height - inset * 2);
  ctx.restore();

  overlayPaperGrain(ctx, width, height, 0.045);
}

function drawMandalaQuarter(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number,
  color: string,
): void {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.strokeStyle = color;
  ctx.fillStyle = color;

  const rings = [0.36, 0.56, 0.76, 0.94, 1.0];
  for (let i = 0; i < rings.length; i += 1) {
    ctx.lineWidth = i % 2 === 0 ? Math.max(0.9, radius * 0.008) : Math.max(0.6, radius * 0.005);
    ctx.beginPath();
    ctx.arc(0, 0, radius * rings[i], 0, Math.PI * 2);
    ctx.stroke();
  }

  const petalCount = 16;
  ctx.lineWidth = Math.max(0.7, radius * 0.006);
  for (let i = 0; i < petalCount; i += 1) {
    const a = (i / petalCount) * Math.PI * 2;
    ctx.save();
    ctx.rotate(a);

    // Outer scalloped petal arch
    ctx.beginPath();
    ctx.moveTo(radius * 0.56, 0);
    ctx.quadraticCurveTo(radius * 0.74, radius * 0.14, radius * 0.94, 0);
    ctx.quadraticCurveTo(radius * 0.74, -radius * 0.14, radius * 0.56, 0);
    ctx.stroke();

    // Inner pointed petal
    ctx.beginPath();
    ctx.moveTo(radius * 0.36, 0);
    ctx.quadraticCurveTo(radius * 0.46, radius * 0.075, radius * 0.56, 0);
    ctx.quadraticCurveTo(radius * 0.46, -radius * 0.075, radius * 0.36, 0);
    ctx.stroke();

    // Tip bead
    ctx.beginPath();
    ctx.arc(radius * 1.045, 0, Math.max(1.2, radius * 0.015), 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  ctx.restore();
}

function drawMandalaCorner(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  bg: BackgroundItem | null,
): void {
  drawBaseFill(ctx, width, height, bg, '#f8f2e7');
  const darkBase = isDarkBackground(bg);
  const strokeHex = bg?.patternColor ?? (darkBase ? '#e4c58a' : '#8f5d3e');
  const radius = Math.min(width, height) * 0.31;

  ctx.save();
  drawMandalaQuarter(
    ctx,
    0,
    0,
    radius,
    hexToRgba(strokeHex, darkBase ? 0.24 : 0.2),
  );
  drawMandalaQuarter(
    ctx,
    width,
    height,
    radius,
    hexToRgba(strokeHex, darkBase ? 0.24 : 0.2),
  );

  // Subtle inset frame line
  const inset = Math.round(width * 0.052);
  ctx.strokeStyle = hexToRgba(strokeHex, darkBase ? 0.28 : 0.22);
  ctx.lineWidth = Math.max(0.9, width * 0.0014);
  ctx.strokeRect(inset, inset, width - inset * 2, height - inset * 2);
  ctx.restore();

  overlayPaperGrain(ctx, width, height, 0.05);
}

function drawPatternBackground(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  pattern: BackgroundPattern | undefined,
  bg: BackgroundItem | null,
): void {
  switch (pattern) {
    case 'parchment':
      drawParchment(ctx, width, height, bg);
      break;
    case 'linen':
      drawLinen(ctx, width, height, bg);
      break;
    case 'watercolor-warm':
      drawWatercolor(ctx, width, height, bg, 'warm');
      break;
    case 'watercolor-sage':
      drawWatercolor(ctx, width, height, bg, 'sage');
      break;
    case 'watercolor-dusk':
      drawWatercolor(ctx, width, height, bg, 'dusk');
      break;
    case 'ruled':
      drawRuledDiary(ctx, width, height, bg);
      break;
    case 'vintage-grid':
      drawVintageGrid(ctx, width, height, bg);
      break;
    case 'ink-frame':
      drawInkFrame(ctx, width, height, bg);
      break;
    case 'lotus-border':
      drawLotusBorder(ctx, width, height, bg);
      break;
    case 'diya-glow':
      drawDiyaGlow(ctx, width, height, bg);
      break;
    case 'mandala-corner':
      drawMandalaCorner(ctx, width, height, bg);
      break;
    default:
      drawParchment(ctx, width, height, bg);
      break;
  }
}

interface ParsedShadow {
  offsetX: number;
  offsetY: number;
  blur: number;
  color: string;
}

function parseShadow(shadow: string): ParsedShadow | null {
  const trimmed = shadow.trim();
  if (!trimmed || trimmed === 'none') return null;

  const match = trimmed.match(
    /^(-?\d+(?:\.\d+)?)px\s+(-?\d+(?:\.\d+)?)px\s+(\d+(?:\.\d+)?)px\s+(.+)$/,
  );
  if (!match) return null;

  return {
    offsetX: Number.parseFloat(match[1]),
    offsetY: Number.parseFloat(match[2]),
    blur: Number.parseFloat(match[3]),
    color: match[4].trim(),
  };
}

export async function renderCardToCanvas(
  canvas: HTMLCanvasElement,
  state: QuoteCardState,
  background: BackgroundItem | null,
  options: RenderCardOptions = {},
): Promise<void> {
  const targetWidth = options.targetWidth ?? 1080;
  const dpr = clamp(options.devicePixelRatio ?? 1, 1, 3);
  const { width, height } = getCanvasDimensions(state.aspectRatio, targetWidth);

  const pixelWidth = Math.round(width * dpr);
  const pixelHeight = Math.round(height * dpr);
  if (canvas.width !== pixelWidth || canvas.height !== pixelHeight) {
    canvas.width = pixelWidth;
    canvas.height = pixelHeight;
  }

  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Unable to acquire 2D canvas context');
  }

  const font = getFontById(state.fontId);
  const textColor = getTextColorById(state.textColorId);

  // Load font and background image in parallel before painting.
  const imageSrc =
    state.backgroundKind === 'upload'
      ? options.uploadedImageUrl ?? null
      : background?.kind === 'photo'
        ? background.src ?? null
        : null;

  const [, loadedImg] = await Promise.all([
    ensureFontLoaded(font),
    imageSrc
      ? loadImage(imageSrc).catch((err) => {
          console.warn('Could not render background image; using fallback:', err);
          return null;
        })
      : Promise.resolve(null),
  ]);

  ctx.save();
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, width, height);

  // 1. Background layer
  const drawContrastFallback = (bgItem: BackgroundItem | null): void => {
    if (textColor.isDarkText) {
      drawParchment(ctx, width, height, bgItem);
    } else {
      ctx.fillStyle = '#26211c';
      ctx.fillRect(0, 0, width, height);
      overlayPaperGrain(ctx, width, height, 0.045);
    }
  };

  if (loadedImg) {
    drawCoverImage(ctx, loadedImg, width, height);
  } else if (state.backgroundKind === 'upload') {
    drawContrastFallback(null);
  } else if (background) {
    switch (background.kind) {
      case 'gradient':
        if (background.gradientStops) {
          drawCssAngleGradient(
            ctx,
            width,
            height,
            background.gradientStops.angle,
            background.gradientStops.colors,
          );
        } else {
          drawParchment(ctx, width, height, background);
        }
        overlayPaperGrain(ctx, width, height, 0.032);
        break;
      case 'solid':
        ctx.fillStyle = background.solidColor ?? '#f3ecde';
        ctx.fillRect(0, 0, width, height);
        overlayPaperGrain(ctx, width, height, 0.042);
        break;
      case 'paper-svg':
      case 'diary-svg':
      case 'devotional-svg':
        drawPatternBackground(ctx, width, height, background.pattern, background);
        break;
      case 'photo':
        // Photo failed to load — match fallback luminance to text color so ink stays legible offline.
        drawContrastFallback(background);
        break;
    }
  } else {
    drawContrastFallback(null);
  }

  // 2. Readability scrim layer honoring dark vs. light ink
  const dim = clamp(state.dim, 0, 0.85);
  if (dim > 0) {
    ctx.fillStyle = textColor.isDarkText
      ? `rgba(252, 248, 240, ${dim})`
      : `rgba(18, 14, 11, ${dim})`;
    ctx.fillRect(0, 0, width, height);

    const isPhotoBackground =
      loadedImg !== null &&
      (state.backgroundKind === 'upload' || background?.kind === 'photo');

    if (isPhotoBackground && !textColor.isDarkText) {
      const edgeAlpha = clamp(0.1 + dim * 0.34, 0.12, 0.34);
      if (state.alignV === 'bottom') {
        const bottomVignette = ctx.createLinearGradient(0, height * 0.36, 0, height);
        bottomVignette.addColorStop(0, 'rgba(14, 10, 8, 0)');
        bottomVignette.addColorStop(0.55, `rgba(14, 10, 8, ${(edgeAlpha * 0.38).toFixed(3)})`);
        bottomVignette.addColorStop(1, `rgba(14, 10, 8, ${edgeAlpha.toFixed(3)})`);
        ctx.fillStyle = bottomVignette;
        ctx.fillRect(0, 0, width, height);
      } else if (state.alignV === 'top') {
        const topVignette = ctx.createLinearGradient(0, 0, 0, height * 0.64);
        topVignette.addColorStop(0, `rgba(14, 10, 8, ${edgeAlpha.toFixed(3)})`);
        topVignette.addColorStop(0.45, `rgba(14, 10, 8, ${(edgeAlpha * 0.38).toFixed(3)})`);
        topVignette.addColorStop(1, 'rgba(14, 10, 8, 0)');
        ctx.fillStyle = topVignette;
        ctx.fillRect(0, 0, width, height);
      } else {
        const softVignette = ctx.createLinearGradient(0, 0, 0, height);
        const softEdge = (edgeAlpha * 0.55).toFixed(3);
        const softMid = (edgeAlpha * 0.18).toFixed(3);
        softVignette.addColorStop(0, `rgba(14, 10, 8, ${softEdge})`);
        softVignette.addColorStop(0.5, `rgba(14, 10, 8, ${softMid})`);
        softVignette.addColorStop(1, `rgba(14, 10, 8, ${softEdge})`);
        ctx.fillStyle = softVignette;
        ctx.fillRect(0, 0, width, height);
      }
    }
  }

  // 3. Text & optional signature layer
  const isEmpty = state.text.trim().length === 0;
  const displayText = isEmpty ? DEFAULT_QUOTE_SAMPLE : state.text;
  const cleanSignature = options.signature?.trim() ?? '';
  const hasSignature = state.showSignature && cleanSignature.length > 0;

  const padX = Math.round(width * 0.095);
  const padY = Math.round(height * 0.11);
  const safeWidth = width - padX * 2;
  const safeHeight = height - padY * 2;

  const fit = autoFitCardText(
    ctx,
    displayText,
    safeWidth,
    safeHeight,
    font,
    state.fontScale,
    hasSignature,
  );

  // Resolve vertical anchor inside [padY, height - padY]
  let blockTop: number;
  if (state.alignV === 'top') {
    blockTop = padY;
  } else if (state.alignV === 'bottom') {
    blockTop = padY + Math.max(0, safeHeight - fit.blockHeight);
  } else {
    blockTop = padY + Math.max(0, (safeHeight - fit.blockHeight) / 2);
  }

  // Resolve horizontal anchor inside [padX, width - padX]
  let anchorX: number;
  if (state.alignH === 'left') {
    anchorX = padX;
    ctx.textAlign = 'left';
  } else if (state.alignH === 'right') {
    anchorX = width - padX;
    ctx.textAlign = 'right';
  } else {
    anchorX = width / 2;
    ctx.textAlign = 'center';
  }

  const parsedShadow = parseShadow(textColor.shadow);
  const shadowScale = width / 1080;

  ctx.textBaseline = 'top';
  ctx.fillStyle = textColor.hex;
  ctx.font = `${font.weight} ${fit.fontSize}px ${font.cssFamily}`;

  ctx.save();
  ctx.globalAlpha = isEmpty ? 0.54 : 1;

  if (parsedShadow && !isEmpty) {
    ctx.shadowOffsetX = parsedShadow.offsetX * shadowScale;
    ctx.shadowOffsetY = parsedShadow.offsetY * shadowScale;
    ctx.shadowBlur = parsedShadow.blur * shadowScale;
    ctx.shadowColor = parsedShadow.color;
  }

  // Center glyph box inside each lineHeight band so Devanagari matras have even air above and below.
  const lineTopOffset = (fit.lineHeightPx - fit.fontSize) * 0.48;
  const firstLineY = blockTop + fit.topBuffer;

  fit.lines.forEach((line, index) => {
    if (line.length === 0) return;
    const y = firstLineY + index * fit.lineHeightPx + lineTopOffset;
    ctx.fillText(line, anchorX, y);
  });

  if (hasSignature) {
    const signatureText = `— ${cleanSignature}`;
    const sigY =
      firstLineY + Math.max(1, fit.lines.length) * fit.lineHeightPx + fit.signatureGap;
    const baseSigAlpha = textColor.isDarkText ? 0.82 : 0.9;
    ctx.globalAlpha = isEmpty ? baseSigAlpha * 0.65 : baseSigAlpha;
    if (!textColor.isDarkText) {
      ctx.shadowOffsetX = 0;
      ctx.shadowOffsetY = 2.5 * shadowScale;
      ctx.shadowBlur = 18 * shadowScale;
      ctx.shadowColor = 'rgba(12, 9, 6, 0.72)';
    }
    ctx.font = `500 ${fit.signatureSize}px ${font.cssFamily}`;
    ctx.fillText(signatureText, anchorX, sigY);
  }

  ctx.restore();
  ctx.restore();
}

export async function exportCardBlob(
  state: QuoteCardState,
  background: BackgroundItem | null,
  uploadedImageUrl?: string | null,
  signature?: string,
): Promise<Blob> {
  const canvas = document.createElement('canvas');
  await renderCardToCanvas(canvas, state, background, {
    uploadedImageUrl,
    signature,
    targetWidth: 1080,
    devicePixelRatio: 1,
  });

  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (blob) {
          resolve(blob);
        } else {
          reject(new Error('Could not export card image as PNG.'));
        }
      },
      'image/png',
      1,
    );
  });
}

export async function renderThumbnailDataUrl(
  state: QuoteCardState,
  background: BackgroundItem | null,
  uploadedImageUrl?: string | null,
  signature?: string,
): Promise<string> {
  const canvas = document.createElement('canvas');
  await renderCardToCanvas(canvas, state, background, {
    uploadedImageUrl,
    signature,
    targetWidth: 240,
    devicePixelRatio: 1,
  });
  return canvas.toDataURL('image/jpeg', 0.72);
}

export function canShareFiles(): boolean {
  if (typeof navigator === 'undefined') return false;
  if (typeof navigator.share !== 'function' || typeof navigator.canShare !== 'function') {
    return false;
  }
  if (typeof File !== 'function') return false;
  try {
    const probe = new File([''], 'probe.png', { type: 'image/png' });
    return navigator.canShare({ files: [probe] });
  } catch (err) {
    console.warn('File sharing capability check failed:', err);
    return false;
  }
}

export function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  anchor.rel = 'noopener';
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  window.setTimeout(() => {
    URL.revokeObjectURL(url);
  }, 1500);
}

export async function shareOrDownloadCard(
  blob: Blob,
  filename: string,
  text?: string,
): Promise<'shared' | 'downloaded' | 'cancelled'> {
  const safeName = filename.endsWith('.png') ? filename : `${filename}.png`;

  if (canShareFiles()) {
    const file = new File([blob], safeName, { type: 'image/png' });
    const payload: ShareData = {
      files: [file],
      ...(text && text.trim().length > 0 ? { text: text.trim() } : {}),
    };

    try {
      if (navigator.canShare(payload)) {
        await navigator.share(payload);
        return 'shared';
      }
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        return 'cancelled';
      }
      console.warn('Native share failed; falling back to download:', err);
    }
  }

  downloadBlob(blob, safeName);
  return 'downloaded';
}
