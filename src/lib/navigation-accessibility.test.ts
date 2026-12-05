import { Platform } from 'react-native';

import {
  actionButtonAccessibilityProps,
  tabDestinationAccessibilityProps,
} from '@/lib/navigation-accessibility';

describe('navigation accessibility (PW-005A-B4A)', () => {
  const originalPlatform = Platform.OS;

  afterEach(() => {
    Object.defineProperty(Platform, 'OS', { configurable: true, value: originalPlatform });
  });

  it('keeps sheet and dialog triggers as buttons on every platform', () => {
    Object.defineProperty(Platform, 'OS', { configurable: true, value: 'web' });
    expect(actionButtonAccessibilityProps()).toEqual({ accessibilityRole: 'button' });
  });

  it('marks the current native tab with button selected state', () => {
    Object.defineProperty(Platform, 'OS', { configurable: true, value: 'ios' });
    expect(tabDestinationAccessibilityProps({ isCurrent: true })).toEqual({
      accessibilityRole: 'button',
      accessibilityState: { selected: true },
    });
    expect(tabDestinationAccessibilityProps({ isCurrent: false })).toEqual({
      accessibilityRole: 'button',
      accessibilityState: { selected: false },
    });
  });

  it('marks the current Web tab with aria-current without a fake link role', () => {
    Object.defineProperty(Platform, 'OS', { configurable: true, value: 'web' });
    expect(tabDestinationAccessibilityProps({ isCurrent: true })).toEqual({
      accessibilityRole: 'text',
      'aria-current': 'page',
    });
    expect(tabDestinationAccessibilityProps({ isCurrent: false })).toEqual({});
  });
});