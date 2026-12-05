import React from 'react';
import { Platform } from 'react-native';
import TestRenderer, { act } from 'react-test-renderer';

import { createStoredTripDraft } from '@/domain/trip-drafts-state';
import { DraftPlanningCard } from '@/features/trips/components/draft-planning-card';
import {
  buildDraftCardAccessibilityLabel,
  buildDraftDeleteAccessibilityLabel,
} from '@/features/trips/utils/draft-home-display';
import { buildWebGlobalFocusStylesheet } from '@/lib/web-global-focus-styles';

jest.mock('@expo/vector-icons', () => ({
  Feather: 'Feather',
}));

jest.mock('@/hooks/use-theme', () => {
  const { theme } = jest.requireActual('@/theme') as typeof import('@/theme');
  return { useTheme: () => theme };
});

const stored = createStoredTripDraft();

describe('DraftPlanningCard (PW-005A-E8)', () => {
  it('marks web card actions for the shared inset and menu focus overrides', () => {
    Object.defineProperty(Platform, 'OS', { configurable: true, value: 'web' });
    let tree: TestRenderer.ReactTestRenderer | undefined;

    act(() => {
      tree = TestRenderer.create(
        <DraftPlanningCard stored={stored} onResume={jest.fn()} onDeleteRequest={jest.fn()} />,
      );
    });

    const main = tree!.root.findByProps({
      accessibilityLabel: buildDraftCardAccessibilityLabel(stored),
    });
    const menu = tree!.root.findByProps({
      accessibilityLabel: buildDraftDeleteAccessibilityLabel(stored),
    });
    expect(main?.props.dataSet).toEqual({ pwFocusVariant: 'inset' });
    expect(menu?.props.dataSet).toEqual({ pwFocusAction: 'menu' });
    expect(buildWebGlobalFocusStylesheet()).toContain('[data-pw-focus-variant="inset"]:focus-visible');
  });

  it('hides redundant inner copy from screen readers (PW-005A-F2)', () => {
    let tree: TestRenderer.ReactTestRenderer | undefined;

    act(() => {
      tree = TestRenderer.create(
        <DraftPlanningCard stored={stored} onResume={jest.fn()} onDeleteRequest={jest.fn()} />,
      );
    });

    const hidden = tree!.root.findAll(
      (node) =>
        node.props.accessibilityElementsHidden === true &&
        node.props.importantForAccessibility === 'no-hide-descendants',
    );
    expect(hidden.length).toBeGreaterThanOrEqual(1);
  });
});