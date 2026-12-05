import React from 'react';
import TestRenderer, { act } from 'react-test-renderer';

import { WizardProgress } from '@/features/trip-creation/components/wizard-progress';

jest.mock('@/hooks/use-theme', () => {
  const { theme } = jest.requireActual('@/theme') as typeof import('@/theme');
  return { useTheme: () => theme };
});

describe('WizardProgress', () => {
  it('exposes a single step progress announcement and hides decorative progress from assistive tech', () => {
    let tree: TestRenderer.ReactTestRenderer | undefined;

    act(() => {
      tree = TestRenderer.create(<WizardProgress step={2} totalSteps={7} />);
    });

    const progressHost = tree!.root.findByProps({ accessibilityLabel: 'Step 3 of 7' });
    expect(progressHost.props.accessibilityRole).toBe('text');

    const progressBar = tree!.root.findByProps({ decorativeForScreenReader: true });
    expect(progressBar).toBeTruthy();
  });
});