import { createDestinationFromText } from '@/domain/destination';
import { normalizeTrip, primaryPackingListId, type TripLike } from '@/domain/trip-compatibility';
import {
  buildCommittedTripManagementCardAccessibilityLabel,
  buildUpcomingTripCardAccessibilityLabel,
  formatTripContextAccessibilityLabel,
} from '@/features/trips/utils/trip-card-accessibility';

function createTrip(overrides: Partial<TripLike> = {}) {
  const id = overrides.id ?? 'trip-a11y-card';
  return normalizeTrip({
    id,
    name: 'Hyttetur',
    title: 'Hyttetur',
    destination: createDestinationFromText('Norefjell', 'Norway'),
    startDate: '2027-07-01',
    endDate: '2027-07-08',
    tripContext: ['Vacation'],
    accommodation: 'hotel',
    laundry: 'yes',
    travelers: [{ id: 't-you', name: 'You', role: 'Adult' }],
    bags: [],
    note: '',
    weather: { mode: 'climate', summary: '', detail: '', high: 20, low: 10 },
    items: [],
    packingMode: 'generated',
    generated: true,
    packingLists: [
      {
        id: primaryPackingListId(id),
        packingProfileId: `${id}-profile-self`,
        profileSnapshot: { id: `${id}-profile-self`, name: 'Me', isSelf: true },
        packingMode: 'generated',
        items: [
          { id: 'i-1', name: 'Boots', quantity: 1, category: 'Clothing', packed: true, needToBuy: false, assignedTo: null },
          { id: 'i-2', name: 'Coat', quantity: 1, category: 'Clothing', packed: false, needToBuy: false, assignedTo: null },
        ],
      },
    ],
    status: 'upcoming',
    ...overrides,
  } satisfies Partial<TripLike> & { id?: string });
}

describe('trip card accessibility labels (PW-005A-B2)', () => {
  it('deduplicates destination in the upcoming card label for place-titled trips', () => {
    const trip = createTrip({
      name: 'Chamonix',
      title: 'Chamonix',
      destination: createDestinationFromText('Chamonix', 'France'),
    });

    const label = buildUpcomingTripCardAccessibilityLabel(trip);
    expect(label).toContain('Chamonix, France');
    expect(label).not.toMatch(/Chamonix, Chamonix/);
  });

  it('includes dates, travellers, duration and packing progress in the upcoming card label', () => {
    const label = buildUpcomingTripCardAccessibilityLabel(createTrip());
    expect(label).toMatch(/^Open packing list, Hyttetur, Norefjell, Norway\./);
    expect(label).toContain('Trip type: Vacation');
    expect(label).toContain('1 of 2 packed');
    expect(label).not.toMatch(/^Open packing list, Vacation\./);
  });

  it('announces multiple trip types after identity (A11Y-066)', () => {
    const label = buildUpcomingTripCardAccessibilityLabel(
      createTrip({ tripContext: ['Training', 'Vacation'] }),
    );
    expect(label).toContain('Open packing list, Hyttetur, Norefjell, Norway.');
    expect(label).toContain('Trip types: Training, Vacation');
  });

  it('omits trip type prefix when context is empty', () => {
    expect(formatTripContextAccessibilityLabel([])).toBe('');
    const label = buildUpcomingTripCardAccessibilityLabel(createTrip({ tripContext: [] }));
    expect(label).not.toContain('Trip type');
    expect(label).not.toContain('Trip types');
  });

  it('includes progress on upcoming management cards only when requested', () => {
    const trip = createTrip({ status: 'upcoming' });
    const withProgress = buildCommittedTripManagementCardAccessibilityLabel(trip, true);
    const withoutProgress = buildCommittedTripManagementCardAccessibilityLabel(trip, false);

    expect(withProgress).toContain('1 of 2 packed');
    expect(withoutProgress).not.toContain('packed');
    expect(withoutProgress).toContain('View trip');
    expect(withProgress).toContain('Hyttetur, Norefjell, Norway');
  });
});