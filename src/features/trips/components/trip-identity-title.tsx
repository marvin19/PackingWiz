import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/app-text';
import {
  formatTripIdentityAccessibilityLabel,
  formatPackScreenIdentityAccessibilityLabel,
  getTripSecondaryLocationLine,
} from '@/domain/trip-identity-display';
import type { Trip } from '@/domain/trip';
import { getTripName } from '@/domain/trip-name';
import { TripIdentityLocationRow } from '@/features/trips/components/trip-identity-location-row';
import { SCREEN_HEADING_LEVEL } from '@/lib/heading-accessibility';
import { useTheme } from '@/hooks/use-theme';
import type { TypographyToken } from '@/theme/typography';

/** `inline` — beside header chrome (e.g. Pack progress ring). `stacked` — full-width hero headers. */
export type TripIdentityTitleLayout = 'inline' | 'stacked';

type TripIdentityTitleProps = {
  trip: Pick<Trip, 'name' | 'title' | 'destination' | 'isTripNameUserEdited'>;
  layout?: TripIdentityTitleLayout;
  /** Override default line limit for the layout preset. */
  titleNumberOfLines?: number;
  /** Pack screen only — heading “{trip name}, packing list”; destination announced separately (F6). */
  packScreenContext?: boolean;
};

const LAYOUT_PRESETS: Record<
  TripIdentityTitleLayout,
  { titleVariant: TypographyToken; titleNumberOfLines: number }
> = {
  inline: {
    titleVariant: 'subheading',
    titleNumberOfLines: 2,
  },
  stacked: {
    titleVariant: 'title',
    titleNumberOfLines: 3,
  },
};

export function TripIdentityTitle({
  trip,
  layout = 'stacked',
  titleNumberOfLines,
  packScreenContext = false,
}: TripIdentityTitleProps) {
  const theme = useTheme();
  const tripName = getTripName(trip);
  const locationLine = getTripSecondaryLocationLine(trip);
  const preset = LAYOUT_PRESETS[layout];
  const resolvedTitleLines = titleNumberOfLines ?? preset.titleNumberOfLines;
  const groupedIdentityLabel = formatTripIdentityAccessibilityLabel(trip);
  const packHeadingAccessibilityLabel = packScreenContext
    ? formatPackScreenIdentityAccessibilityLabel(trip)
    : undefined;

  return (
    <View
      style={styles.root}
      accessible={packScreenContext ? false : undefined}
      importantForAccessibility={packScreenContext ? 'no' : undefined}
      accessibilityLabel={packScreenContext ? undefined : groupedIdentityLabel}
      accessibilityRole={packScreenContext ? undefined : 'text'}>
      <AppText
        headingLevel={SCREEN_HEADING_LEVEL}
        variant={preset.titleVariant}
        numberOfLines={resolvedTitleLines}
        ellipsizeMode="tail"
        style={[styles.title, { fontFamily: theme.fontFamilies.displayExtraBold }]}
        accessibilityLabel={packHeadingAccessibilityLabel}>
        {tripName}
      </AppText>
      {locationLine ? (
        <TripIdentityLocationRow
          locationLine={locationLine}
          pinColor={theme.colors.mutedForeground}
          decorativeForScreenReader={!packScreenContext}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    gap: 4,
    minWidth: 0,
    flexShrink: 1,
    alignSelf: 'stretch',
  },
  title: {
    flexShrink: 1,
    minWidth: 0,
    width: '100%',
  },
});