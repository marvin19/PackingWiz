import React from 'react';
import TestRenderer, { act } from 'react-test-renderer';

import { Chip } from '@/components/ui/chip';

jest.mock('@expo/vector-icons', () => ({
  Feather: 'Feather',
}));

jest.mock('@/hooks/use-theme', () => {
  const { theme } = jest.requireActual('@/theme') as typeof import('@/theme');
  return { useTheme: () => theme };
});

describe('Chip', () => {
  it('uses checkbox semantics with checked state', () => {
    let tree: TestRenderer.ReactTestRenderer | undefined;

    act(() => {
      tree = TestRenderer.create(
        <Chip label="Business" selected onPress={jest.fn()} />,
      );
    });

    const control = tree!.root.findByProps({ accessibilityLabel: 'Business' });
    expect(control.props.accessibilityRole).toBe('checkbox');
    expect(control.props.accessibilityState).toEqual({ checked: true });
  });
});