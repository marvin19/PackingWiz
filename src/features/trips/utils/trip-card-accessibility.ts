import { formatTripDurationDays } from '@/domain/count-display';
import { durationDays, formatRange } from '@/domain/dates';
import { formatTripPeopleCount, getTripPackingPeopleCount } from '@/domain/packing-list-display';
import { packingStats } from '@/domain/packing-stats';
import type { Trip } from '@/domain/trip';
import { formatTripIdentityAccessibilityLabel } from '@/domain/trip-identity-display';
function formatPackingProgressFragment(trip: Trip): string {
  const stats = packingStats(trip);
  if (stats.total === 0) {
    return 'no items packed';
  }

  return `${stats.packed} of ${stats.total} packed`;
}

export function buildUpcomingTripCardAccessibilityLabel(trip: Trip): string {
  const identity = formatTripIdentityAccessibilityLabel(trip);
  const dates = formatRange(trip.startDate, trip.endDate);
  const people = formatTripPeopleCount(getTripPackingPeopleCount(trip));
  const days = durationDays(trip.startDate, trip.endDate);
  const duration = formatTripDurationDays(days);
  const tripContext = trip.tripContext[0];
  const contextSegment = tripContext ? `${tripContext}. ` : '';
  const progress = formatPackingProgressFragment(trip);

  return `Open packing list, ${contextSegment}${identity}. ${dates}. ${people}. ${duration}. ${progress}.`;
}

export function buildCommittedTripManagementCardAccessibilityLabel(
  trip: Trip,
  showProgress: boolean,
): string {
  const identity = formatTripIdentityAccessibilityLabel(trip);
  const dates = formatRange(trip.startDate, trip.endDate);
  const people = formatTripPeopleCount(getTripPackingPeopleCount(trip));
  const progress = showProgress ? `. ${formatPackingProgressFragment(trip)}` : '';

  return `View trip, ${identity}. ${dates}. ${people}${progress}.`;
}