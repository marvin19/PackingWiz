import { formatTripDurationDays } from '@/domain/count-display';
import { durationDays, formatRange } from '@/domain/dates';
import { formatTripPeopleCount, getTripPackingPeopleCount } from '@/domain/packing-list-display';
import { packingStats } from '@/domain/packing-stats';
import type { Trip } from '@/domain/trip';
import { formatTripIdentityAccessibilityLabel } from '@/domain/trip-identity-display';

/** VoiceOver-friendly trip context after identity (PW-005A-D4A / A11Y-066). */
export function formatTripContextAccessibilityLabel(tripContext: string[]): string {
  const tags = tripContext.map((tag) => tag.trim()).filter(Boolean);
  if (tags.length === 0) {
    return '';
  }

  if (tags.length === 1) {
    return `Trip type: ${tags[0]}`;
  }

  return `Trip types: ${tags.join(', ')}`;
}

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
  const tripType = formatTripContextAccessibilityLabel(trip.tripContext);
  const progress = formatPackingProgressFragment(trip);

  const segments = [
    `Open packing list, ${identity}`,
    tripType,
    dates,
    people,
    duration,
    progress,
  ].filter(Boolean);

  return `${segments.join('. ')}.`;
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