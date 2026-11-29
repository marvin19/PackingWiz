import React from 'react';
import TestRenderer, { act } from 'react-test-renderer';

import { ReuseNewTravellerList } from '@/features/trips/components/reuse-new-traveller-list';

jest.mock('@expo/vector-icons', () => ({
  Feather: 'Feather',
}));

jest.mock('@/hooks/use-theme', () => {
  const { theme } = jest.requireActual('@/theme') as typeof import('@/theme');
  return { useTheme: () => theme };
});

describe('ReuseNewTravellerList', () => {
  it('supports removing a newly added traveller', () => {
    const onRemove = jest.fn();
    let tree: TestRenderer.ReactTestRenderer | undefined;

    act(() => {
      tree = TestRenderer.create(
        <ReuseNewTravellerList
          rows={[{ entryId: 'new-1', label: 'Anna', packingModeLabel: 'Generated list' }]}
          onRemove={onRemove}
        />,
      );
    });

    const removeButton = tree!.root.findByProps({
      accessibilityLabel: 'Remove Anna from reuse plan',
    });
    act(() => {
      removeButton.props.onPress();
    });
    expect(onRemove).toHaveBeenCalledWith('new-1');
  });
});