import { Image } from 'expo-image';
import { Feather } from '@expo/vector-icons';
import { StyleSheet, View } from 'react-native';

import type { Trip } from '@/domain/trip';
import { getTripContextIcon } from '@/features/trips/utils/trip-context-icon';
import {
  TRIP_HERO_BOTTOM_OVERLAY_RGBA,
  TRIP_HERO_LIGHT_OVERLAY_RGBA,
} from '@/features/trips/utils/trip-hero-overlay';
import { getTripImageSource, getTripPlaceholderTint } from '@/features/trips/utils/trip-image';
import { useTheme } from '@/hooks/use-theme';

type TripHeroImageProps = {
  trip: Trip;
  height?: number;
  compact?: boolean;
  /**
   * Fill the parent container (upcoming card adaptive hero). Applies only the light
   * full-bleed tint — the card supplies a content-sized identity scrim.
   */
  fill?: boolean;
};

export function TripHeroImage({ trip, height = 160, compact = false, fill = false }: TripHeroImageProps) {
  const theme = useTheme();
  const source = getTripImageSource(trip);
  const typeIcon = getTripContextIcon(trip.tripContext[0]);
  const placeholderTint = getTripPlaceholderTint(trip);

  return (
    <View style={[styles.container, fill ? styles.fillContainer : { height }]}>
      {source ? (
        <Image source={source} style={StyleSheet.absoluteFill} contentFit="cover" />
      ) : (
        <View style={[StyleSheet.absoluteFill, { backgroundColor: placeholderTint }]}>
          <View style={styles.placeholderIconWrap}>
            <Feather
              name={typeIcon}
              size={compact ? 22 : 32}
              color={theme.colors.primary}
            />
          </View>
        </View>
      )}
      {!compact ? (
        <>
          <View style={styles.lightOverlay} />
          {fill ? null : <View style={styles.bottomOverlay} />}
        </>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    overflow: 'hidden',
  },
  fillContainer: {
    ...StyleSheet.absoluteFill,
  },
  placeholderIconWrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    opacity: 0.45,
  },
  lightOverlay: {
    ...StyleSheet.absoluteFill,
    backgroundColor: TRIP_HERO_LIGHT_OVERLAY_RGBA,
  },
  bottomOverlay: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: '70%',
    backgroundColor: TRIP_HERO_BOTTOM_OVERLAY_RGBA,
  },
});
