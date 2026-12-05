import { Platform, type AccessibilityProps } from 'react-native';

export const SCREEN_HEADING_LEVEL = 1 as const;
export const SECTION_HEADING_LEVEL = 2 as const;

type HeadingLevel = typeof SCREEN_HEADING_LEVEL | typeof SECTION_HEADING_LEVEL | 3;

export type HeadingAccessibilityProps = Pick<AccessibilityProps, 'accessibilityRole'> & {
  'aria-level'?: number;
};

/** Shared header semantics — Web gets aria-level for heading hierarchy (A11Y-033). */
export function headingAccessibilityProps(level: HeadingLevel): HeadingAccessibilityProps {
  if (Platform.OS === 'web') {
    return {
      accessibilityRole: 'header',
      'aria-level': level,
    };
  }

  return {
    accessibilityRole: 'header',
  };
}