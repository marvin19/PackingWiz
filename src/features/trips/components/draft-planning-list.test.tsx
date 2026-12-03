import React from 'react';
import TestRenderer, { act } from 'react-test-renderer';

import { createStoredTripDraft } from '@/domain/trip-drafts-state';
import { DraftPlanningList } from '@/features/trips/components/draft-planning-list';

jest.mock('@expo/vector-icons', () => ({
  Feather: 'Feather',
}));

jest.mock('@/hooks/use-theme', () => {
  const { theme } = jest.requireActual('@/theme') as typeof import('@/theme');
  return { useTheme: () => theme };
});

jest.mock('react-native-safe-area-context', () => ({
  useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }),
}));

describe('DraftPlanningList (PW-005A-F2)', () => {
  it('uses AccessibleList semantics for draft cards', () => {
    const stored = createStoredTripDraft();

    let tree: TestRenderer.ReactTestRenderer | undefined;
    act(() => {
      tree = TestRenderer.create(
        <DraftPlanningList
          drafts={[stored]}
          onResumeDraft={jest.fn()}
          onDeleteDraft={jest.fn()}
        />,
      );
    });

    const list = tree!.root.findByProps({ accessibilityRole: 'list' });
    expect(
      list.findAll(
        (node) => typeof node.type === 'string' && node.props.accessibilityRole === 'listitem',
      ),
    ).toHaveLength(1);
  });
});