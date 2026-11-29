import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/app-text';
import type { Trip } from '@/domain/trip';
import { formatTripIdentityAccessibilityLabel, getTripSecondaryLocationLine } from '@/domain/trip-identity-display';
import { getTripName } from '@/domain/trip-name';
import { TripIdentityLocationRow } from '@/features/trips/components/trip-identity-location-row';
import type { ReuseTripSourceSummary } from '@/features/trips/utils/reuse-trip-view-model';
import { useTheme } from '@/hooks/use-theme';
import { spacing } from '@/theme/spacing';

type ReuseTripSourceSummaryCardProps = {
  sourceTrip: Trip;
  summary: ReuseTripSourceSummary;
};

export function ReuseTripSourceSummaryCard({ sourceTrip, summary }: ReuseTripSourceSummaryCardProps) {
  const theme = useTheme();
  const tripName = getTripName(sourceTrip);
  const locationLine = getTripSecondaryLocationLine(sourceTrip);

  const accessibilityLabel = [
    `Reusing ${formatTripIdentityAccessibilityLabel(sourceTrip)}`,
    summary.dateRangeLabel,
    summary.peopleLabel,
  ].join(', ');

  return (
    <View
      accessibilityRole="summary"
      accessibilityLabel={accessibilityLabel}
      style={[
        styles.card,
        {
          backgroundColor: theme.colors.card,
          borderColor: theme.colors.border,
        },
      ]}>
      <AppText variant="bodySmall" color="mutedForeground" style={styles.eyebrow}>
        Reusing
      </AppText>
      <AppText variant="subheading" numberOfLines={2} style={{ fontFamily: theme.fontFamilies.sansSemiBold }}>
        {tripName}
      </AppText>
      {locationLine ? (
        <TripIdentityLocationRow
          locationLine={locationLine}
          pinColor={theme.colors.mutedForeground}
          numberOfLines={2}
          decorativeForScreenReader
        />
      ) : null}
      <AppText variant="bodySmall" color="mutedForeground" numberOfLines={1}>
        {summary.dateRangeLabel}
      </AppText>
      <AppText variant="bodySmall" color="mutedForeground" numberOfLines={1}>
        {summary.peopleLabel}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderWidth: StyleSheet.hairlineWidth,
    borderRadius: 16,
    padding: spacing.base,
    gap: 4,
  },
  eyebrow: {
    textTransform: 'uppercase',
    letterSpacing: 0.4,
    fontFamily: 'Inter_600SemiBold',
    marginBottom: 2,
  },
});