import { colors } from '@/theme/colors';
import {
  TRIP_HERO_BOTTOM_OVERLAY_HEIGHT_FRACTION,
  TRIP_HERO_BOTTOM_OVERLAY_RGBA,
  TRIP_HERO_IDENTITY_SCRIM_MIN_HEIGHT,
  TRIP_HERO_LIGHT_OVERLAY_RGBA,
  TRIP_HERO_MIN_HEIGHT,
  TRIP_HERO_WORST_CASE_UNDERLAY,
} from '@/features/trips/utils/trip-hero-overlay';
import {
  compositeRgbaOnHex,
  contrastRatio,
  NORMAL_TEXT_MIN,
  UI_GRAPHICAL_MIN,
} from '@/theme/contrast-test-utils';

/** Matches `upcoming-trip-card` type chip: `background` + alpha `E6` (~0.902). */
const HERO_TYPE_BADGE_BACKGROUND_RGBA = 'rgba(249, 248, 245, 0.902)';

function tripHeroTopBandBackground(underlayHex = TRIP_HERO_WORST_CASE_UNDERLAY): string {
  return compositeRgbaOnHex(underlayHex, TRIP_HERO_LIGHT_OVERLAY_RGBA);
}

function tripHeroTypeBadgeBackground(underlayHex = TRIP_HERO_WORST_CASE_UNDERLAY): string {
  return compositeRgbaOnHex(tripHeroTopBandBackground(underlayHex), HERO_TYPE_BADGE_BACKGROUND_RGBA);
}

function tripHeroTextStackBackground(underlayHex = TRIP_HERO_WORST_CASE_UNDERLAY): string {
  const withLight = compositeRgbaOnHex(underlayHex, TRIP_HERO_LIGHT_OVERLAY_RGBA);
  return compositeRgbaOnHex(withLight, TRIP_HERO_BOTTOM_OVERLAY_RGBA);
}

describe('trip hero overlay layout constants (PW-005A-D4A)', () => {
  it('keeps identity scrim minimum aligned with the legacy 70% band at default hero height', () => {
    expect(TRIP_HERO_IDENTITY_SCRIM_MIN_HEIGHT).toBe(
      Math.round(TRIP_HERO_MIN_HEIGHT * TRIP_HERO_BOTTOM_OVERLAY_HEIGHT_FRACTION),
    );
  });
});

describe('trip hero overlay contrast (PW-005A-C4)', () => {
  const textBackground = tripHeroTextStackBackground();

  it('darkens worst-case white underlay for hero copy', () => {
    expect(contrastRatio('#FFFFFF', TRIP_HERO_WORST_CASE_UNDERLAY)).toBeCloseTo(1, 3);
    expect(contrastRatio('#FFFFFF', textBackground)).toBeGreaterThanOrEqual(NORMAL_TEXT_MIN);
  });

  it('A11Y-052: meets normal-text contrast for hero title (#FFFFFF, 24px display)', () => {
    expect(contrastRatio('#FFFFFF', textBackground)).toBeGreaterThanOrEqual(NORMAL_TEXT_MIN);
  });

  it('A11Y-051: meets normal-text contrast for hero location subtitle (#FFFFFF, bodySmall)', () => {
    expect(contrastRatio('#FFFFFF', textBackground)).toBeGreaterThanOrEqual(NORMAL_TEXT_MIN);
  });

  it('meets normal-text contrast for hero type badge caption (foreground on composited chip)', () => {
    const badgeBackground = tripHeroTypeBadgeBackground();
    expect(contrastRatio(colors.foreground, badgeBackground)).toBeCloseTo(9.977017, 5);
    expect(contrastRatio(colors.foreground, badgeBackground)).toBeGreaterThanOrEqual(NORMAL_TEXT_MIN);
  });

  it('meets graphical contrast for hero type badge icon (primary 14px on composited chip)', () => {
    const badgeBackground = tripHeroTypeBadgeBackground();
    expect(contrastRatio(colors.primary, badgeBackground)).toBeCloseTo(4.998783, 5);
    expect(contrastRatio(colors.primary, badgeBackground)).toBeGreaterThanOrEqual(UI_GRAPHICAL_MIN);
  });
});