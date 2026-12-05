import React from 'react';
import TestRenderer, { act } from 'react-test-renderer';

import { PackingCategoryItemList } from '@/features/packing/components/packing-category-item-list';

jest.mock('@expo/vector-icons', () => ({
  Feather: 'Feather',
}));

jest.mock('@/hooks/use-theme', () => {
  const { theme } = jest.requireActual('@/theme') as typeof import('@/theme');
  return { useTheme: () => theme };
});

const items = [
  {
    id: 'item-a',
    name: 'Shirt',
    quantity: 1,
    category: 'Clothing' as const,
    packed: false,
    needToBuy: false,
    assignedTo: null,
  },
  {
    id: 'item-b',
    name: 'Pants',
    quantity: 2,
    category: 'Clothing' as const,
    packed: true,
    needToBuy: false,
    assignedTo: null,
  },
];

describe('PackingCategoryItemList semantics (PW-005A-B3)', () => {
  it('exposes packing rows as list items while preserving checkbox semantics when editable', () => {
    let tree: TestRenderer.ReactTestRenderer | undefined;

    act(() => {
      tree = TestRenderer.create(
        <PackingCategoryItemList
          category="Clothing"
          items={items}
          travelers={[]}
          checkboxIntent="packed"
          onCheckboxPress={jest.fn()}
          onOpenSettings={jest.fn()}
        />,
      );
    });

    const list = tree!.root.findByProps({ accessibilityRole: 'list' });
    expect(
      list.findAll(
        (node) =>
          typeof node.type === 'string' && node.props.accessibilityRole === 'listitem',
      ),
    ).toHaveLength(2);

    const checkboxLabels = new Set(
      tree!.root
        .findAll(
          (node) =>
            node.props.accessibilityRole === 'checkbox' &&
            typeof node.props.accessibilityLabel === 'string',
        )
        .map((node) => node.props.accessibilityLabel as string),
    );
    expect(checkboxLabels).toEqual(new Set(['Mark Shirt as packed', 'Mark Pants as not packed']));
  });

  it('preserves read-only row text semantics inside list items', () => {
    let tree: TestRenderer.ReactTestRenderer | undefined;

    act(() => {
      tree = TestRenderer.create(
        <PackingCategoryItemList
          category="Clothing"
          items={[items[1]!]}
          travelers={[]}
          checkboxIntent="packed"
          readOnly
          onCheckboxPress={jest.fn()}
          onOpenSettings={jest.fn()}
        />,
      );
    });

    expect(tree!.root.findByProps({ accessibilityLabel: 'Pants, quantity 2, packed' })).toBeTruthy();
    expect(tree!.root.findAll((node) => node.props.accessibilityRole === 'checkbox')).toHaveLength(0);
  });

  it('uses shopping intent without checkbox roles on read-only rows', () => {
    let tree: TestRenderer.ReactTestRenderer | undefined;

    act(() => {
      tree = TestRenderer.create(
        <PackingCategoryItemList
          category="Clothing"
          items={[
            {
              ...items[0]!,
              packed: false,
              needToBuy: true,
            },
          ]}
          travelers={[]}
          checkboxIntent="purchased"
          readOnly
          onCheckboxPress={jest.fn()}
          onOpenSettings={jest.fn()}
        />,
      );
    });

    expect(
      tree!.root.findByProps({ accessibilityLabel: 'Shirt, to buy, not purchased' }),
    ).toBeTruthy();
    expect(tree!.root.findAll((node) => node.props.accessibilityRole === 'checkbox')).toHaveLength(0);
  });
});