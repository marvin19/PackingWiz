import React from 'react';
import { Platform, StyleSheet } from 'react-native';
import TestRenderer, { act } from 'react-test-renderer';

import { createDestinationFromText } from '@/domain/destination';
import { normalizeTrip, type TripLike } from '@/domain/trip-compatibility';
import { UpcomingTripCard } from '@/features/trips/components/upcoming-trip-card';
import {
  TRIP_HERO_BOTTOM_OVERLAY_RGBA,
  TRIP_HERO_IDENTITY_SCRIM_MIN_HEIGHT,
  TRIP_HERO_MIN_HEIGHT,
} from '@/features/trips/utils/trip-hero-overlay';
import { buildWebGlobalFocusStylesheet } from '@/lib/web-global-focus-styles';
import { flattenPressableStyle, setTestKeyboardFocusModality } from '@/lib/web-keyboard-focus-ring';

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


function createTripForCard(overrides: Partial<TripLike> = {}) {
  const input: TripLike = {
    id: 'trip-card-test',
    name: 'Sommerferie 2027',
    title: 'Sommerferie 2027',
    destination: createDestinationFromText('Madrid'),
    startDate: '2027-07-01',
    endDate: '2027-07-14',
    tripContext: ['Vacation'],
    accommodation: 'hotel',
    laundry: 'yes',
    travelers: [{ id: 't-you', name: 'You', role: 'Adult' }],
    bags: [],
    note: '',
    weather: { mode: 'climate', summary: '', detail: '', high: 20, low: 10 },
    items: [],
    packingMode: 'manual',
    generated: false,
    packingLists: [
      {
        id: 'trip-card-test-list-self',
        packingProfileId: 'trip-card-test-profile-self',
        profileSnapshot: { id: 'trip-card-test-profile-self', name: 'Me', isSelf: true },
        packingMode: 'manual',
        items: [],
      },
    ],
    status: 'upcoming',
    ...overrides,
  };

  return normalizeTrip(input);
}

