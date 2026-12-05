import React from 'react';
import TestRenderer, { act } from 'react-test-renderer';

import { TripHeroImage } from '@/features/trips/components/trip-hero-image';
import { createDestinationFromText } from '@/domain/destination';
import { normalizeTrip, type TripLike } from '@/domain/trip-compatibility';
import {
  TRIP_HERO_BOTTOM_OVERLAY_RGBA,
  TRIP_HERO_LIGHT_OVERLAY_RGBA,
} from '@/features/trips/utils/trip-hero-overlay';

jest.mock('@expo/vector-icons', () => ({
  Feather: 'Feather',
}));

jest.mock('expo-image', () => ({
  Image: 'Image',
}));

jest.mock('@/hooks/use-theme', () => {
  const { theme } = jest.requireActual('@/theme') as typeof import('@/theme');
  return { useTheme: () => theme };
});

const sampleTrip = normalizeTrip({
  id: 'trip-1',
  name: 'Hyttetur',
  title: 'Hyttetur',
  destination: createDestinationFromText('Norefjell'),
  startDate: '2026-07-01',
  endDate: '2026-07-07',
  tripContext: ['Vacation'],
  accommodation: 'hotel',
  laundry: 'yes',
  travelers: [],
  bags: [],
  note: '',
  weather: { mode: 'climate', summary: '', detail: '', high: 20, low: 10 },
  items: [],
  packingMode: 'manual',
  generated: false,
  packingLists: [],
  status: 'upcoming',
} satisfies TripLike);

describe('TripHeroImage overlays (PW-005A-C4 / C5)', () => {
  it('applies shared light and bottom overlay colors on full heroes', () => {
    let tree: TestRenderer.ReactTestRenderer | undefined;

    act(() => {
      tree = TestRenderer.create(<TripHeroImage trip={sampleTrip} />);
    });

    const hasOverlayColor = (rgba: string) =>
      tree!.root.findAll(
        (node) =>
          node.props.style &&
          [node.props.style].flat().some(
            (entry) =>
              entry && typeof entry === 'object' && entry.backgroundColor === rgba,
          ),
      ).length;
    expect(hasOverlayColor(TRIP_HERO_LIGHT_OVERLAY_RGBA)).toBeGreaterThanOrEqual(1);
    expect(hasOverlayColor(TRIP_HERO_BOTTOM_OVERLAY_RGBA)).toBeGreaterThanOrEqual(1);
  });

  it('uses a bottom band overlay (70% height) rather than a full-bleed dark layer', () => {
    let tree: TestRenderer.ReactTestRenderer | undefined;

    act(() => {
      tree = TestRenderer.create(<TripHeroImage trip={sampleTrip} height={160} />);
    });

    const bottomBand = tree!.root.findAll(
      (node) =>
        node.props.style &&
        [node.props.style].flat().some(
          (entry) =>
            entry &&
            typeof entry === 'object' &&
            entry.backgroundColor === TRIP_HERO_BOTTOM_OVERLAY_RGBA &&
            entry.height === '70%' &&
            entry.bottom === 0,
        ),
    );
    expect(bottomBand.length).toBeGreaterThanOrEqual(1);

    const fullBleedDark = tree!.root.findAll(
      (node) =>
        node.props.style &&
        [node.props.style].flat().some(
          (entry) =>
            entry &&
            typeof entry === 'object' &&
            entry.backgroundColor === TRIP_HERO_BOTTOM_OVERLAY_RGBA &&
            (entry.height === '100%' || entry.top === 0),
        ),
    );
    expect(fullBleedDark.length).toBe(0);
  });

  it('omits the percentage bottom band when fill mode is used (adaptive card hero)', () => {
    let tree: TestRenderer.ReactTestRenderer | undefined;

    act(() => {
      tree = TestRenderer.create(<TripHeroImage trip={sampleTrip} fill />);
    });

    const bottomBand = tree!.root.findAll(
      (node) =>
        node.props.style &&
        [node.props.style].flat().some(
          (entry) =>
            entry &&
            typeof entry === 'object' &&
            entry.backgroundColor === TRIP_HERO_BOTTOM_OVERLAY_RGBA &&
            entry.height === '70%',
        ),
    );
    expect(bottomBand.length).toBe(0);
    expect(
      tree!.root.findAll(
        (node) =>
          node.props.style &&
          [node.props.style].flat().some(
            (entry) =>
              entry && typeof entry === 'object' && entry.backgroundColor === TRIP_HERO_LIGHT_OVERLAY_RGBA,
          ),
      ).length,
    ).toBeGreaterThanOrEqual(1);
  });

  it('omits bottom overlays in compact mode', () => {
    let tree: TestRenderer.ReactTestRenderer | undefined;

    act(() => {
      tree = TestRenderer.create(<TripHeroImage trip={sampleTrip} compact />);
    });

    const overlays = tree!.root.findAll(
      (node) =>
        node.props.style &&
        [node.props.style].flat().some(
          (entry) =>
            entry &&
            typeof entry === 'object' &&
            entry.backgroundColor === TRIP_HERO_BOTTOM_OVERLAY_RGBA,
        ),
    );
    expect(overlays.length).toBe(0);
  });
});