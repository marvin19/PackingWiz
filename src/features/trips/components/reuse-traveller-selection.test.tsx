import React from 'react';
import TestRenderer, { act } from 'react-test-renderer';

import { ReuseTravellerSelection } from '@/features/trips/components/reuse-traveller-selection';
import type { ReuseTripTravellerRow } from '@/features/trips/utils/reuse-trip-view-model';

jest.mock('@expo/vector-icons', () => ({
  Feather: 'Feather',
}));

jest.mock('@/hooks/use-theme', () => {
  const { theme } = jest.requireActual('@/theme') as typeof import('@/theme');
  return { useTheme: () => theme };
});

const rows: ReuseTripTravellerRow[] = [
  { listId: 'list-me', profileId: 'p-me', label: 'Me', selected: true },
  { listId: 'list-emilie', profileId: 'p-emilie', label: 'Emilie', selected: false },
];

describe('ReuseTravellerSelection', () => {
  it('preserves checkbox semantics for selected and unselected travellers', () => {
    const onToggle = jest.fn();
    let tree: TestRenderer.ReactTestRenderer | undefined;

    act(() => {
      tree = TestRenderer.create(
        <ReuseTravellerSelection rows={rows} error={null} onToggle={onToggle} onAddPerson={jest.fn()} />,
      );
    });

    const meCheckbox = tree!.root.findByProps({ accessibilityLabel: 'Me, selected' });
    const emilieCheckbox = tree!.root.findByProps({ accessibilityLabel: 'Emilie, not selected' });

    expect(meCheckbox.props.accessibilityRole).toBe('checkbox');
    expect(meCheckbox.props.accessibilityState).toEqual({ checked: true });
    expect(emilieCheckbox.props.accessibilityState).toEqual({ checked: false });

    act(() => {
      emilieCheckbox.props.onPress();
    });
    expect(onToggle).toHaveBeenCalledWith('list-emilie');
  });

  it('exposes the Add person action', () => {
    const onAddPerson = jest.fn();
    let tree: TestRenderer.ReactTestRenderer | undefined;

    act(() => {
      tree = TestRenderer.create(
        <ReuseTravellerSelection rows={rows} error={null} onToggle={jest.fn()} onAddPerson={onAddPerson} />,
      );
    });

    const addPerson = tree!.root.findByProps({ accessibilityLabel: 'Add person' });
    act(() => {
      addPerson.props.onPress();
    });
    expect(onAddPerson).toHaveBeenCalled();
  });
});