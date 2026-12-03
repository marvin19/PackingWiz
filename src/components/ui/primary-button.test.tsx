import React from 'react';
import { Platform, StyleSheet } from 'react-native';
import TestRenderer, { act } from 'react-test-renderer';

import { PrimaryButton } from '@/components/ui/primary-button';
import { WEB_FOCUS_RING_OFFSET, WEB_FOCUS_RING_WIDTH } from '@/lib/web-focus';

jest.mock('@/hooks/use-theme', () => {
  const { theme } = jest.requireActual('@/theme') as typeof import('@/theme');
  return { useTheme: () => theme };
});

describe('PrimaryButton (PW-005A-D6A / D6-001)', () => {
  it('does not cap the label to a single line and centers multiline copy', () => {
    const longLabel = 'Create packing lists manually for everyone on this trip';
    let tree: TestRenderer.ReactTestRenderer | undefined;

    act(() => {
      tree = TestRenderer.create(<PrimaryButton label={longLabel} onPress={jest.fn()} />);
    });

    const label = tree!.root.findByProps({ children: longLabel });
    expect(label.props.numberOfLines).toBeUndefined();
    const labelStyle = StyleSheet.flatten(label.props.style);
    expect(labelStyle.textAlign).toBe('center');
    expect(labelStyle.alignSelf).toBe('stretch');
  });

  it('preserves role, accessible name, disabled state and press handling', () => {
    const onPress = jest.fn();
    let tree: TestRenderer.ReactTestRenderer | undefined;

    act(() => {
      tree = TestRenderer.create(
        <PrimaryButton label="Continue" disabled onPress={onPress} />,
      );
    });

    const button = tree!.root.findByProps({ accessibilityRole: 'button', accessibilityLabel: 'Continue' });
    const resolvedStyle =
      typeof button.props.style === 'function'
        ? StyleSheet.flatten(button.props.style({ pressed: false }))
        : StyleSheet.flatten(button.props.style);
    expect(resolvedStyle.minHeight).toBeGreaterThanOrEqual(44);
    expect(button.props.accessibilityState?.disabled).toBe(true);
    expect(button.props.disabled).toBe(true);

    let enabledTree: TestRenderer.ReactTestRenderer | undefined;
    act(() => {
      enabledTree = TestRenderer.create(<PrimaryButton label="Add item" onPress={onPress} />);
    });
    const enabledButton = enabledTree!.root.findByProps({ accessibilityLabel: 'Add item' });
    act(() => {
      enabledButton.props.onPress();
    });
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it('shows an enabled Continue focus ring on web when keyboard-focused', () => {
    const originalPlatform = Platform.OS;
    Object.defineProperty(Platform, 'OS', { configurable: true, value: 'web' });
    const { theme } = jest.requireActual('@/theme') as typeof import('@/theme');
    const { resolveWebFocusRingStyle } = jest.requireActual('@/lib/web-focus') as typeof import('@/lib/web-focus');
    const continueRing = resolveWebFocusRingStyle({
      focused: true,
      borderRadius: 16,
      palette: theme.colors,
      surface: 'default',
      showPolicy: 'while-focused',
    });
    expect(continueRing.outlineWidth).toBe(WEB_FOCUS_RING_WIDTH);
    expect(continueRing.outlineColor).toBe(theme.colors.focusRing);
    expect(continueRing.outlineOffset).toBe(WEB_FOCUS_RING_OFFSET);

    Object.defineProperty(Platform, 'OS', { configurable: true, value: originalPlatform });
  });
});