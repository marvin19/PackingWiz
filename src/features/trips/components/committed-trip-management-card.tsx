import { Feather } from '@expo/vector-icons';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/app-text';
import { formatRange } from '@/domain/dates';
import { getTripSecondaryLocationLine } from '@/domain/trip-identity-display';
import { formatTripPeopleCount, getTripPackingPeopleCount } from '@/domain/packing-list-display';
import { packingStats } from '@/domain/packing-stats';
import type { Trip } from '@/domain/trip';
import { isUpcomingTrip } from '@/domain/trip-lifecycle';
import { getTripName } from '@/domain/trip-name';
import { buildTripBrowseMenuAccessibilityLabel } from '@/features/trips/components/trip-browse-menu-sheet';
import { buildCommittedTripManagementCardAccessibilityLabel } from '@/features/trips/utils/trip-card-accessibility';
import { TripHeroImage } from '@/features/trips/components/trip-hero-image';
import { TripIdentityLocationRow } from '@/features/trips/components/trip-identity-location-row';
import { useTheme } from '@/hooks/use-theme';
import { readPressableInteractionState } from '@/lib/web-focus';
import { webFocusDataSet } from '@/lib/web-global-focus-styles';

const CARD_BORDER_RADIUS = 16;

type CommittedTripManagementCardProps = {
  trip: Trip;
  onPress: (tripId: string) => void;
  onOpenMenu: (tripId: string) => void;
  referenceDate?: Date;
};

export function CommittedTripManagementCard({
  trip,
  onPress,
  onOpenMenu,
  referenceDate = new Date(),
}: CommittedTripManagementCardProps) {
  const theme = useTheme();
  const tripName = getTripName(trip);
  const locationLine = getTripSecondaryLocationLine(trip);
  const showProgress = isUpcomingTrip(trip, referenceDate);
  const stats = packingStats(trip);

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: theme.colors.card,
          borderColor: theme.colors.border,
        },
      ]}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={buildCommittedTripManagementCardAccessibilityLabel(trip, showProgress)}
        onPress={() => onPress(trip.id)}
        dataSet={webFocusDataSet({ variant: 'inset' })}
        style={(state) => {
          const { pressed } = readPressableInteractionState(state);
          return [styles.mainPressable, pressed && styles.pressed];
        }}>
        <View
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
          style={styles.mainContent}>
        <View style={styles.thumbnailWrap}>
          <TripHeroImage trip={trip} height={56} compact />
        </View>
        <View style={styles.copy}>
          <AppText variant="bodySmall" numberOfLines={1} style={{ fontFamily: theme.fontFamilies.sansSemiBold }}>
            {tripName}
          </AppText>
          {locationLine ? (
            <TripIdentityLocationRow
              locationLine={locationLine}
              pinColor={theme.colors.mutedForeground}
              decorativeForScreenReader
            />
          ) : null}
          <AppText variant="bodySmall" color="mutedForeground">
            {formatRange(trip.startDate, trip.endDate)} · {formatTripPeopleCount(getTripPackingPeopleCount(trip))}
          </AppText>
          {showProgress ? (
            <AppText variant="bodySmall" color="mutedForeground" numberOfLines={1}>
              {stats.packed} / {stats.total} packed
            </AppText>
          ) : null}
        </View>
        <Feather
          name="chevron-right"
          size={16}
          color={theme.colors.mutedForeground}
          accessibilityElementsHidden
        />
        </View>
      </Pressable>

      <Pressable
        accessibilityRole="button"
        accessibilityLabel={buildTripBrowseMenuAccessibilityLabel(trip)}
        onPress={() => onOpenMenu(trip.id)}
        dataSet={webFocusDataSet({ action: 'menu' })}
        style={(state) => {
          const { pressed } = readPressableInteractionState(state);
          return [
            styles.menuButton,
            {
              backgroundColor: theme.colors.muted,
              borderLeftColor: theme.colors.border,
              opacity: pressed ? 0.85 : 1,
            },
          ];
        }}>
        <Feather name="more-horizontal" size={18} color={theme.colors.foreground} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'stretch',
    borderRadius: CARD_BORDER_RADIUS,
    borderWidth: StyleSheet.hairlineWidth,
  },
  mainPressable: {
    flex: 1,
    minHeight: 44,
    borderTopLeftRadius: CARD_BORDER_RADIUS,
    borderBottomLeftRadius: CARD_BORDER_RADIUS,
  },
  mainContent: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingLeft: 10,
    paddingRight: 8,
    paddingVertical: 10,
  },
  pressed: {
    opacity: 0.95,
  },
  thumbnailWrap: {
    width: 56,
    height: 56,
    borderRadius: 12,
    overflow: 'hidden',
    flexShrink: 0,
  },
  copy: {
    flex: 1,
    minWidth: 0,
    gap: 2,
  },
  menuButton: {
    width: 44,
    alignSelf: 'stretch',
    alignItems: 'center',
    justifyContent: 'center',
    borderLeftWidth: StyleSheet.hairlineWidth,
    borderTopRightRadius: CARD_BORDER_RADIUS,
    borderBottomRightRadius: CARD_BORDER_RADIUS,
  },
});