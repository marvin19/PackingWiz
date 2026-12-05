import React from 'react';
import { PixelRatio } from 'react-native';
import TestRenderer, { act } from 'react-test-renderer';

import { TripIdentityLocationRow } from '@/features/trips/components/trip-identity-location-row';
import { typography } from '@/theme/typography';

jest.mock('@expo/vector-icons', () => ({
  Feather: 'Feather',
}));

jest.mock('@/hooks/use-theme', () => {
  const { theme } = jest.requireActual('@/theme') as typeof import('@/theme');
  return { useTheme: () => theme };
});

describe('TripIdentityLocationRow (PW-005A-D4)', () => {
  it('does not apply a maxFontSizeMultiplier cap to the location line', () => {
    let tree: TestRenderer.ReactTestRenderer | undefined;

    act(() => {
      tree = TestRenderer.create(
        <TripIdentityLocationRow locationLine="Norefjell, Norway" pinColor="#626970" />,
      );
    });

    const location = tree!.root.findByProps({ children: 'Norefjell, Norway' });
    expect(location.props.maxFontSizeMultiplier).toBeUndefined();
  });

  it('offsets the pin using the scaled bodySmall line height', () => {
    const fontScale = PixelRatio.getFontScale();
    const expectedOffset = Math.max(
      0,
      Math.round((typography.bodySmall.lineHeight * fontScale - 14) / 2),
    );
    let tree: TestRenderer.ReactTestRenderer | undefined;

    act(() => {
      tree = TestRenderer.create(
        <TripIdentityLocationRow locationLine="Madrid" pinColor="#626970" />,
      );
    });

    const pinWrap = tree!.root.find(
      (node) =>
        node.props.style &&
        [node.props.style].flat().some(
          (entry) => entry && typeof entry === 'object' && entry.paddingTop === expectedOffset,
        ),
    );
    expect(pinWrap).toBeTruthy();
  });
});