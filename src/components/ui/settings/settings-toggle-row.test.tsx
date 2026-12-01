import React from 'react';
import { Switch } from 'react-native';
import TestRenderer, { act } from 'react-test-renderer';

import { SettingsToggleRow } from '@/components/ui/settings/settings-toggle-row';
import { contrastRatio } from '@/theme/contrast-test-utils';

jest.mock('@expo/vector-icons', () => ({
  Feather: 'Feather',
}));

jest.mock('@/hooks/use-theme', () => {
  const { theme } = jest.requireActual('@/theme') as typeof import('@/theme');
  return { useTheme: () => theme };
});

describe('SettingsToggleRow (PW-005A-C4)', () => {
  it('uses calculable track/thumb pairs for off and on (supplied Switch props)', () => {
    const { theme } = jest.requireActual('@/theme') as typeof import('@/theme');
    let tree: TestRenderer.ReactTestRenderer | undefined;

    act(() => {
      tree = TestRenderer.create(
        <SettingsToggleRow
          icon={null}
          label="Notifications"
          value={false}
          onValueChange={jest.fn()}
        />,
      );
    });

    const toggle = tree!.root.findByType(Switch);
    expect(toggle.props.trackColor.false).toBe(theme.colors.controlBorder);
    expect(toggle.props.trackColor.true).toBe(theme.colors.primary);
    expect(toggle.props.thumbColor).toBe(theme.colors.card);
    expect(toggle.props.ios_backgroundColor).toBe(theme.colors.controlBorder);
  });

  it('meets ≥3:1 thumb/track contrast for supplied off/on colors', () => {
    const { colors } = jest.requireActual('@/theme/colors') as typeof import('@/theme/colors');
    expect(contrastRatio(colors.card, colors.controlBorder)).toBeCloseTo(3.324443, 5);
    expect(contrastRatio(colors.card, colors.primary)).toBeCloseTo(5.308865, 5);
  });
});