import React from 'react';
import TestRenderer, { act } from 'react-test-renderer';

import type { PackingProfile } from '@/domain/packing-profile';
import { SavedPackingProfileRow } from '@/features/trip-creation/components/saved-packing-profile-row';

jest.mock('@expo/vector-icons', () => ({
  Feather: 'Feather',
}));

jest.mock('@/hooks/use-theme', () => {
  const { theme } = jest.requireActual('@/theme') as typeof import('@/theme');
  return { useTheme: () => theme };
});

const profile: PackingProfile = {
  id: 'p1',
  name: 'Emilie',
  age: 8,
  isSelf: false,
};

describe('SavedPackingProfileRow', () => {
  it('describes the add action with a hint', () => {
    let tree: TestRenderer.ReactTestRenderer | undefined;

    act(() => {
      tree = TestRenderer.create(
        <SavedPackingProfileRow profile={profile} onSelect={jest.fn()} />,
      );
    });

    const row = tree!.root.findByProps({ accessibilityRole: 'button' });
    expect(row.props.accessibilityLabel).toBe('Add Emilie · 8 years to this trip');
    expect(row.props.accessibilityHint).toContain('Adds this person');
  });
});