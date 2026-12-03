import { Feather } from '@expo/vector-icons';
import { Pressable, StyleSheet, View } from 'react-native';

import { ProgressBar } from '@/components/ui/progress-bar';
import { AppText } from '@/components/ui/app-text';
import { getTripSecondaryLocationLine } from '@/domain/trip-identity-display';
import { TripIdentityLocationRow } from '@/features/trips/components/trip-identity-location-row';
import { formatTripDurationDays } from '@/domain/count-display';
import { durationDays, formatRange } from '@/domain/dates';
import { formatTripPeopleCount, getTripPackingPeopleCount } from '@/domain/packing-list-display';
import { packingStats } from '@/domain/packing-stats';
import type { Trip } from '@/domain/trip';
import { getTripName } from '@/domain/trip-name';
import { TripHeroImage } from '@/features/trips/components/trip-hero-image';
import { buildUpcomingTripCardAccessibilityLabel } from '@/features/trips/utils/trip-card-accessibility';
import { getTripContextIcon } from '@/features/trips/utils/trip-context-icon';
import {
  TRIP_HERO_BOTTOM_OVERLAY_RGBA,
  TRIP_HERO_IDENTITY_SCRIM_MIN_HEIGHT,
  TRIP_HERO_MIN_HEIGHT,
} from '@/features/trips/utils/trip-hero-overlay';
import { useTheme } from '@/hooks/use-theme';
import { readPressableInteractionState } from '@/lib/web-focus';
import { cardShadow } from '@/theme/shadows';

type UpcomingTripCardProps = {
  trip: Trip;
  onPress: (tripId: string) => void;
};

function tripContextBadgeLabel(trip: Trip): string {
  return trip.tripContext[0] ?? 'Trip';
}

const CARD_BORDER_RADIUS = 24;

export function UpcomingTripCard({ trip, onPress }: UpcomingTripCardProps) {
  const theme = useTheme();
  const stats = packingStats(trip);
  const days = durationDays(trip.startDate, trip.endDate);
  const typeIcon = getTripContextIcon(trip.tripContext[0]);
  const tripName = getTripName(trip);
  const locationLine = getTripSecondaryLocationLine(trip);

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={buildUpcomingTripCardAccessibilityLabel(trip)}
      onPress={() => onPress(trip.id)}
      style={(state) => {
        const { pressed } = readPressableInteractionState(state);
        return [
          styles.card,
          {
            backgroundColor: theme.colors.card,
            borderColor: theme.colors.border,
            ...cardShadow(theme.colors.foreground),
          },
          pressed && styles.pressed,
        ];
      }}>
      <View style={styles.cardClip}>
      <View
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
        style={styles.heroWrap}>
        <View pointerEvents="none" style={styles.heroBackdrop}>
          <TripHeroImage trip={trip} fill />
        </View>
        <View style={styles.heroColumn}>
          <View
            style={[
              styles.typeBadge,
              { backgroundColor: `${theme.colors.background}E6` },
            ]}>
            <Feather name={typeIcon} size={14} color={theme.colors.primary} />
            <AppText variant="caption" style={styles.typeBadgeText}>
              {tripContextBadgeLabel(trip)}
            </AppText>
          </View>
          <View style={styles.heroSpacer} />
          <View
            style={[
              styles.heroIdentityPanel,
              { backgroundColor: TRIP_HERO_BOTTOM_OVERLAY_RGBA },
            ]}>
            <AppText
              style={[
                styles.tripTitle,
                { color: '#FFFFFF', fontFamily: theme.fontFamilies.display },
              ]}>
              {tripName}
            </AppText>
            {locationLine ? (
              <View style={styles.locationSubtitle}>
                <TripIdentityLocationRow
                  locationLine={locationLine}
                  pinColor="#FFFFFF"
                  textStyle={styles.countryText}
                />
              </View>
            ) : null}
          </View>
        </View>
      </View>

      <View
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
        style={styles.body}>
        <View style={styles.metaRow}>
          <AppText variant="bodySmall" color="mutedForeground" style={styles.metaDates}>
            {formatRange(trip.startDate, trip.endDate)}
          </AppText>
          <AppText variant="bodySmall" color="mutedForeground" style={styles.metaPeople}>
            {formatTripPeopleCount(getTripPackingPeopleCount(trip))}
          </AppText>
          <AppText variant="bodySmall" color="mutedForeground" style={styles.metaDuration}>
            {formatTripDurationDays(days)}
          </AppText>
        </View>

        <View style={styles.progressBlock}>
          <View style={styles.progressHeader}>
            <AppText variant="caption" color="mutedForeground" style={{ fontFamily: theme.fontFamilies.sansMedium }}>
              Packing progress
            </AppText>
            <AppText variant="caption" style={{ fontFamily: theme.fontFamilies.sansSemiBold }}>
              {stats.packed} / {stats.total} packed
            </AppText>
          </View>
          <ProgressBar value={stats.pct} decorativeForScreenReader />
        </View>
      </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    borderWidth: StyleSheet.hairlineWidth,
    borderRadius: CARD_BORDER_RADIUS,
  },
  cardClip: {
    borderRadius: CARD_BORDER_RADIUS,
    overflow: 'hidden',
  },
  pressed: {
    opacity: 0.98,
    transform: [{ scale: 0.99 }],
  },
  heroWrap: {
    position: 'relative',
    width: '100%',
    overflow: 'hidden',
  },
  heroBackdrop: {
    ...StyleSheet.absoluteFill,
  },
  heroColumn: {
    minHeight: TRIP_HERO_MIN_HEIGHT,
    paddingTop: 16,
    paddingHorizontal: 16,
  },
  typeBadge: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 9999,
  },
  typeBadgeText: {
    fontFamily: 'Inter_600SemiBold',
  },
  heroSpacer: {
    flexGrow: 1,
    flexShrink: 0,
    minHeight: 8,
  },
  heroIdentityPanel: {
    marginHorizontal: -16,
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 12,
    minHeight: TRIP_HERO_IDENTITY_SCRIM_MIN_HEIGHT,
    justifyContent: 'center',
    gap: 2,
  },
  tripTitle: {
    fontSize: 24,
    lineHeight: 28,
  },
  locationSubtitle: {
    marginTop: 2,
  },
  countryText: {
    color: '#FFFFFF',
  },
  body: {
    padding: 16,
    gap: 12,
  },
  metaRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'flex-start',
    columnGap: 12,
    rowGap: 4,
    width: '100%',
  },
  metaDates: {
    flexGrow: 1,
    flexShrink: 1,
    flexBasis: '30%',
    minWidth: 0,
    textAlign: 'left',
  },
  metaPeople: {
    flexGrow: 1,
    flexShrink: 0,
    flexBasis: '30%',
    minWidth: 0,
    textAlign: 'center',
  },
  metaDuration: {
    flexGrow: 1,
    flexShrink: 1,
    flexBasis: '30%',
    minWidth: 0,
    textAlign: 'right',
  },
  progressBlock: {
    gap: 6,
  },
  progressHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
});