import type { PackingItem } from '@/domain/packing-item';
import type { Traveler } from '@/domain/traveler';
import type { PackingCheckboxIntent } from '@/features/packing/components/packing-item-row';

function appendMetaSegments(
  segments: string[],
  item: PackingItem,
  travelers: Traveler[],
  options: { includePackedState: boolean; checkboxIntent: PackingCheckboxIntent },
): void {
  const { includePackedState, checkboxIntent } = options;

  if (checkboxIntent === 'purchased') {
    segments.push(item.needToBuy ? 'to buy, not purchased' : 'purchased');
  } else if (includePackedState) {
    segments.push(item.packed ? 'packed' : 'not packed');
  }

  if (item.source === 'important') {
    segments.push('important');
  }

  if (item.needToBuy && checkboxIntent !== 'purchased') {
    segments.push('buy');
  }

  const assigned = travelers.find((traveler) => traveler.id === item.assignedTo);
  if (assigned) {
    segments.push(`for ${assigned.name}`);
  }

  const personalNote = item.note?.trim();
  if (personalNote) {
    segments.push(`note, ${personalNote}`);
  }
}

export function buildPackingItemSummaryAccessibilityLabel(
  item: PackingItem,
  travelers: Traveler[],
  checkboxIntent: PackingCheckboxIntent,
  options?: { includePackedState?: boolean },
): string {
  const includePackedState = options?.includePackedState ?? false;
  const segments = [item.name];

  if (item.quantity > 1) {
    segments.push(`quantity ${item.quantity}`);
  }

  appendMetaSegments(segments, item, travelers, { includePackedState, checkboxIntent });

  return segments.join(', ');
}

export function buildPackingItemCheckboxAccessibilityLabel(
  item: PackingItem,
  checkboxIntent: PackingCheckboxIntent,
): string {
  if (checkboxIntent === 'purchased') {
    return `Mark ${item.name} as purchased`;
  }

  return item.packed ? `Mark ${item.name} as not packed` : `Mark ${item.name} as packed`;
}

export function packingItemCheckboxCheckedState(
  item: PackingItem,
  checkboxIntent: PackingCheckboxIntent,
): boolean {
  if (checkboxIntent === 'purchased') {
    return !item.needToBuy;
  }

  return item.packed;
}