import React from 'react';
import TestRenderer, { act } from 'react-test-renderer';

import { createDestinationFromText } from '@/domain/destination';
import { formatRange } from '@/domain/dates';
import { normalizeTrip, primaryPackingListId, type TripLike } from '@/domain/trip-compatibility';
import {
  createReuseFormStateFromTrip,
  getReuseSourceSummary,
} from '@/features/trips/utils/reuse-trip-view-model';
import { ReuseTripSourceSummaryCard } from '@/features/trips/components/reuse-trip-source-summary-card';

jest.mock('@expo/vector-icons', () => ({
  Feather: 'Feather',
}));

jest.mock('@/hooks/use-theme', () => {
  const { theme } = jest.requireActual('@/theme') as typeof import('@/theme');
  return { useTheme: () => theme };
});

function createSourceTrip(overrides: Partial<TripLike> = {}) {
  const id = overrides.id ?? 'trip-reuse-source-card';
  return normalizeTrip({
    id,
    name: 'Skiferie',
    title: 'Skiferie',
    destination: createDestinationFromText('Chamonix', 'France'),
    startDate: '2025-01-10',
    endDate: '2025-01-17',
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
    ...overrides,
  } satisfies Partial<TripLike> & { id?: string });
}

describe('ReuseTripSourceSummaryCard', () => {
  const referenceDate = new Date('2026-06-15T12:00:00');

  it('shows full destination subtitle for a distinct custom title', () => {
    const sourceTrip = createSourceTrip();
    const summary = getReuseSourceSummary(sourceTrip);
    let tree: TestRenderer.ReactTestRenderer | undefined;

    act(() => {
      tree = TestRenderer.create(
        <ReuseTripSourceSummaryCard sourceTrip={sourceTrip} summary={summary} />,
      );
    });

    expect(tree!.root.findByProps({ children: 'Chamonix, France' })).toBeTruthy();
    const summaryNode = tree!.root.findByProps({ accessibilityRole: 'summary' });
    expect(summaryNode.props.accessibilityLabel).toContain('Reusing Skiferie, Chamonix, France');
    expect(summaryNode.props.accessibilityLabel).toContain(summary.dateRangeLabel);
    expect(summaryNode.props.accessibilityLabel).toContain(summary.peopleLabel);
  });

  it('shows country-only subtitle when the title matches the place', () => {
    const sourceTrip = createSourceTrip({
      id: 'trip-place-title',
      name: 'Chamonix',
      title: 'Chamonix',
    });
    const summary = getReuseSourceSummary(sourceTrip);
    let tree: TestRenderer.ReactTestRenderer | undefined;

    act(() => {
      tree = TestRenderer.create(
        <ReuseTripSourceSummaryCard sourceTrip={sourceTrip} summary={summary} />,
      );
    });

    expect(tree!.root.findByProps({ children: 'France' })).toBeTruthy();
  });

  it('omits location subtitle when the title matches the full destination', () => {
    const sourceTrip = createSourceTrip({
      id: 'trip-full-dest',
      name: 'Chamonix, France',
      title: 'Chamonix, France',
    });
    const summary = getReuseSourceSummary(sourceTrip);
    let tree: TestRenderer.ReactTestRenderer | undefined;

    act(() => {
      tree = TestRenderer.create(
        <ReuseTripSourceSummaryCard sourceTrip={sourceTrip} summary={summary} />,
      );
    });

    const locationRows = tree!.root.findAll(
      (node) => typeof node.props.locationLine === 'string' && node.props.locationLine.length > 0,
    );
    expect(locationRows).toHaveLength(0);
  });

  it('keeps original trip dates in the summary when reuse form dates differ', () => {
    const sourceTrip = createSourceTrip();
    const form = createReuseFormStateFromTrip(sourceTrip, referenceDate);
    const summary = getReuseSourceSummary(sourceTrip);
    const originalRange = formatRange(sourceTrip.startDate, sourceTrip.endDate);

    expect(form.startDate).not.toBe(sourceTrip.startDate);
    expect(summary.dateRangeLabel).toBe(originalRange);

    let tree: TestRenderer.ReactTestRenderer | undefined;
    act(() => {
      tree = TestRenderer.create(
        <ReuseTripSourceSummaryCard sourceTrip={sourceTrip} summary={summary} />,
      );
    });

    expect(tree!.root.findByProps({ children: originalRange })).toBeTruthy();
  });
});