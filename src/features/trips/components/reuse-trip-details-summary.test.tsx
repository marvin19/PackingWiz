import React from 'react';
import TestRenderer, { act } from 'react-test-renderer';

import { createDestinationFromText } from '@/domain/destination';
import { createReuseFormStateFromTrip } from '@/features/trips/utils/reuse-trip-view-model';
import { normalizeTrip, primaryPackingListId, type TripLike } from '@/domain/trip-compatibility';
import { ReuseTripDetailsSummary } from '@/features/trips/components/reuse-trip-details-summary';

jest.mock('@expo/vector-icons', () => ({
  Feather: 'Feather',
}));

jest.mock('@/hooks/use-theme', () => {
  const { theme } = jest.requireActual('@/theme') as typeof import('@/theme');
  return { useTheme: () => theme };
});

function createSourceTrip() {
  const id = 'trip-reuse-details';
  return normalizeTrip({
    id,
    name: 'Chamonix',
    title: 'Chamonix',
    destination: createDestinationFromText('Chamonix', 'France'),
    startDate: '2025-03-01',
    endDate: '2025-03-07',
    tripContext: ['Ski'],
    accommodation: 'hotel',
    laundry: 'no',
    travelers: [{ id: 't-you', name: 'You', role: 'Adult' }],
    bags: [],
    note: '',
    weather: { mode: 'climate', summary: '', detail: '', high: 0, low: 0 },
    items: [],
    packingLists: [
      {
        id: primaryPackingListId(id),
        packingProfileId: `${id}-profile-self`,
        profileSnapshot: { id: `${id}-profile-self`, name: 'Me', isSelf: true },
        packingMode: 'generated',
        items: [],
      },
    ],
    packingMode: 'generated',
    generated: true,
    status: 'past',
  } satisfies TripLike);
}

describe('ReuseTripDetailsSummary', () => {
  it('shows the full destination line in the Destination card without a second pin row', () => {
    const form = createReuseFormStateFromTrip(createSourceTrip());
    const onEditSection = jest.fn();
    let tree: TestRenderer.ReactTestRenderer | undefined;

    act(() => {
      tree = TestRenderer.create(
        <ReuseTripDetailsSummary form={form} onEditSection={onEditSection} />,
      );
    });

    expect(tree!.root.findByProps({ children: 'Chamonix, France' })).toBeTruthy();
    expect(
      tree!.root.findAll(
        (node) => typeof node.props.locationLine === 'string' && node.props.locationLine.length > 0,
      ),
    ).toHaveLength(0);
  });

  it('routes the destination edit action through the existing section handler', () => {
    const form = createReuseFormStateFromTrip(createSourceTrip());
    const onEditSection = jest.fn();
    let tree: TestRenderer.ReactTestRenderer | undefined;

    act(() => {
      tree = TestRenderer.create(
        <ReuseTripDetailsSummary form={form} onEditSection={onEditSection} />,
      );
    });

    const editDestination = tree!.root.findByProps({ accessibilityLabel: 'Edit destination' });
    act(() => {
      editDestination.props.onPress();
    });

    expect(onEditSection).toHaveBeenCalledWith('destination');
  });
});