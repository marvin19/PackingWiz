import React from 'react';
import { Platform } from 'react-native';
import TestRenderer, { act } from 'react-test-renderer';

import { HomeViewAllLink } from '@/features/trips/components/home-view-all-link';

jest.mock('@/hooks/use-theme', () => {
  const { theme } = jest.requireActual('@/theme') as typeof import('@/theme');
  return { useTheme: () => theme };
});

jest.mock('expo-router', () => {
  const React = jest.requireActual<typeof import('react')>('react');
  return {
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

describe('HomeViewAllLink semantics (PW-005A-B4A)', () => {
  const originalPlatform = Platform.OS;

  afterEach(() => {
    Object.defineProperty(Platform, 'OS', { configurable: true, value: originalPlatform });
  });

  it('uses a button on native and passes through href anchor data on Web', () => {
    const onPress = jest.fn();

    Object.defineProperty(Platform, 'OS', { configurable: true, value: 'ios' });
    let nativeTree: TestRenderer.ReactTestRenderer | undefined;
    act(() => {
      nativeTree = TestRenderer.create(
        <HomeViewAllLink
          label="View all"
          accessibilityLabel="View all trips"
          href="/trip/browse"
          onPress={onPress}
        />,
      );
    });
    const nativeButton = nativeTree!.root.findByProps({ accessibilityRole: 'button' });
    expect(nativeButton.props.onPress).toBeDefined();
    act(() => {
      nativeButton.props.onPress();
    });
    expect(onPress).toHaveBeenCalledTimes(1);

    Object.defineProperty(Platform, 'OS', { configurable: true, value: 'web' });
    let webTree: TestRenderer.ReactTestRenderer | undefined;
    act(() => {
      webTree = TestRenderer.create(
        <HomeViewAllLink
          label="View all"
          accessibilityLabel="View all trips"
          href="/trip/browse"
          onPress={onPress}
        />,
      );
    });
    expect(webTree!.root.findByProps({ href: '/trip/browse', accessibilityRole: 'button' })).toBeTruthy();
    expect(webTree!.root.findByProps({ accessibilityRole: 'button' }).props.onPress).toBeUndefined();
  });
});