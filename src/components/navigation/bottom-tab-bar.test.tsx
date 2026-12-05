import React from 'react';
import { Platform, StyleSheet } from 'react-native';
import TestRenderer, { act } from 'react-test-renderer';

import {
  BottomTabBar,
  bottomTabBarContainerPaddingBottom,
} from '@/components/navigation/bottom-tab-bar';

jest.mock('@expo/vector-icons', () => ({
  Feather: 'Feather',
}));

const mockUseSafeAreaInsets = jest.fn(() => ({ top: 0, bottom: 0, left: 0, right: 0 }));

jest.mock('react-native-safe-area-context', () => ({
  useSafeAreaInsets: () => mockUseSafeAreaInsets(),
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

function renderBar(platform: 'ios' | 'android' | 'web', focusedIndex: number) {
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

function nativeTabPressables(tree: TestRenderer.ReactTestRenderer) {
  return tree.root.findAll(
    (node) =>
      typeof node.props.onPress === 'function' &&
      node.props.accessibilityRole === 'button' &&
      typeof node.props.accessibilityLabel === 'string',
  );
}

describe('BottomTabBar semantics (PW-005A-B6F)', () => {
  const originalPlatform = Platform.OS;

  afterEach(() => {
    Object.defineProperty(Platform, 'OS', { configurable: true, value: originalPlatform });
    mockUseSafeAreaInsets.mockReturnValue({ top: 0, bottom: 0, left: 0, right: 0 });
  });

  it('renders native destinations without list wrappers', () => {
    const tree = renderBar('ios', 0);
    expect(
      tree.root.findAll(
        (node) => typeof node.type === 'string' && node.props.accessibilityRole === 'listitem',
      ),
    ).toHaveLength(0);
    expect(
      tree.root.findAll(
        (node) => typeof node.type === 'string' && node.props.accessibilityRole === 'list',
      ),
    ).toHaveLength(0);
    expect(
      tree.root.findAll((node) => node.props.accessibilityRole === 'navigation'),
    ).toHaveLength(0);
    expect(
      tree.root.findAll((node) => node.props.accessibilityLabel === 'Main navigation'),
    ).toHaveLength(0);
  });

  it('uses native button selected state for the active tab', () => {
    const tree = renderBar('ios', 1);
    const packTab = nativeTabPressables(tree).find((node) => node.props.accessibilityLabel === 'Pack');
    expect(packTab?.props.accessibilityState).toEqual({ selected: true });
  });

  it('marks inactive native tabs as not selected', () => {
    const tree = renderBar('ios', 1);
    const inactiveTabs = nativeTabPressables(tree).filter(
      (node) => node.props.accessibilityLabel !== 'Pack',
    );
    expect(inactiveTabs).toHaveLength(2);
    inactiveTabs.forEach((node) => {
      expect(node.props.accessibilityState).toEqual({ selected: false });
    });
  });

  it('exposes one interactive control per native destination with visible labels', () => {
    const tree = renderBar('ios', 0);

    expect(tree.root.findByProps({ children: 'Home' })).toBeTruthy();
    expect(tree.root.findByProps({ children: 'Pack' })).toBeTruthy();
    expect(tree.root.findByProps({ children: 'Profile' })).toBeTruthy();

    const destinations = nativeTabPressables(tree);
    expect(destinations).toHaveLength(3);
    expect(destinations.map((node) => node.props.accessibilityLabel)).toEqual([
      'Home',
      'Pack',
      'Profile',
    ]);
  });

  it('excludes decorative Feather icons from accessibility on native', () => {
    const tree = renderBar('ios', 0);
    const iconNames = new Set(['briefcase', 'package', 'user']);
    const icons = tree.root.findAll(
      (node) => typeof node.props.name === 'string' && iconNames.has(node.props.name),
    );
    expect(icons).toHaveLength(3);
    icons.forEach((node) => {
      expect(node.props.accessible).toBe(false);
      expect(node.props.importantForAccessibility).toBe('no');
    });
  });

  it('exposes Web navigation landmark and list destinations', () => {
    const tree = renderBar('web', 0);
    expect(
      tree.root.findByProps({ accessibilityRole: 'navigation', accessibilityLabel: 'Main navigation' }),
    ).toBeTruthy();
    expect(
      tree.root.findAll(
        (node) => typeof node.type === 'string' && node.props.accessibilityRole === 'listitem',
      ),
    ).toHaveLength(3);
  });

  it('uses asymmetric tab padding on iOS to reduce label bottom whitespace', () => {
    const tree = renderBar('ios', 0);
    const homeTab = nativeTabPressables(tree).find((node) => node.props.accessibilityLabel === 'Home');
    expect(homeTab).toBeTruthy();
    const tabStyle = StyleSheet.flatten(homeTab!.props.style);
    expect(tabStyle?.paddingVertical).toBe(6);
    expect(tabStyle?.paddingBottom).toBe(0);
  });

  it('keeps symmetric tab padding on Android and Web', () => {
    for (const platform of ['android', 'web'] as const) {
      const tree = renderBar(platform, 0);
      const tab =
        platform === 'web'
          ? tree.root
              .findAll((node) => node.props.accessibilityLabel === 'Home')
              .find((node) => node.props.style != null)
          : nativeTabPressables(tree).find((node) => node.props.accessibilityLabel === 'Home');
      const tabStyle = StyleSheet.flatten(tab!.props.style);
      expect(tabStyle?.paddingVertical).toBe(6);
      expect(tabStyle?.paddingBottom).toBeUndefined();
    }
  });

  it('applies compact iOS container padding for typical home-indicator inset', () => {
    expect(bottomTabBarContainerPaddingBottom(34, 8, 'ios')).toBe(24);
    mockUseSafeAreaInsets.mockReturnValue({ top: 0, bottom: 34, left: 0, right: 0 });
    const tree = renderBar('ios', 0);
    const container = tree.root.findAll(
      (node) =>
        typeof node.type === 'string' &&
        node.props.style != null &&
        StyleSheet.flatten(node.props.style)?.paddingTop === 6 &&
        StyleSheet.flatten(node.props.style)?.flexDirection === 'row',
    )[0];
    expect(container).toBeTruthy();
    expect(StyleSheet.flatten(container!.props.style)?.paddingBottom).toBe(24);
  });

  it('keeps iOS container minimum padding when inset is zero', () => {
    expect(bottomTabBarContainerPaddingBottom(0, 8, 'ios')).toBe(8);
    const tree = renderBar('ios', 0);
    const container = tree.root.findAll(
      (node) =>
        typeof node.type === 'string' &&
        node.props.style != null &&
        StyleSheet.flatten(node.props.style)?.paddingTop === 6 &&
        StyleSheet.flatten(node.props.style)?.flexDirection === 'row',
    )[0];
    expect(container).toBeTruthy();
    expect(StyleSheet.flatten(container!.props.style)?.paddingBottom).toBe(8);
  });

  it('keeps full safe-area padding on Android and Web', () => {
    expect(bottomTabBarContainerPaddingBottom(34, 8, 'android')).toBe(34);
    expect(bottomTabBarContainerPaddingBottom(34, 8, 'web')).toBe(34);
    mockUseSafeAreaInsets.mockReturnValue({ top: 0, bottom: 34, left: 0, right: 0 });
    for (const platform of ['android', 'web'] as const) {
      const tree = renderBar(platform, 0);
      const container =
        platform === 'web'
          ? tree.root.findByProps({ accessibilityRole: 'navigation' })
          : tree.root.findAll(
              (node) =>
                typeof node.type === 'string' &&
                node.props.style != null &&
                StyleSheet.flatten(node.props.style)?.paddingTop === 6 &&
                StyleSheet.flatten(node.props.style)?.flexDirection === 'row',
            )[0];
      expect(StyleSheet.flatten(container.props.style)?.paddingBottom).toBe(34);
    }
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
    expect(tree.root.findByProps({ accessibilityLabel: 'Home', href: '/(tabs)' })).toBeTruthy();
    expect(tree.root.findByProps({ accessibilityLabel: 'Pack', href: '/(tabs)/pack' })).toBeTruthy();
    expect(tree.root.findByProps({ children: 'Home' })).toBeTruthy();
    expect(tree.root.findByProps({ children: 'Pack' })).toBeTruthy();
    expect(tree.root.findByProps({ children: 'Profile' })).toBeTruthy();
  });
});