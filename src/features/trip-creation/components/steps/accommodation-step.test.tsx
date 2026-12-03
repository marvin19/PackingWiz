import React from 'react';
import { Platform } from 'react-native';
import TestRenderer, { act } from 'react-test-renderer';

import { createEmptyTripDraft } from '@/domain/trip-draft';
import { AccommodationStep } from '@/features/trip-creation/components/steps/accommodation-step';

jest.mock('@expo/vector-icons', () => ({
  Feather: 'Feather',
}));

jest.mock('@/hooks/use-theme', () => {
  const { theme } = jest.requireActual('@/theme') as typeof import('@/theme');
  return { useTheme: () => theme };
});

const baseDraft = createEmptyTripDraft('draft-test');

describe('AccommodationStep', () => {
  it('exposes accommodation as a radio group and laundry as a labeled radio list', () => {
    let tree: TestRenderer.ReactTestRenderer | undefined;

    act(() => {
      tree = TestRenderer.create(
        <AccommodationStep
          draft={baseDraft}
          onSelectAccommodation={jest.fn()}
          onSelectLaundry={jest.fn()}
        />,
      );
    });

    const accommodationGroup = tree!.root.findByProps({ accessibilityLabel: 'Accommodation' });
    expect(accommodationGroup.props.accessibilityRole).toBe('radiogroup');

    const laundryGroup = tree!.root.findByProps({ accessibilityLabel: 'Laundry options' });
    expect(laundryGroup.props.accessibilityRole).toBe('radiogroup');

    const hotelOption = tree!.root.findAll(
      (node) => node.props.accessibilityRole === 'radio',
    );
    expect(hotelOption.length).toBeGreaterThan(0);
  });

  it('assigns a single web tab stop per radio group on web', () => {
    const originalPlatform = Platform.OS;
    Object.defineProperty(Platform, 'OS', { configurable: true, value: 'web' });
    let tree: TestRenderer.ReactTestRenderer | undefined;

    act(() => {
      tree = TestRenderer.create(
        <AccommodationStep
          draft={baseDraft}
          onSelectAccommodation={jest.fn()}
          onSelectLaundry={jest.fn()}
        />,
      );
    });

    const hotelRadio = tree!.root.findByProps({ accessibilityLabel: 'Hotel' });
    const yesRadio = tree!.root.findByProps({ accessibilityLabel: 'Yes' });
    expect(hotelRadio.props.onKeyDown).toBeDefined();
    expect(yesRadio.props.onKeyDown).toBeDefined();
    expect(hotelRadio.props.tabIndex).toBe(0);
    expect(yesRadio.props.tabIndex).toBe(0);
    Object.defineProperty(Platform, 'OS', { configurable: true, value: originalPlatform });
  });
});