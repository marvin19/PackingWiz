import React from 'react';
import TestRenderer, { act } from 'react-test-renderer';

import type { PackingProfile } from '@/domain/packing-profile';
import { SavedPackingProfileMenuRows } from '@/features/profile/components/saved-packing-profile-menu-rows';

jest.mock('@expo/vector-icons', () => ({
  Feather: 'Feather',
}));

jest.mock('@/hooks/use-theme', () => {
  const { theme } = jest.requireActual('@/theme') as typeof import('@/theme');
  return { useTheme: () => theme };
});

const profiles: PackingProfile[] = [
  {
    id: 'profile-anna',
    name: 'Anna',
    isSelf: false,
    age: 8,
  },
  {
    id: 'profile-emilie',
    name: 'Emilie',
    isSelf: false,
    age: 5,
  },
];

describe('SavedPackingProfileMenuRows semantics (PW-005A-B3)', () => {
  it('groups saved travellers as a list of text rows', () => {
    let tree: TestRenderer.ReactTestRenderer | undefined;

    act(() => {
      tree = TestRenderer.create(<SavedPackingProfileMenuRows profiles={profiles} />);
    });

    const list = tree!.root.findByProps({ accessibilityRole: 'list' });
    expect(
      list.findAll(
        (node) =>
          typeof node.type === 'string' && node.props.accessibilityRole === 'listitem',
      ),
    ).toHaveLength(2);

    expect(tree!.root.findByProps({ accessibilityLabel: 'Anna, 8 years' })).toBeTruthy();
    expect(tree!.root.findByProps({ accessibilityLabel: 'Emilie, 5 years' })).toBeTruthy();
  });
});