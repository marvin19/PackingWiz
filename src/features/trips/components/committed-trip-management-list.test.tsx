import React from 'react';
import TestRenderer, { act } from 'react-test-renderer';

import { createDestinationFromText } from '@/domain/destination';
import { normalizeTrip, primaryPackingListId, type TripLike } from '@/domain/trip-compatibility';
import { CommittedTripManagementList } from '@/features/trips/components/committed-trip-management-list';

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

function createTrip(id: string) {
  return normalizeTrip({
    id,
    name: `Trip ${id}`,
    title: `Trip ${id}`,
    destination: createDestinationFromText('Oslo', 'Norway'),
    startDate: '2027-01-01',
    endDate: '2027-01-05',
    tripContext: ['Vacation'],
    accommodation: 'hotel',
    laundry: 'no',
    travelers: [{ id: 't-you', name: 'You', role: 'Adult' }],
    bags: [],
    note: '',
    weather: { mode: 'climate', summary: '', detail: '', high: 5, low: -2 },
    items: [],
    packingMode: 'generated',
    generated: true,
    packingLists: [
      {
        id: primaryPackingListId(id),
        packingProfileId: `${id}-profile`,
        profileSnapshot: { id: `${id}-profile`, name: 'Me', isSelf: true },
        packingMode: 'generated',
        items: [],
      },
    ],
    status: 'upcoming',
  } satisfies TripLike);
}

describe('CommittedTripManagementList semantics (PW-005A-B3)', () => {
  it('exposes a list of trip cards with independent menu actions', () => {
    let tree: TestRenderer.ReactTestRenderer | undefined;

    act(() => {
      tree = TestRenderer.create(
        <CommittedTripManagementList
          trips={[createTrip('trip-a'), createTrip('trip-b')]}
          onOpenTrip={jest.fn()}
          onDeleteTripPermanently={jest.fn()}
        />,
      );
    });

    const list = tree!.root.findByProps({ accessibilityRole: 'list' });
    expect(
      list.findAll(
        (node) =>
          typeof node.type === 'string' && node.props.accessibilityRole === 'listitem',
      ),
    ).toHaveLength(2);

    const menuLabels = new Set(
      list
        .findAll(
          (node) =>
            typeof node.props.accessibilityLabel === 'string' &&
            node.props.accessibilityLabel.startsWith('Trip options for'),
        )
        .map((node) => node.props.accessibilityLabel as string),
    );
    expect(menuLabels).toEqual(new Set(['Trip options for Trip trip-a', 'Trip options for Trip trip-b']));

    const openLabels = new Set(
      list
        .findAll(
          (node) =>
            typeof node.props.accessibilityLabel === 'string' &&
            node.props.accessibilityLabel.startsWith('View trip,'),
        )
        .map((node) => node.props.accessibilityLabel as string),
    );
    expect(openLabels.size).toBe(2);
  });
});