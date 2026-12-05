import { colors } from '@/theme/colors';
import { contrastRatio, UI_GRAPHICAL_MIN } from '@/theme/contrast-test-utils';

/**
 * Production surfaces adjacent to `controlBorder` when used as a required control outline.
 * Traced in PW-005A-C4 — unselected interactive chrome uses `card`; not `accent`.
 */
const REQUIRED_CONTROL_BORDER_BACKGROUNDS = {
  card: colors.card,
  background: colors.background,
  /** Checkbox interior when unchecked (packing row). */
  packingCheckboxInterior: colors.card,
} as const;

describe('controlBorder production surfaces (PW-005A-C4)', () => {
  for (const [surface, background] of Object.entries(REQUIRED_CONTROL_BORDER_BACKGROUNDS)) {
    it(`meets ${UI_GRAPHICAL_MIN}:1 on ${surface}`, () => {
      expect(contrastRatio(colors.controlBorder, background)).toBeGreaterThanOrEqual(UI_GRAPHICAL_MIN);
    });
  }

  it('documents accent-only gap when boundary is judged against accent fill alone', () => {
    const onAccentOnly = contrastRatio(colors.controlBorder, colors.accent);
    expect(onAccentOnly).toBeLessThan(UI_GRAPHICAL_MIN);
  });

  it('retains approved token because no production consumer pairs unselected controlBorder with accent', () => {
    expect(colors.controlBorder).toBe('#8B8E87');
  });
});