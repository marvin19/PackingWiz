import React from 'react';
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
});