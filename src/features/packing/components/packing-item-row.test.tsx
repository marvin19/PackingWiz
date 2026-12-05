import React from 'react';
import { View } from 'react-native';
import TestRenderer, { act } from 'react-test-renderer';

import type { PackingItem } from '@/domain/packing-item';
import { PackingItemRow } from '@/features/packing/components/packing-item-row';
import { hitSlopToMinTouchTarget } from '@/lib/compact-touch-target';

jest.mock('@expo/vector-icons', () => ({
  Feather: 'Feather',
}));

jest.mock('@/hooks/use-theme', () => {
  const { theme } = jest.requireActual('@/theme') as typeof import('@/theme');
  return { useTheme: () => theme };
});

const baseItem: PackingItem = {
  id: 'item-1',
  name: 'Rain jacket',
  quantity: 1,
  category: 'Clothing',
  packed: true,
  needToBuy: false,
  assignedTo: null,
};

describe('PackingItemRow read-only (PW-004E-B)', () => {
  it('uses static status text and hides settings when readOnly', async () => {
    const onCheckboxPress = jest.fn();
    const onOpenSettings = jest.fn();
    let tree: TestRenderer.ReactTestRenderer;

    await act(async () => {
      tree = TestRenderer.create(
        <PackingItemRow
          item={baseItem}
          travelers={[]}
          checkboxIntent="packed"
          readOnly
          onCheckboxPress={onCheckboxPress}
          onOpenSettings={onOpenSettings}
        />,
      );
    });

    const checkboxNodes = tree!.root.findAll(
      (node) => node.props.accessibilityRole === 'checkbox',
    );
    expect(checkboxNodes).toHaveLength(0);

    const row = tree!.root.find((node) => node.props.accessibilityLabel === 'Rain jacket, packed');
    expect(row).toBeTruthy();

    const settingsNodes = tree!.root.findAll(
      (node) =>
        typeof node.props.accessibilityLabel === 'string' &&
        node.props.accessibilityLabel.includes('Packing item settings'),
    );
    expect(settingsNodes).toHaveLength(0);
  });

  it('applies historical row surface when readOnly', async () => {
    let tree: TestRenderer.ReactTestRenderer;

    await act(async () => {
      tree = TestRenderer.create(
        <PackingItemRow
          item={{ ...baseItem, packed: false }}
          travelers={[]}
          checkboxIntent="packed"
          readOnly
          onCheckboxPress={jest.fn()}
          onOpenSettings={jest.fn()}
        />,
      );
    });

    const rowViews = tree!.root.findAll(
      (node) =>
        node.props.style &&
        [node.props.style].flat().some(
          (entry) =>
            entry &&
            typeof entry === 'object' &&
            'backgroundColor' in entry &&
            entry.backgroundColor != null,
        ),
    );
    expect(rowViews.length).toBeGreaterThan(0);
  });

  it('keeps interactive checkbox when not readOnly', async () => {
    let tree: TestRenderer.ReactTestRenderer;

    await act(async () => {
      tree = TestRenderer.create(
        <PackingItemRow
          item={{ ...baseItem, packed: false }}
          travelers={[]}
          checkboxIntent="packed"
          onCheckboxPress={jest.fn()}
          onOpenSettings={jest.fn()}
        />,
      );
    });

    const checkboxNodes = tree!.root.findAll(
      (node) => node.props.accessibilityRole === 'checkbox',
    );
    expect(checkboxNodes.length).toBeGreaterThan(0);
  });

  it('announces quantity, badges, traveller and note on read-only rows', async () => {
    let tree: TestRenderer.ReactTestRenderer;

    await act(async () => {
      tree = TestRenderer.create(
        <PackingItemRow
          item={{
            ...baseItem,
            packed: false,
            quantity: 2,
            source: 'important',
            needToBuy: true,
            note: ' Waterproof ',
            assignedTo: 't-anna',
          }}
          travelers={[{ id: 't-anna', name: 'Anna', role: 'Adult' }]}
          checkboxIntent="packed"
          readOnly
          onCheckboxPress={jest.fn()}
          onOpenSettings={jest.fn()}
        />,
      );
    });

    const row = tree!.root.findByProps({
      accessibilityLabel:
        'Rain jacket, quantity 2, not packed, important, buy, for Anna, note, Waterproof',
    });
    expect(row.props.accessibilityRole).toBe('text');
  });

  it('uses shopping semantics on read-only purchased rows', async () => {
    let tree: TestRenderer.ReactTestRenderer;

    await act(async () => {
      tree = TestRenderer.create(
        <PackingItemRow
          item={{ ...baseItem, packed: false, needToBuy: true }}
          travelers={[]}
          checkboxIntent="purchased"
          readOnly
          onCheckboxPress={jest.fn()}
          onOpenSettings={jest.fn()}
        />,
      );
    });

    expect(
      tree!.root.findByProps({ accessibilityLabel: 'Rain jacket, to buy, not purchased' }).props
        .accessibilityRole,
    ).toBe('text');
  });
});

