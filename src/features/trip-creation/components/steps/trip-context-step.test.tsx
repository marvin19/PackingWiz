import React from 'react';
import TestRenderer, { act } from 'react-test-renderer';

import { createEmptyTripDraft } from '@/domain/trip-draft';
import { TripContextStep } from '@/features/trip-creation/components/steps/trip-context-step';

jest.mock('@expo/vector-icons', () => ({
  Feather: 'Feather',
}));

jest.mock('@/hooks/use-theme', () => {
  const { theme } = jest.requireActual('@/theme') as typeof import('@/theme');
  return { useTheme: () => theme };
});

jest.mock('@/features/trip-creation/components/add-trip-tags-sheet', () => ({
  AddTripTagsSheet: () => null,
}));

const baseDraft = createEmptyTripDraft('draft-test');

describe('TripContextStep', () => {
  it('groups travel context chips with a labeled collection', () => {
    let tree: TestRenderer.ReactTestRenderer | undefined;

    act(() => {
      tree = TestRenderer.create(
        <TripContextStep draft={baseDraft} onToggleTag={jest.fn()} onAddTag={jest.fn()} />,
      );
    });

    const group = tree!.root.findByProps({ accessibilityLabel: 'Travel context' });
    expect(group.props.accessibilityHint).toBe('Select all tags that apply');

    const businessChip = tree!.root.findByProps({ accessibilityLabel: 'Business' });
    expect(businessChip.props.accessibilityRole).toBe('checkbox');
  });
});