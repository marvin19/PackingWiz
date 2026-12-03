import React from 'react';
import { Platform, StyleSheet } from 'react-native';
import TestRenderer, { act } from 'react-test-renderer';

import { createDestinationFromText } from '@/domain/destination';
import { normalizeTrip, primaryPackingListId, type TripLike } from '@/domain/trip-compatibility';
import { CommittedTripManagementCard } from '@/features/trips/components/committed-trip-management-card';
import { buildWebGlobalFocusStylesheet } from '@/lib/web-global-focus-styles';
import { setTestKeyboardFocusModality } from '@/lib/web-keyboard-focus-ring';

jest.mock('@expo/vector-icons', () => ({
  Feather: 'Feather',
}));

jest.mock('@/hooks/use-theme', () => {
  const { theme } = jest.requireActual('@/theme') as typeof import('@/theme');
  return { useTheme: () => theme };
});

jest.mock('@/features/trips/components/trip-hero-image', () => ({
  TripHeroImage: 'TripHeroImage',
}));

function createPastTrip(overrides: Partial<TripLike> = {}) {
  const id = overrides.id ?? 'trip-mgmt-card-past';
  return normalizeTrip({
    id,
    name: 'Skiferie',
    title: 'Skiferie',
    destination: createDestinationFromText('Chamonix', 'France'),
    startDate: '2026-01-01',
    endDate: '2026-01-07',
    tripContext: ['Ski'],
    accommodation: 'hotel',
    laundry: 'no',
    travelers: [{ id: 't-you', name: 'You', role: 'Adult' }],
    bags: [],
    note: '',
    weather: { mode: 'climate', summary: '', detail: '', high: 10, low: -2 },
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
    ...overrides,
  } satisfies Partial<TripLike> & { id?: string });
}

