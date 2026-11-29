import React from 'react';
import TestRenderer, { act } from 'react-test-renderer';

import { PackingCategorySection } from '@/features/packing/components/packing-category-section';

jest.mock('@expo/vector-icons', () => ({
  Feather: 'Feather',
}));

jest.mock('@/hooks/use-theme', () => {
  const { theme } = jest.requireActual('@/theme') as typeof import('@/theme');
  return { useTheme: () => theme };
});

jest.mock('@/hooks/use-trips', () => ({
  useTrips: () => ({ togglePacked: jest.fn() }),
}));

const sampleItem = {
  id: 'i-1',
  name: 'Shirt',
  quantity: 1,
  category: 'Clothing' as const,
  packed: false,
  needToBuy: false,
  assignedTo: null,
};

describe('PackingCategorySection collapsed semantics (PW-005A-B3)', () => {
  it('does not render item list targets when collapsed', () => {
    let tree: TestRenderer.ReactTestRenderer | undefined;

    act(() => {
      tree = TestRenderer.create(
        <PackingCategorySection
          category="Clothing"
          items={[sampleItem]}
          travelers={[]}
          collapsed
          onToggleCollapsed={jest.fn()}
          onOpenSettings={jest.fn()}
        />,
      );
    });

    expect(tree!.root.findAll((node) => node.props.accessibilityRole === 'list')).toHaveLength(0);
    expect(tree!.root.findAll((node) => node.props.accessibilityRole === 'checkbox')).toHaveLength(0);
  });
});