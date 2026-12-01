/** WCAG 2.x sRGB contrast — for Jest only (PW-005A-C2/C3/C4). */

function parseHex(hex: string): [number, number, number] {
  const normalized = hex.replace('#', '').trim();
  const hex6 = normalized.length === 3 ? normalized.split('').map((c) => c + c).join('') : normalized;
  return [0, 2, 4].map((i) => parseInt(hex6.slice(i, i + 2), 16) / 255) as [number, number, number];
}

function rgbToHex(rgb: [number, number, number]): string {
  return (
    '#' +
    rgb.map((channel) => Math.round(Math.min(255, Math.max(0, channel))).toString(16).padStart(2, '0')).join('')
  );
}

export function parseRgba(rgba: string): { rgb: [number, number, number]; alpha: number } {
  const match = rgba.match(/rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)(?:\s*,\s*([\d.]+))?\s*\)/);
  if (!match) {
    throw new Error(`Unsupported color: ${rgba}`);
  }
  return {
    rgb: [Number(match[1]), Number(match[2]), Number(match[3])],
    alpha: match[4] !== undefined ? Number(match[4]) : 1,
  };
}

/** Alpha-composites `rgba` onto an opaque sRGB hex background. */
export function compositeRgbaOnHex(backgroundHex: string, rgba: string): string {
  const background = parseHex(backgroundHex).map((c) => c * 255) as [number, number, number];
  const { rgb, alpha } = parseRgba(rgba);
  const blended = rgb.map((channel, index) => channel * alpha + background[index] * (1 - alpha)) as [
    number,
    number,
    number,
  ];
  return rgbToHex(blended);
}

/** Visible sRGB when foreground rgba is drawn on an opaque background (e.g. text opacity). */
export function compositeForegroundOnHex(backgroundHex: string, foregroundRgba: string): string {
  return compositeRgbaOnHex(backgroundHex, foregroundRgba);
}

function relativeLuminance(hex: string): number {
  const [r, g, b] = parseHex(hex).map((channel) =>
    channel <= 0.03928 ? channel / 12.92 : Math.pow((channel + 0.055) / 1.055, 2.4),
  );
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contrastRatio(foreground: string, background: string): number {
  const fg = relativeLuminance(foreground);
  const bg = relativeLuminance(background);
  const lighter = Math.max(fg, bg);
  const darker = Math.min(fg, bg);
  return (lighter + 0.05) / (darker + 0.05);
}

export const NORMAL_TEXT_MIN = 4.5;
export const UI_GRAPHICAL_MIN = 3;