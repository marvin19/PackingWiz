import React from 'react';
import { StyleSheet } from 'react-native';
import TestRenderer, { act } from 'react-test-renderer';

import { SummaryFooter } from '@/features/trip-creation/components/summary-footer';

jest.mock('@expo/vector-icons', () => ({
  Feather: 'Feather',
}));

jest.mock('react-native-safe-area-context', () => ({
  useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }),
}));

jest.mock('@/hooks/use-theme', () => {
  const { theme } = jest.requireActual('@/theme') as typeof import('@/theme');
  return { useTheme: () => theme };
});

describe('SummaryFooter generate action (PW-005A-D5 / A11Y-059)', () => {
  it('uses a wrapping icon+label row inside a full-width primary button', () => {
    let tree: TestRenderer.ReactTestRenderer | undefined;

    act(() => {
      tree = TestRenderer.create(
        <SummaryFooter onGenerate={jest.fn()} onManualCreate={jest.fn()} />,
      );
    });

    const generateButton = tree!.root.findByProps({ accessibilityLabel: 'Generate my packing list' });
    const resolvedButtonStyle =
      typeof generateButton.props.style === 'function'
        ? StyleSheet.flatten(generateButton.props.style({ pressed: false }))
        : StyleSheet.flatten(generateButton.props.style);
    expect(resolvedButtonStyle.width).toBe('100%');
    expect(resolvedButtonStyle.minHeight).toBeGreaterThanOrEqual(44);

    const wrappingRows = tree!.root
      .findAll((node) => Boolean(node.props.style))
      .filter((node) => StyleSheet.flatten(node.props.style)?.flexWrap === 'wrap');
    expect(wrappingRows.length).toBeGreaterThanOrEqual(1);

    const label = tree!.root.findByProps({ children: 'Generate my packing list' });
    expect(label.props.numberOfLines).toBeUndefined();
    expect(StyleSheet.flatten(label.props.style).flexShrink).toBe(1);

    expect(tree!.root.findByProps({ name: 'star', size: 20, accessibilityElementsHidden: true })).toBeTruthy();
  });

  it('keeps plural generate label and manual create controls accessible', () => {
    const onGenerate = jest.fn();
    const onManualCreate = jest.fn();
    let tree: TestRenderer.ReactTestRenderer | undefined;

    act(() => {
      tree = TestRenderer.create(
        <SummaryFooter
          multiplePackingLists
          onGenerate={onGenerate}
          onManualCreate={onManualCreate}
        />,
      );
    });

    const generateButton = tree!.root.findByProps({ accessibilityLabel: 'Generate my packing lists' });
    act(() => {
      generateButton.props.onPress();
    });
    expect(onGenerate).toHaveBeenCalledTimes(1);

    const manualButton = tree!.root.findByProps({ accessibilityLabel: 'Create packing lists manually' });
    expect(manualButton.props.accessibilityState?.disabled).not.toBe(true);
    act(() => {
      manualButton.props.onPress();
    });
    expect(onManualCreate).toHaveBeenCalledTimes(1);
  });
});