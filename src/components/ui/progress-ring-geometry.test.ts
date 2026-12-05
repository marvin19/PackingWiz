import {
  clampProgressPercent,
  progressArcLength,
  progressRingStrokeGeometry,
  resolveProgressRingSize,
} from '@/components/ui/progress-ring-geometry';

describe('progress-ring geometry (PW-005A-D3A)', () => {
  const size = 58;
  const stroke = 6;
  const { radius, circumference } = progressRingStrokeGeometry(size, stroke);

  it('centers the stroke within the SVG bounds', () => {
    expect(progressRingStrokeGeometry(size, stroke)).toEqual({
      center: 29,
      radius: 26,
      circumference: expect.any(Number),
    });
    expect(radius).toBe((size - stroke) / 2);
    expect(circumference).toBeCloseTo(2 * Math.PI * radius, 5);
  });

  it('maps representative progress values to arc length', () => {
    expect(progressArcLength(circumference, 0)).toBe(0);
    expect(progressArcLength(circumference, 18)).toBeCloseTo(circumference * 0.18, 5);
    expect(progressArcLength(circumference, 25)).toBeCloseTo(circumference * 0.25, 5);
    expect(progressArcLength(circumference, 49)).toBeCloseTo(circumference * 0.49, 5);
    expect(progressArcLength(circumference, 50)).toBeCloseTo(circumference * 0.5, 5);
    expect(progressArcLength(circumference, 51)).toBeCloseTo(circumference * 0.51, 5);
    expect(progressArcLength(circumference, 75)).toBeCloseTo(circumference * 0.75, 5);
    expect(progressArcLength(circumference, 100)).toBeCloseTo(circumference, 5);
  });

  it('clamps raw percentages', () => {
    expect(clampProgressPercent(118)).toBe(100);
    expect(clampProgressPercent(-4)).toBe(0);
  });

  it('grows and shrinks with measured label content', () => {
    expect(resolveProgressRingSize(58, 6, 0, 0)).toBe(58);
    expect(resolveProgressRingSize(58, 6, 52, 20)).toBe(76);
    expect(resolveProgressRingSize(58, 6, 30, 24)).toBe(58);
  });
});