describe('CommittedTripManagementCard', () => {
  const referenceDate = new Date('2026-09-04T12:00:00');
  const originalPlatform = Platform.OS;

  afterEach(() => {
    Object.defineProperty(Platform, 'OS', { configurable: true, value: originalPlatform });
    setTestKeyboardFocusModality(false);
  });

  it('allows the destination subtitle to wrap instead of single-line truncation (A11Y-065)', () => {
    let tree: TestRenderer.ReactTestRenderer | undefined;
    const trip = createPastTrip({
      id: 'trip-lisbon-previous',
      name: 'Lisbon City Break',
      title: 'Lisbon City Break',
      destination: createDestinationFromText('Lisbon', 'Portugal'),
    });

    act(() => {
      tree = TestRenderer.create(
        <CommittedTripManagementCard
          trip={trip}
          referenceDate={referenceDate}
          onPress={jest.fn()}
          onOpenMenu={jest.fn()}
        />,
      );
    });

    const location = tree!.root.findByProps({ children: 'Lisbon, Portugal' });
    expect(location.props.numberOfLines).not.toBe(1);
  });

  it('shows full destination subtitle for a distinct custom title', () => {
    let tree: TestRenderer.ReactTestRenderer | undefined;

    act(() => {
      tree = TestRenderer.create(
        <CommittedTripManagementCard
          trip={createPastTrip()}
          referenceDate={referenceDate}
          onPress={jest.fn()}
          onOpenMenu={jest.fn()}
        />,
      );
    });

    expect(tree!.root.findByProps({ children: 'Skiferie' })).toBeTruthy();
    expect(tree!.root.findByProps({ children: 'Chamonix, France' })).toBeTruthy();
    const mainButton = tree!.root.find(
      (node) =>
        typeof node.props.accessibilityLabel === 'string' &&
        node.props.accessibilityLabel.startsWith('View trip, Skiferie, Chamonix, France'),
    );
    expect(mainButton).toBeTruthy();
    expect(mainButton!.props.accessibilityLabel).toContain('Jan 1');
    expect(mainButton!.props.accessibilityLabel).toContain('1 person');
  });

  it('shows country-only subtitle when the title matches the place name', () => {
    let tree: TestRenderer.ReactTestRenderer | undefined;
    const trip = createPastTrip({
      id: 'trip-place-title',
      name: 'Chamonix',
      title: 'Chamonix',
    });

    act(() => {
      tree = TestRenderer.create(
        <CommittedTripManagementCard
          trip={trip}
          referenceDate={referenceDate}
          onPress={jest.fn()}
          onOpenMenu={jest.fn()}
        />,
      );
    });

    expect(tree!.root.findByProps({ children: 'France' })).toBeTruthy();
    expect(
      tree!.root
        .findAll((node) => node.props.children === 'Chamonix, France')
        .filter((node) => node.props.variant === 'bodySmall'),
    ).toHaveLength(0);
  });

  it('omits location pin and subtitle when the title matches the full destination', () => {
    let tree: TestRenderer.ReactTestRenderer | undefined;
    const trip = createPastTrip({
      id: 'trip-full-dest-title',
      name: 'Chamonix, France',
      title: 'Chamonix, France',
    });

    act(() => {
      tree = TestRenderer.create(
        <CommittedTripManagementCard
          trip={trip}
          referenceDate={referenceDate}
          onPress={jest.fn()}
          onOpenMenu={jest.fn()}
        />,
      );
    });

    const locationRows = tree!.root.findAll(
      (node) => node.props.locationLine === 'Chamonix, France' || node.props.locationLine === 'France',
    );
    expect(locationRows).toHaveLength(0);
    const mainButton = tree!.root.find(
      (node) =>
        typeof node.props.accessibilityLabel === 'string' &&
        node.props.accessibilityLabel.startsWith('View trip, Chamonix, France'),
    );
    expect(mainButton).toBeTruthy();
  });

  it('does not clip focus on the card shell and styles independent web focus rings', () => {
    Object.defineProperty(Platform, 'OS', { configurable: true, value: 'web' });
    const { theme } = jest.requireActual('@/theme') as typeof import('@/theme');
    let tree: TestRenderer.ReactTestRenderer | undefined;

    act(() => {
      tree = TestRenderer.create(
        <CommittedTripManagementCard
          trip={createPastTrip()}
          referenceDate={referenceDate}
          onPress={jest.fn()}
          onOpenMenu={jest.fn()}
        />,
      );
    });

    const shell = tree!.root.findAll(
      (node) =>
        typeof node.type === 'string' &&
        node.props.style != null &&
        StyleSheet.flatten(node.props.style)?.flexDirection === 'row',
    )[0];
    expect(shell).toBeTruthy();
    expect(StyleSheet.flatten(shell!.props.style)?.overflow).toBeUndefined();

    const mainButton = tree!.root.find(
      (node) =>
        typeof node.props.accessibilityLabel === 'string' &&
        node.props.accessibilityLabel.startsWith('View trip, Skiferie, Chamonix, France'),
    )!;
    const menuButton = tree!.root.findByProps({ accessibilityLabel: 'Trip options for Skiferie' });

    expect(mainButton.props.dataSet).toEqual({ pwFocusVariant: 'inset' });
    expect(menuButton.props.dataSet).toEqual({ pwFocusAction: 'menu' });
    expect(buildWebGlobalFocusStylesheet()).toContain('[data-pw-focus-variant="inset"]:focus-visible');
    expect(buildWebGlobalFocusStylesheet()).toContain(theme.colors.focusRing);
  });

  it('keeps card open and overflow menu as separate press targets', () => {
    const onPress = jest.fn();
    const onOpenMenu = jest.fn();
    let tree: TestRenderer.ReactTestRenderer | undefined;

    act(() => {
      tree = TestRenderer.create(
        <CommittedTripManagementCard
          trip={createPastTrip({ id: 'trip-actions' })}
          referenceDate={referenceDate}
          onPress={onPress}
          onOpenMenu={onOpenMenu}
        />,
      );
    });

    const mainButton = tree!.root.find(
      (node) =>
        typeof node.props.accessibilityLabel === 'string' &&
        node.props.accessibilityLabel.startsWith('View trip, Skiferie, Chamonix, France'),
    )!;
    const menuButton = tree!.root.findByProps({ accessibilityLabel: 'Trip options for Skiferie' });

    act(() => {
      mainButton.props.onPress();
    });
    expect(onPress).toHaveBeenCalledWith('trip-actions');
    expect(onOpenMenu).not.toHaveBeenCalled();

    act(() => {
      menuButton.props.onPress();
    });
    expect(onOpenMenu).toHaveBeenCalledWith('trip-actions');
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it('exposes a 44pt-wide overflow column for touch targeting', () => {
    let tree: TestRenderer.ReactTestRenderer | undefined;

    act(() => {
      tree = TestRenderer.create(
        <CommittedTripManagementCard
          trip={createPastTrip()}
          referenceDate={referenceDate}
          onPress={jest.fn()}
          onOpenMenu={jest.fn()}
        />,
      );
    });

    const menuButton = tree!.root.findByProps({ accessibilityLabel: 'Trip options for Skiferie' });
    const resolvedStyle =
      typeof menuButton.props.style === 'function'
        ? menuButton.props.style({ pressed: false })
        : menuButton.props.style;
    const flatStyle = Array.isArray(resolvedStyle)
      ? Object.assign({}, ...resolvedStyle.filter(Boolean))
      : resolvedStyle;

    expect(flatStyle?.width).toBe(44);
  });
});