describe('PackingItemRow contrast tokens (PW-005A-C3)', () => {
  it('uses controlBorder for unchecked checkboxes', async () => {
    const { theme } = jest.requireActual('@/theme') as typeof import('@/theme');
    let tree: TestRenderer.ReactTestRenderer | undefined;

    await act(async () => {
      tree = TestRenderer.create(
        <PackingItemRow
          item={{ ...baseItem, packed: false }}
          travelers={[]}
          checkboxIntent="packed"
          onCheckboxPress={jest.fn()}
          onOpenSettings={jest.fn()}
        />,
      );
    });

    const checkbox = tree!.root.find((node) => node.props.accessibilityRole === 'checkbox');
    const checkboxStyle = [checkbox.props.style].flat();
    expect(
      checkboxStyle.some(
        (entry) =>
          entry &&
          typeof entry === 'object' &&
          'borderColor' in entry &&
          entry.borderColor === theme.colors.controlBorder,
      ),
    ).toBe(true);
  });

  it('omits row-level opacity on packed editable rows', async () => {
    const { theme } = jest.requireActual('@/theme') as typeof import('@/theme');
    let tree: TestRenderer.ReactTestRenderer | undefined;

    await act(async () => {
      tree = TestRenderer.create(
        <PackingItemRow
          item={{ ...baseItem, packed: true }}
          travelers={[]}
          checkboxIntent="packed"
          onCheckboxPress={jest.fn()}
          onOpenSettings={jest.fn()}
        />,
      );
    });

    const checkbox = tree!.root.find((node) => node.props.accessibilityRole === 'checkbox');
    let rowSurface = checkbox.parent;
    while (rowSurface && rowSurface.type !== View) {
      rowSurface = rowSurface.parent;
    }
    while (rowSurface) {
      const styles = [rowSurface.props.style].flat();
      const hasMutedBackground = styles.some(
        (entry) =>
          entry &&
          typeof entry === 'object' &&
          'backgroundColor' in entry &&
          entry.backgroundColor === theme.colors.muted,
      );
      if (hasMutedBackground) {
        expect(
          styles.some(
            (entry) =>
              entry &&
              typeof entry === 'object' &&
              'opacity' in entry &&
              entry.opacity === 0.92,
          ),
        ).toBe(false);
        return;
      }
      rowSurface = rowSurface.parent;
    }
    throw new Error('Expected packed row surface with muted background');
  });
});

describe('PackingItemRow editable semantics (PW-005A-B6)', () => {
  it('associates buy information with the editable item summary', async () => {
    let tree: TestRenderer.ReactTestRenderer;

    await act(async () => {
      tree = TestRenderer.create(
        <PackingItemRow
          item={{ ...baseItem, packed: false, needToBuy: true }}
          travelers={[]}
          checkboxIntent="packed"
          onCheckboxPress={jest.fn()}
          onOpenSettings={jest.fn()}
        />,
      );
    });

    expect(
      tree!.root.findByProps({ accessibilityLabel: 'Rain jacket, buy' }).props.accessibilityRole,
    ).toBe('text');
  });

  it('uses purchase checkbox state while shopping', async () => {
    let tree: TestRenderer.ReactTestRenderer;

    await act(async () => {
      tree = TestRenderer.create(
        <PackingItemRow
          item={{ ...baseItem, needToBuy: true }}
          travelers={[]}
          checkboxIntent="purchased"
          onCheckboxPress={jest.fn()}
          onOpenSettings={jest.fn()}
        />,
      );
    });

    const checkbox = tree!.root.find((node) => node.props.accessibilityRole === 'checkbox');
    expect(checkbox?.props.accessibilityState).toEqual({ checked: false });
  });
});

describe('PackingItemRow touch targets (PW-005A-B1)', () => {
  it('expands checkbox and settings hit areas without changing handlers', async () => {
    const onCheckboxPress = jest.fn();
    const onOpenSettings = jest.fn();
    let tree: TestRenderer.ReactTestRenderer;

    await act(async () => {
      tree = TestRenderer.create(
        <PackingItemRow
          item={{ ...baseItem, packed: false }}
          travelers={[]}
          checkboxIntent="packed"
          onCheckboxPress={onCheckboxPress}
          onOpenSettings={onOpenSettings}
        />,
      );
    });

    const checkbox = tree!.root.find((node) => node.props.accessibilityRole === 'checkbox');
    const settings = tree!.root.find(
      (node) => node.props.accessibilityLabel === 'Packing item settings for Rain jacket',
    );

    expect(checkbox.props.hitSlop).toEqual(hitSlopToMinTouchTarget(28));
    expect(settings.props.hitSlop).toEqual(hitSlopToMinTouchTarget(32));

    await act(async () => {
      checkbox.props.onPress();
      settings.props.onPress();
    });

    expect(onCheckboxPress).toHaveBeenCalledWith('item-1');
    expect(onOpenSettings).toHaveBeenCalledWith('item-1');
  });
});