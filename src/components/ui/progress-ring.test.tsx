import React from 'react';
import TestRenderer, { act } from 'react-test-renderer';

import { ProgressRing, ProgressRingLabel } from '@/components/ui/progress-ring';
import {
  progressArcLength,
  progressRingStrokeGeometry,
} from '@/components/ui/progress-ring-geometry';

jest.mock('react-native-svg', () => {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const React = require('react') as typeof import('react');
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const { View } = require('react-native') as typeof import('react-native');
  const MockCircle = (props: Record<string, unknown>) => <View {...props} />;
  return {
    __esModule: true,
    default: (props: Record<string, unknown>) => <View {...props} />,
    Circle: MockCircle,
  };
});

jest.mock('@/hooks/use-theme', () => {
  const { theme } = jest.requireActual('@/theme') as typeof import('@/theme');
  return { useTheme: () => theme };
});

describe('ProgressRing (PW-005A-D3A)', () => {
  it('exposes progressbar semantics with clamped value', () => {
    let tree: TestRenderer.ReactTestRenderer | undefined;

    act(() => {
      tree = TestRenderer.create(
        <ProgressRing value={118}>
          <ProgressRingLabel value={118} />
        </ProgressRing>,
      );
    });

    const progressbar = tree!.root.findByProps({ accessibilityRole: 'progressbar' });
    expect(progressbar.props.accessibilityLabel).toBe('Packing progress');
    expect(progressbar.props.accessibilityValue).toEqual({
      min: 0,
      max: 100,
      now: 100,
      text: '100 percent packed',
    });
  });

  it('announces packed context on the progress value without duplicating the visible label (A11Y-067)', () => {
    let tree: TestRenderer.ReactTestRenderer | undefined;

    act(() => {
      tree = TestRenderer.create(
        <ProgressRing value={5}>
          <ProgressRingLabel value={5} />
        </ProgressRing>,
      );
    });

    const progressbar = tree!.root.findByProps({ accessibilityRole: 'progressbar' });
    expect(progressbar.props.accessibilityValue).toEqual({
      min: 0,
      max: 100,
      now: 5,
      text: '5 percent packed',
    });
    const hiddenDecorativeLayers = tree!.root.findAll(
      (node) =>
        node.props.accessibilityElementsHidden === true &&
        node.props.importantForAccessibility === 'no-hide-descendants',
    );
    expect(hiddenDecorativeLayers.length).toBeGreaterThanOrEqual(2);
  });

  it('renders one track circle at 0% without a progress arc circle', () => {
    const { theme } = jest.requireActual('@/theme') as typeof import('@/theme');
    let tree: TestRenderer.ReactTestRenderer | undefined;

    act(() => {
      tree = TestRenderer.create(
        <ProgressRing value={0}>
          <ProgressRingLabel value={0} />
        </ProgressRing>,
      );
    });

    expect(
      tree!.root.findAll((node) => node.props.stroke === theme.colors.muted && node.props.strokeWidth === 6).length,
    ).toBeGreaterThanOrEqual(1);
    expect(tree!.root.findAll((node) => node.props.strokeDasharray != null)).toHaveLength(0);
  });

  it('uses matching geometry and dash offset for 50% progress', () => {
    const { theme } = jest.requireActual('@/theme') as typeof import('@/theme');
    const { circumference } = progressRingStrokeGeometry(58, 6);
    const expectedOffset = circumference - progressArcLength(circumference, 50);
    let tree: TestRenderer.ReactTestRenderer | undefined;

    act(() => {
      tree = TestRenderer.create(
        <ProgressRing value={50}>
          <ProgressRingLabel value={50} />
        </ProgressRing>,
      );
    });

    const progressCircle = tree!.root.findByProps({ stroke: theme.colors.primary });
    expect(progressCircle.props.r).toBe(26);
    expect(progressCircle.props.cx).toBe(29);
    expect(progressCircle.props.cy).toBe(29);
    expect(progressCircle.props.strokeDashoffset).toBeCloseTo(expectedOffset, 5);
    expect(progressCircle.props.transform).toBe('rotate(-90 29 29)');
  });

  it('renders a full success track at 100% without a partial arc', () => {
    const { theme } = jest.requireActual('@/theme') as typeof import('@/theme');
    let tree: TestRenderer.ReactTestRenderer | undefined;

    act(() => {
      tree = TestRenderer.create(
        <ProgressRing value={100}>
          <ProgressRingLabel value={100} />
        </ProgressRing>,
      );
    });

    expect(
      tree!.root.findAll(
        (node) => node.props.r === 26 && node.props.stroke === theme.colors.success && node.props.strokeWidth === 6,
      ).length,
    ).toBeGreaterThanOrEqual(1);
    expect(tree!.root.findAll((node) => node.props.stroke === theme.colors.primary)).toHaveLength(0);
  });

  it('renders label percentage text', () => {
    let tree: TestRenderer.ReactTestRenderer | undefined;

    act(() => {
      tree = TestRenderer.create(<ProgressRingLabel value={50} />);
    });

    expect(tree!.toJSON()).toMatchObject({ children: ['50', '%'] });
  });
});