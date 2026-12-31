/**
 * Colour contrast utilities (WCAG 2.2 AA).
 * Ensures any store colour chosen by an owner or in ?demo=1 stays readable
 * against white text (>= 4.5:1) by automatically darkening it when needed.
 */

interface RGB {
  r: number;
  g: number;
  b: number;
}

export function normalizeHex(hex: string, fallback = '#156D3F'): string {
  const cleaned = hex.trim().replace('#', '');
  if (/^[0-9a-fA-F]{3}$/.test(cleaned)) {
    return (
      '#' +
      cleaned
        .split('')
        .map((ch) => ch + ch)
        .join('')
        .toUpperCase()
    );
  }
  if (/^[0-9a-fA-F]{6}$/.test(cleaned)) {
    return '#' + cleaned.toUpperCase();
  }
  return fallback;
}

export function hexToRgb(hex: string): RGB {
  const normalized = normalizeHex(hex);
  const num = parseInt(normalized.slice(1), 16);
  return {
    r: (num >> 16) & 255,
    g: (num >> 8) & 255,
    b: num & 255,
  };
}

export function rgbToHex({ r, g, b }: RGB): string {
  const toHex = (value: number) =>
    Math.max(0, Math.min(255, Math.round(value)))
      .toString(16)
      .padStart(2, '0');
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`.toUpperCase();
}

function relativeLuminance({ r, g, b }: RGB): number {
  const srgb = [r, g, b].map((channel) => {
    const c = channel / 255;
    return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * srgb[0] + 0.7152 * srgb[1] + 0.0722 * srgb[2];
}

export function contrastRatio(hexA: string, hexB: string): number {
  const lumA = relativeLuminance(hexToRgb(hexA));
  const lumB = relativeLuminance(hexToRgb(hexB));
  const brightest = Math.max(lumA, lumB);
  const darkest = Math.min(lumA, lumB);
  return (brightest + 0.05) / (darkest + 0.05);
}

export function darkenHex(hex: string, factor: number): string {
  const { r, g, b } = hexToRgb(hex);
  return rgbToHex({
    r: r * (1 - factor),
    g: g * (1 - factor),
    b: b * (1 - factor),
  });
}

export function mixWithWhite(hex: string, whiteRatio: number): string {
  const { r, g, b } = hexToRgb(hex);
  return rgbToHex({
    r: r * (1 - whiteRatio) + 255 * whiteRatio,
    g: g * (1 - whiteRatio) + 255 * whiteRatio,
    b: b * (1 - whiteRatio) + 255 * whiteRatio,
  });
}

export interface AccessiblePalette {
  input: string;
  base: string;
  dark: string;
  soft: string;
  border: string;
  ink: string;
  wasDarkened: boolean;
  contrastOnWhite: number;
}

/**
 * Produces an accessible palette from any store hex colour.
 * Never returns an unreadable low-contrast primary colour.
 */
export function buildAccessiblePalette(inputHex: string): AccessiblePalette {
  const input = normalizeHex(inputHex);
  let base = input;
  let wasDarkened = false;

  // Iteratively darken until contrast against white (#FFFFFF) reaches >= 4.7:1
  let attempts = 0;
  while (contrastRatio(base, '#FFFFFF') < 4.7 && attempts < 20) {
    base = darkenHex(base, 0.1);
    wasDarkened = true;
    attempts += 1;
  }

  return {
    input,
    base,
    dark: darkenHex(base, 0.18),
    soft: mixWithWhite(base, 0.92),
    border: mixWithWhite(base, 0.72),
    ink: darkenHex(base, 0.12),
    wasDarkened,
    contrastOnWhite: Number(contrastRatio(base, '#FFFFFF').toFixed(2)),
  };
}
