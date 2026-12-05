import React from 'react';
import { Platform } from 'react-native';
import TestRenderer, { act } from 'react-test-renderer';

import { SectionTitle } from '@/components/ui/section-title';

jest.mock('@/hooks/use-theme', () => {
  const { theme } = jest.requireActual('@/theme') as typeof import('@/theme');
  return { useTheme: () => theme };
});

describe('SectionTitle semantics (PW-005A-B3)', () => {
  it('marks section labels as headers without altering visible text', () => {
    let tree: TestRenderer.ReactTestRenderer | undefined;

    act(() => {
      tree = TestRenderer.create(<SectionTitle>Upcoming</SectionTitle>);
    });

    expect(tree!.root.findByProps({ accessibilityRole: 'header', children: 'Upcoming' })).toBeTruthy();
  });

  it('uses aria-level 2 for section headings on Web', () => {
    const originalPlatform = Platform.OS;
    Object.defineProperty(Platform, 'OS', { configurable: true, value: 'web' });
    let tree: TestRenderer.ReactTestRenderer | undefined;

    act(() => {
      tree = TestRenderer.create(<SectionTitle>Upcoming</SectionTitle>);
    });

    expect(tree!.root.findByProps({ accessibilityRole: 'header', 'aria-level': 2, children: 'Upcoming' })).toBeTruthy();
    Object.defineProperty(Platform, 'OS', { configurable: true, value: originalPlatform });
  });
});