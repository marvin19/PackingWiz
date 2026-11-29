import React from 'react';
import TestRenderer, { act } from 'react-test-renderer';

import { createDestinationFromText } from '@/domain/destination';
import { normalizeTrip, primaryPackingListId, type TripLike } from '@/domain/trip-compatibility';
import { PreviousTripsSection } from '@/features/trips/components/previous-trips-section';

jest.mock('@expo/vector-icons', () => ({
  Feather: 'Feather',
}));

jest.mock('expo-router', () => ({
  useRouter: () => ({ push: jest.fn() }),
}));

jest.mock('react-native-safe-area-context', () => ({
  useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }),
}));

jest.mock('@/hooks/use-theme', () => {
  const { theme } = jest.requireActual('@/theme') as typeof import('@/theme');
  return { useTheme: () => theme };
});

jest.mock('@/features/trips/components/trip-hero-image', () => ({
  TripHeroImage: 'TripHeroImage',
}));

function createPastTrip(id: string, endDate: string) {
  return normalizeTrip({
    id,
    name: id,
    title: id,
    destination: createDestinationFromText('Oslo', 'Norway'),
    startDate: '2026-01-01',
    endDate,
    tripContext: [],
    accommodation: 'hotel',
    laundry: 'no',
    travelers: [{ id: 't-you', name: 'You', role: 'Adult' }],
    bags: [],
    note: '',
    weather: { mode: 'climate', summary: '', detail: '', high: 10, low: 0 },
    insights: [],
    packingLists: [
      {
        id: primaryPackingListId(id),
        packingProfileId: `${id}-profile-self`,
        profileSnapshot: { id: `${id}-profile-self`, name: 'Me', isSelf: true },
        packingMode: 'generated',
        items: [],
      },
    ],
    items: [],
    packingMode: 'generated',
    generated: true,
    status: 'past',
  } satisfies TripLike);
}

describe('PreviousTripsSection', () => {
  it('renders shared management cards with overflow controls for the home preview limit', () => {
    const trips = [
      createPastTrip('trip-prev-1', '2026-03-01'),
      createPastTrip('trip-prev-2', '2026-02-01'),
      createPastTrip('trip-prev-3', '2026-01-01'),
    ];

    let tree: TestRenderer.ReactTestRenderer | undefined;

    act(() => {
      tree = TestRenderer.create(
        <PreviousTripsSection
          trips={trips}
          onOpenTrip={jest.fn()}
          onDeleteTripPermanently={jest.fn(async () => {})}
          onViewAllPrevious={jest.fn()}
          viewAllPreviousHref="/trip/browse?filter=previous"
        />,
      );
    });

    const menuLabels = new Set(
      tree!.root
        .findAll(
          (node) =>
            node.props.accessibilityRole === 'button' &&
            typeof node.props.accessibilityLabel === 'string' &&
            /^Trip options for trip-prev-/.test(node.props.accessibilityLabel),
        )
        .map((node) => node.props.accessibilityLabel as string),
    );
    expect(menuLabels).toEqual(new Set(['Trip options for trip-prev-1', 'Trip options for trip-prev-2']));
    expect(tree!.root.findByProps({ children: 'View all previous trips (3)' })).toBeTruthy();
  });

  it('wires the same trip id from the overflow control without opening the trip', () => {
    const onOpenTrip = jest.fn();
    const trips = [createPastTrip('trip-prev-menu', '2026-03-01')];

    let tree: TestRenderer.ReactTestRenderer | undefined;

    act(() => {
      tree = TestRenderer.create(
        <PreviousTripsSection
          trips={trips}
          onOpenTrip={onOpenTrip}
          onDeleteTripPermanently={jest.fn(async () => {})}
        />,
      );
    });

    const menuButton = tree!.root.findByProps({ accessibilityLabel: 'Trip options for trip-prev-menu' });

    act(() => {
      menuButton.props.onPress();
    });

    expect(onOpenTrip).not.toHaveBeenCalled();
  });
});