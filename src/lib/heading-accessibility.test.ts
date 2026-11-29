import { Platform } from 'react-native';

import {
  SCREEN_HEADING_LEVEL,
  SECTION_HEADING_LEVEL,
  headingAccessibilityProps,
} from '@/lib/heading-accessibility';

describe('headingAccessibilityProps (PW-005A-B4)', () => {
  const originalPlatform = Platform.OS;

  afterEach(() => {
    Object.defineProperty(Platform, 'OS', { configurable: true, value: originalPlatform });
  });

  it('tags section headings with aria-level on Web', () => {
    Object.defineProperty(Platform, 'OS', { configurable: true, value: 'web' });

    expect(headingAccessibilityProps(SECTION_HEADING_LEVEL)).toEqual({
      accessibilityRole: 'header',
      'aria-level': SECTION_HEADING_LEVEL,
    });
  });

  it('uses header role without aria-level on native', () => {
    Object.defineProperty(Platform, 'OS', { configurable: true, value: 'ios' });

    expect(headingAccessibilityProps(SCREEN_HEADING_LEVEL)).toEqual({
      accessibilityRole: 'header',
    });
  });
});