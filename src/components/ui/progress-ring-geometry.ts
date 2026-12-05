/** Determinate circular progress helpers (PW-005A-D3 / D3A). */

export function clampProgressPercent(value: number): number {
  return Math.min(100, Math.max(0, value));
}

/** SVG stroke metrics with centered circle and 12 o'clock start (after rotation). */
export function progressRingStrokeGeometry(size: number, stroke: number) {
  const center = size / 2;
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  return { center, radius, circumference };
}

/** Clockwise arc length for strokeDasharray / strokeDashoffset (0–100%). */
export function progressArcLength(circumference: number, clampedPercent: number): number {
  return (circumference * clampProgressPercent(clampedPercent)) / 100;
}

/** Diameter from default size and measured label box (supports Dynamic Type). */
export function resolveProgressRingSize(
  defaultSize: number,
  stroke: number,
  contentWidth: number,
  contentHeight: number,
): number {
  const contentMax = Math.max(contentWidth, contentHeight);
  if (contentMax <= 0) {
    return defaultSize;
  }
  const padding = stroke * 4;
  return Math.max(defaultSize, Math.ceil(contentMax + padding));
}