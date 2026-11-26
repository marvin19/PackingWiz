import { View } from 'react-native';

import { SectionTitle } from '@/components/ui/section-title';
import type { Trip } from '@/domain/trip';
import { CommittedTripManagementList } from '@/features/trips/components/committed-trip-management-list';
import { HomeViewAllLink } from '@/features/trips/components/home-view-all-link';
import {
  buildViewAllPreviousTripsAccessibilityLabel,
  buildViewAllPreviousTripsLabel,
  getHomePreviousPreview,
} from '@/features/trips/utils/previous-home-preview';

type PreviousTripsSectionProps = {
  trips: Trip[];
  onOpenTrip: (tripId: string) => void;
  onDeleteTripPermanently: (tripId: string) => Promise<void>;
  onViewAllPrevious?: () => void;
};

export function PreviousTripsSection({
  trips,
  onOpenTrip,
  onDeleteTripPermanently,
  onViewAllPrevious,
}: PreviousTripsSectionProps) {
  const { visibleTrips, totalCount, hasMore } = getHomePreviousPreview(trips);

  if (totalCount === 0) {
    return null;
  }

  return (
    <View>
      <SectionTitle>Previous trips</SectionTitle>
      <CommittedTripManagementList
        trips={visibleTrips}
        onOpenTrip={onOpenTrip}
        onDeleteTripPermanently={onDeleteTripPermanently}
      />

      {hasMore && onViewAllPrevious ? (
        <HomeViewAllLink
          contextual
          label={buildViewAllPreviousTripsLabel(totalCount)}
          accessibilityLabel={buildViewAllPreviousTripsAccessibilityLabel(totalCount)}
          onPress={onViewAllPrevious}
        />
      ) : null}
    </View>
  );
}
