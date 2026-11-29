import React from 'react';
import { Platform } from 'react-native';
import TestRenderer, { act } from 'react-test-renderer';

import { BottomTabBar } from '@/components/navigation/bottom-tab-bar';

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

jest.mock('expo-router', () => {
  const React = jest.requireActual<typeof import('react')>('react');
  return {
    Tabs: 'Tabs',
    Link: ({
      href,
      asChild,
      children,
    }: {
      href: string;
      asChild?: boolean;
      children: React.ReactElement;
    }) =>
      asChild ? React.cloneElement(children, { href } as Record<string, unknown>) : children,
  };
});

type TabBarProps = Parameters<NonNullable<React.ComponentProps<typeof import('expo-router').Tabs>['tabBar']>>[0];

const routes = [
  { key: 'index', name: 'index' },
  { key: 'pack', name: 'pack' },
  { key: 'profile', name: 'profile' },
] as const;

function renderBar(platform: 'ios' | 'web', focusedIndex: number) {
  Object.defineProperty(Platform, 'OS', { configurable: true, value: platform });
  let tree: TestRenderer.ReactTestRenderer | undefined;

  act(() => {
    tree = TestRenderer.create(
      <BottomTabBar
        {...({
          state: {
            index: focusedIndex,
            routes: [...routes],
            type: 'tab',
            stale: false,
            key: 'tab-state',
          },
          navigateToTab: jest.fn(),
          descriptors: {},
          emitter: { emit: jest.fn() },
          insets: { top: 0, bottom: 0, left: 0, right: 0 },
        } as unknown as TabBarProps)}
      />,
    );
  });

  return tree!;
}

describe('BottomTabBar semantics (PW-005A-B4A)', () => {
  const originalPlatform = Platform.OS;

  afterEach(() => {
    Object.defineProperty(Platform, 'OS', { configurable: true, value: originalPlatform });
  });

  it('exposes navigation landmark and list destinations', () => {
    const tree = renderBar('ios', 0);
    expect(
      tree.root.findByProps({ accessibilityRole: 'navigation', accessibilityLabel: 'Main navigation' }),
    ).toBeTruthy();
    expect(
      tree.root.findAll(
        (node) => typeof node.type === 'string' && node.props.accessibilityRole === 'listitem',
      ),
    ).toHaveLength(3);
  });

  it('uses native button selected state for the active tab', () => {
    const tree = renderBar('ios', 1);
    expect(
      tree.root.findByProps({ accessibilityLabel: 'Pack', accessibilityRole: 'button' }).props
        .accessibilityState,
    ).toEqual({ selected: true });
  });

  it('renders Web anchors for inactive tabs and aria-current for the active tab', () => {
    const tree = renderBar('web', 2);

    expect(
      tree.root.findByProps({
        accessibilityLabel: 'Profile',
        'aria-current': 'page',
        accessibilityRole: 'text',
      }),
    ).toBeTruthy();
    expect(tree.root.findByProps({ accessibilityLabel: 'Trips', href: '/(tabs)' })).toBeTruthy();
    expect(tree.root.findByProps({ accessibilityLabel: 'Pack', href: '/(tabs)/pack' })).toBeTruthy();
  });
});