import { colors } from '@/theme/colors';
import {
  contrastRatio,
  NORMAL_TEXT_MIN,
  UI_GRAPHICAL_MIN,
} from '@/theme/contrast-test-utils';

describe('theme color contrast (PW-005A-C2 / C3)', () => {
  it('keeps primaryForeground on primary for button labels', () => {
    expect(contrastRatio(colors.primaryForeground, colors.primary)).toBeCloseTo(5.159863, 5);
    expect(contrastRatio(colors.primaryForeground, colors.primary)).toBeGreaterThanOrEqual(
      NORMAL_TEXT_MIN,
    );
  });

  describe('mutedForeground secondary text on light surfaces', () => {
    const surfaces = {
      background: colors.background,
      card: colors.card,
      muted: colors.muted,
      secondary: colors.secondary,
      accent: colors.accent,
    } as const;

    for (const [name, bg] of Object.entries(surfaces)) {
      it(`meets ${NORMAL_TEXT_MIN}:1 on ${name}`, () => {
        expect(contrastRatio(colors.mutedForeground, bg)).toBeGreaterThanOrEqual(NORMAL_TEXT_MIN);
      });
    }
  });

  describe('primary as normal-size text on light surfaces', () => {
    const surfaces = {
      background: colors.background,
      card: colors.card,
      accent: colors.accent,
    } as const;

    for (const [name, bg] of Object.entries(surfaces)) {
      it(`meets ${NORMAL_TEXT_MIN}:1 on ${name}`, () => {
        expect(contrastRatio(colors.primary, bg)).toBeGreaterThanOrEqual(NORMAL_TEXT_MIN);
      });
    }
  });

  describe('destructive as normal-size text', () => {
    it(`meets ${NORMAL_TEXT_MIN}:1 on card`, () => {
      expect(contrastRatio(colors.destructive, colors.card)).toBeGreaterThanOrEqual(NORMAL_TEXT_MIN);
    });

    it(`meets ${NORMAL_TEXT_MIN}:1 on background`, () => {
      expect(contrastRatio(colors.destructive, colors.background)).toBeGreaterThanOrEqual(
        NORMAL_TEXT_MIN,
      );
    });
  });

  it('keeps primary visible as selected control chrome on card (3:1 UI)', () => {
    expect(contrastRatio(colors.primary, colors.card)).toBeGreaterThanOrEqual(UI_GRAPHICAL_MIN);
  });

  describe('focusRing keyboard indicators (PW-005A-E4)', () => {
    const surfaces = {
      background: colors.background,
      card: colors.card,
      muted: colors.muted,
      accent: colors.accent,
    } as const;

    for (const [name, bg] of Object.entries(surfaces)) {
      it(`focusRing meets ${UI_GRAPHICAL_MIN}:1 on ${name}`, () => {
        expect(contrastRatio(colors.focusRing, bg)).toBeGreaterThanOrEqual(UI_GRAPHICAL_MIN);
      });
    }

    it(`focusRingOnPrimary meets ${UI_GRAPHICAL_MIN}:1 on primary`, () => {
      expect(contrastRatio(colors.focusRingOnPrimary, colors.primary)).toBeGreaterThanOrEqual(
        UI_GRAPHICAL_MIN,
      );
    });
  });

  describe('controlBorder interactive outlines (PW-005A-C3 / C4)', () => {
    it(`meets ${UI_GRAPHICAL_MIN}:1 on card`, () => {
      expect(contrastRatio(colors.controlBorder, colors.card)).toBeGreaterThanOrEqual(
        UI_GRAPHICAL_MIN,
      );
    });

    it(`meets ${UI_GRAPHICAL_MIN}:1 on background`, () => {
      expect(contrastRatio(colors.controlBorder, colors.background)).toBeGreaterThanOrEqual(
        UI_GRAPHICAL_MIN,
      );
    });

    it('keeps calculable Switch thumb/track contrast for supplied props (PW-005A-C4/C5)', () => {
      expect(contrastRatio(colors.card, colors.controlBorder)).toBeCloseTo(3.324443, 5);
      expect(contrastRatio(colors.card, colors.primary)).toBeCloseTo(5.308865, 5);
      expect(contrastRatio(colors.card, colors.controlBorder)).toBeGreaterThanOrEqual(UI_GRAPHICAL_MIN);
      expect(contrastRatio(colors.card, colors.primary)).toBeGreaterThanOrEqual(UI_GRAPHICAL_MIN);
    });
  });

  describe('successForeground text on light surfaces', () => {
    const surfaces = {
      background: colors.background,
      card: colors.card,
      muted: colors.muted,
    } as const;

    for (const [name, bg] of Object.entries(surfaces)) {
      it(`meets ${NORMAL_TEXT_MIN}:1 on ${name}`, () => {
        expect(contrastRatio(colors.successForeground, bg)).toBeGreaterThanOrEqual(NORMAL_TEXT_MIN);
      });
    }
  });

  it('keeps success checkmark graphical contrast on success fill', () => {
    expect(contrastRatio(colors.primaryForeground, colors.success)).toBeGreaterThanOrEqual(
      UI_GRAPHICAL_MIN,
    );
  });

  it('meets important action label contrast on solid important fill', () => {
    expect(contrastRatio(colors.importantActionForeground, colors.important)).toBeGreaterThanOrEqual(
      NORMAL_TEXT_MIN,
    );
  });

  it('keeps packed row title contrast on muted without row opacity (PW-005A-C3)', () => {
    expect(contrastRatio(colors.mutedForeground, colors.muted)).toBeGreaterThanOrEqual(
      NORMAL_TEXT_MIN,
    );
  });
});