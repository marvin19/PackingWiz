import React from 'react';
import TestRenderer, { act } from 'react-test-renderer';

import type { PackingProfile } from '@/domain/packing-profile';
import { PackingProfileRow } from '@/features/trip-creation/components/packing-profile-row';

jest.mock('@expo/vector-icons', () => ({
  Feather: 'Feather',
}));

jest.mock('@/hooks/use-theme', () => {
  const { theme } = jest.requireActual('@/theme') as typeof import('@/theme');
  return { useTheme: () => theme };
});

const profile: PackingProfile = {
  id: 'profile-anna',
  name: 'Anna',
  age: 8,
  isSelf: false,
};

describe('PackingProfileRow', () => {
  it('renders the shared Step 4 row layout after style extraction', () => {
    let tree: TestRenderer.ReactTestRenderer | undefined;

    act(() => {
      tree = TestRenderer.create(
        <PackingProfileRow profile={profile} canRemove onRemove={jest.fn()} />,
      );
    });

    expect(tree!.root.findByProps({ children: 'Anna · 8 years' })).toBeTruthy();
    expect(tree!.root.findByProps({ accessibilityLabel: 'Remove Anna' })).toBeTruthy();
  });
});