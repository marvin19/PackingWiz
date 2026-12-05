import React from 'react';
import { Platform } from 'react-native';
import TestRenderer, { act } from 'react-test-renderer';

import { SettingsLinkRow } from '@/components/ui/settings/settings-link-row';

jest.mock('@expo/vector-icons', () => ({
  Feather: 'Feather',
}));

jest.mock('@/hooks/use-theme', () => {
  const { theme } = jest.requireActual('@/theme') as typeof import('@/theme');
  return { useTheme: () => theme };
});

describe('SettingsLinkRow semantics (PW-005A-B4A)', () => {
  const originalPlatform = Platform.OS;

  afterEach(() => {
    Object.defineProperty(Platform, 'OS', { configurable: true, value: originalPlatform });
  });

  it('uses button semantics for sheet triggers even on Web', () => {
    Object.defineProperty(Platform, 'OS', { configurable: true, value: 'web' });
    const onPress = jest.fn();

    let tree: TestRenderer.ReactTestRenderer | undefined;
    act(() => {
      tree = TestRenderer.create(
        <SettingsLinkRow
          icon={<></>}
          label="Important for Anna"
          hint="Not set up"
          onPress={onPress}
        />,
      );
    });

    expect(
      tree!.root.findByProps({ accessibilityRole: 'button', accessibilityLabel: 'Important for Anna, Not set up' }),
    ).toBeTruthy();
    expect(tree!.root.findAll((node) => node.props.href !== undefined)).toHaveLength(0);
  });
});