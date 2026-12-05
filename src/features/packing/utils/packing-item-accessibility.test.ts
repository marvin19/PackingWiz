import type { PackingItem } from '@/domain/packing-item';
import {
  buildPackingItemCheckboxAccessibilityLabel,
  buildPackingItemSummaryAccessibilityLabel,
  packingItemCheckboxCheckedState,
} from '@/features/packing/utils/packing-item-accessibility';

const baseItem: PackingItem = {
  id: 'i1',
  name: 'Sunscreen',
  quantity: 1,
  category: 'Toiletries',
  packed: false,
  needToBuy: true,
  assignedTo: null,
};

describe('packing-item-accessibility', () => {
  it('includes buy information in editable summaries', () => {
    expect(
      buildPackingItemSummaryAccessibilityLabel(baseItem, [], 'packed', { includePackedState: true }),
    ).toBe('Sunscreen, not packed, buy');
  });

  it('distinguishes purchased and unpurchased shopping states', () => {
    expect(buildPackingItemSummaryAccessibilityLabel(baseItem, [], 'purchased')).toBe(
      'Sunscreen, to buy, not purchased',
    );
    expect(
      buildPackingItemSummaryAccessibilityLabel(
        { ...baseItem, needToBuy: false },
        [],
        'purchased',
      ),
    ).toBe('Sunscreen, purchased');
  });

  it('uses purchase state for shopping checkbox semantics', () => {
    expect(packingItemCheckboxCheckedState(baseItem, 'purchased')).toBe(false);
    expect(packingItemCheckboxCheckedState({ ...baseItem, needToBuy: false }, 'purchased')).toBe(
      true,
    );
    expect(buildPackingItemCheckboxAccessibilityLabel(baseItem, 'purchased')).toBe(
      'Mark Sunscreen as purchased',
    );
  });
});