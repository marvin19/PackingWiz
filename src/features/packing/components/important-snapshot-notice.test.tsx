import React from 'react';
import TestRenderer, { act } from 'react-test-renderer';

import { ImportantSnapshotNotice } from '@/features/packing/components/important-snapshot-notice';

jest.mock('@expo/vector-icons', () => ({
  Feather: 'Feather',
}));

jest.mock('@/hooks/use-theme', () => {
  const { theme } = jest.requireActual('@/theme') as typeof import('@/theme');
  return { useTheme: () => theme };
});

describe('ImportantSnapshotNotice (PW-005A-C3)', () => {
  it('renders Update action with importantActionForeground on solid important fill', () => {
    const { theme } = jest.requireActual('@/theme') as typeof import('@/theme');
    let tree: TestRenderer.ReactTestRenderer | undefined;

    act(() => {
      tree = TestRenderer.create(
        <ImportantSnapshotNotice onUpdate={jest.fn()} onKeepCurrent={jest.fn()} />,
      );
    });

    const updateButton = tree!.root.findByProps({ accessibilityLabel: 'Update this list' });
    const styleProp = updateButton.props.style;
    const resolvedStyle = typeof styleProp === 'function' ? styleProp({ pressed: false }) : styleProp;
    const buttonStyle = [resolvedStyle].flat();
    expect(
      buttonStyle.some(
        (entry) =>
          entry &&
          typeof entry === 'object' &&
          'backgroundColor' in entry &&
          entry.backgroundColor === theme.colors.important,
      ),
    ).toBe(true);

    const label = updateButton.find(
      (node) =>
        Array.isArray(node.props.style) &&
        node.props.style.some(
          (entry: { color?: string }) => entry?.color === theme.colors.importantActionForeground,
        ),
    );
    expect(label).toBeTruthy();
  });
});