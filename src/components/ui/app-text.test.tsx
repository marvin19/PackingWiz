import React from 'react';
import { Platform, StyleSheet, Text, type TextStyle } from 'react-native';
import TestRenderer, { act } from 'react-test-renderer';

import { AppText } from '@/components/ui/app-text';
import { typography } from '@/theme/typography';

jest.mock('@/hooks/use-theme', () => {
  const { theme } = jest.requireActual('@/theme') as typeof import('@/theme');
  return { useTheme: () => theme };
});

describe('AppText (PW-005A-B6C)', () => {
  const originalPlatform = Platform.OS;

  afterEach(() => {
    Object.defineProperty(Platform, 'OS', { configurable: true, value: originalPlatform });
  });

  it('renders through React Native Text on Web', () => {
    Object.defineProperty(Platform, 'OS', { configurable: true, value: 'web' });

    let tree: TestRenderer.ReactTestRenderer | undefined;
    act(() => {
      tree = TestRenderer.create(
        <AppText variant="bodySmall" color="mutedForeground">
          Hello
        </AppText>,
      );
    });

    expect(tree!.root.findByType(Text)).toBeTruthy();
    expect(tree!.root.findAll((node) => node.type === 'h1')).toHaveLength(0);
  });

  it('applies heading semantics via headingLevel without a custom DOM branch', () => {
    Object.defineProperty(Platform, 'OS', { configurable: true, value: 'web' });

    let tree: TestRenderer.ReactTestRenderer | undefined;
    act(() => {
      tree = TestRenderer.create(
        <AppText headingLevel={1} variant="subheading">
          Where to next?
        </AppText>,
      );
    });

    const text = tree!.root.findByType(Text);
    expect(text.props.accessibilityRole).toBe('header');
    expect(text.props['aria-level']).toBe(1);

    const style = StyleSheet.flatten(text.props.style as TextStyle[]) ?? {};
    expect(style.fontSize).toBe(typography.subheading.fontSize);
    expect(style.lineHeight).toBe(typography.subheading.lineHeight);
  });

  it('uses header role without aria-level on native', () => {
    Object.defineProperty(Platform, 'OS', { configurable: true, value: 'ios' });

    let tree: TestRenderer.ReactTestRenderer | undefined;
    act(() => {
      tree = TestRenderer.create(
        <AppText headingLevel={2} variant="sectionLabel">
          Upcoming
        </AppText>,
      );
    });

    const text = tree!.root.findByType(Text);
    expect(text.props.accessibilityRole).toBe('header');
    expect(text.props['aria-level']).toBeUndefined();
  });

  it('forwards numberOfLines and merged styles', () => {
    let tree: TestRenderer.ReactTestRenderer | undefined;
    act(() => {
      tree = TestRenderer.create(
        <AppText
          headingLevel={1}
          variant="title"
          numberOfLines={2}
          style={{ marginBottom: 12 }}>
          Trip name
        </AppText>,
      );
    });

    const text = tree!.root.findByType(Text);
    expect(text.props.numberOfLines).toBe(2);
    const style = StyleSheet.flatten(text.props.style as TextStyle[]) ?? {};
    expect(style.marginBottom).toBe(12);
    expect(style.fontSize).toBe(typography.title.fontSize);
  });
});