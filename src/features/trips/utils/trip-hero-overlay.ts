/** Full-bleed tint applied over the hero photograph. */
export const TRIP_HERO_LIGHT_OVERLAY_RGBA = 'rgba(58, 63, 71, 0.05)';

/** Bottom band darkening — upcoming trip card title/subtitle sit inside this region. */
export const TRIP_HERO_BOTTOM_OVERLAY_RGBA = 'rgba(58, 63, 71, 0.70)';

/** Fraction of hero height covered by `TRIP_HERO_BOTTOM_OVERLAY_RGBA` (fixed-band heroes). */
export const TRIP_HERO_BOTTOM_OVERLAY_HEIGHT_FRACTION = 0.7;

/** Default minimum upcoming-card hero height at ordinary text sizes. */
export const TRIP_HERO_MIN_HEIGHT = 160;

/** Minimum content-scrim height — matches 70% of `TRIP_HERO_MIN_HEIGHT` for legacy visual parity. */
export const TRIP_HERO_IDENTITY_SCRIM_MIN_HEIGHT = Math.round(
  TRIP_HERO_MIN_HEIGHT * TRIP_HERO_BOTTOM_OVERLAY_HEIGHT_FRACTION,
);

/** Brightest plausible underlay for worst-case contrast audits. */
export const TRIP_HERO_WORST_CASE_UNDERLAY = '#FFFFFF';