describe('UpcomingTripCard', () => {
  const originalPlatform = Platform.OS;

  afterEach(() => {
    Object.defineProperty(Platform, 'OS', { configurable: true, value: originalPlatform });
    setTestKeyboardFocusModality(false);
  });
  it('shows custom trip name with destination place under the pin', () => {
    let tree: TestRenderer.ReactTestRenderer | undefined;

    act(() => {
      tree = TestRenderer.create(
        <UpcomingTripCard trip={createTripForCard()} onPress={jest.fn()} />,
      );
    });

    expect(tree!.root.findByProps({ children: 'Sommerferie 2027' })).toBeTruthy();
    expect(tree!.root.findByProps({ children: 'Madrid' })).toBeTruthy();
  });

  it('exposes one primary action with full trip metadata and hides nested progress semantics', () => {
    const onPress = jest.fn();
    let tree: TestRenderer.ReactTestRenderer | undefined;

    act(() => {
      tree = TestRenderer.create(
        <UpcomingTripCard trip={createTripForCard()} onPress={onPress} />,
      );
    });

    const cardButton = tree!.root.find(
      (node) =>
        node.props.accessibilityRole === 'button' &&
        typeof node.props.accessibilityLabel === 'string' &&
        node.props.accessibilityLabel.startsWith('Open packing list'),
    );
    expect(cardButton).toBeTruthy();
    expect(cardButton!.props.accessibilityLabel).toContain('Sommerferie 2027, Madrid');
    expect(cardButton!.props.accessibilityLabel).toContain('packed');

    const progressBars = tree!.root.findAll((node) => node.props.accessibilityRole === 'progressbar');
    expect(progressBars).toHaveLength(0);

    act(() => {
      cardButton!.props.onPress();
    });
    expect(onPress).toHaveBeenCalledWith('trip-card-test');
  });

  it('allows trip metadata to wrap instead of single-line truncation (PW-005A-D4 / A11Y-061)', () => {
    let tree: TestRenderer.ReactTestRenderer | undefined;
    const trip = createTripForCard({
      packingLists: [
        {
          id: 'trip-card-test-list-self',
          packingProfileId: 'trip-card-test-profile-self',
          profileSnapshot: { id: 'trip-card-test-profile-self', name: 'Me', isSelf: true },
          packingMode: 'manual',
          items: [],
        },
        {
          id: 'trip-card-test-list-partner',
          packingProfileId: 'trip-card-test-profile-partner',
          profileSnapshot: { id: 'trip-card-test-profile-partner', name: 'Emilie', isSelf: false },
          packingMode: 'manual',
          items: [],
        },
      ],
    });

    act(() => {
      tree = TestRenderer.create(<UpcomingTripCard trip={trip} onPress={jest.fn()} />);
    });

    const peopleLabel = tree!.root.findByProps({ children: '2 people' });
    expect(peopleLabel.props.numberOfLines).toBeUndefined();

    const metaRow = tree!.root.find(
      (node) =>
        node.props.style &&
        [node.props.style].flat().some((entry) => {
          if (!entry || typeof entry !== 'object') {
            return false;
          }
          return StyleSheet.flatten(entry).flexWrap === 'wrap';
        }),
    );
    expect(metaRow).toBeTruthy();
  });

  it('keeps overflow clipping off the focus host and applies a web keyboard focus ring', () => {
    Object.defineProperty(Platform, 'OS', { configurable: true, value: 'web' });
    const { theme } = jest.requireActual('@/theme') as typeof import('@/theme');
    let tree: TestRenderer.ReactTestRenderer | undefined;

    act(() => {
      tree = TestRenderer.create(
        <UpcomingTripCard trip={createTripForCard()} onPress={jest.fn()} />,
      );
    });

    const cardButton = tree!.root.find(
      (node) =>
        node.props.accessibilityRole === 'button' &&
        typeof node.props.accessibilityLabel === 'string' &&
        node.props.accessibilityLabel.startsWith('Open packing list'),
    )!;
    const restingStyle = flattenPressableStyle(cardButton.props.style, {
      pressed: false,
      focused: false,
    });
    expect(restingStyle?.overflow).toBeUndefined();

    expect(cardButton.props.dataSet).toBeUndefined();
    expect(buildWebGlobalFocusStylesheet()).toContain(theme.colors.focusRing);

    const clipWrap = tree!.root.findAll(
      (node) =>
        node.props.style != null && StyleSheet.flatten(node.props.style)?.overflow === 'hidden',
    );
    expect(clipWrap.length).toBeGreaterThan(0);
    expect(clipWrap.some((node) => StyleSheet.flatten(node.props.style)?.borderRadius === 24)).toBe(
      true,
    );
  });

  it('uses an adaptive hero column with a content-sized contrast scrim (PW-005A-D4A / A11Y-058)', () => {
    let tree: TestRenderer.ReactTestRenderer | undefined;

    act(() => {
      tree = TestRenderer.create(
        <UpcomingTripCard trip={createTripForCard()} onPress={jest.fn()} />,
      );
    });

    const title = tree!.root.findByProps({ children: 'Sommerferie 2027' });
    expect(title.props.numberOfLines).toBeUndefined();

    const heroColumn = tree!.root.find(
      (node) =>
        node.props.style &&
        [node.props.style].flat().some((entry) => {
          if (!entry || typeof entry !== 'object') {
            return false;
          }
          return StyleSheet.flatten(entry).minHeight === TRIP_HERO_MIN_HEIGHT;
        }),
    );
    expect(heroColumn).toBeTruthy();

    const identityPanels = tree!.root
      .findAll((node) => Boolean(node.props.style))
      .filter((node) => {
        const flat = StyleSheet.flatten(node.props.style);
        return (
          flat?.backgroundColor === TRIP_HERO_BOTTOM_OVERLAY_RGBA &&
          flat?.minHeight === TRIP_HERO_IDENTITY_SCRIM_MIN_HEIGHT
        );
      });
    expect(identityPanels.length).toBeGreaterThanOrEqual(1);

    const fillHero = tree!.root.findByProps({ fill: true });
    expect(fillHero).toBeTruthy();
  });
});
