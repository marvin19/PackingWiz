import { Platform, type AccessibilityProps } from 'react-native';

export type ActionButtonAccessibilityProps = Pick<AccessibilityProps, 'accessibilityRole'>;

/** Pressable actions: sheets, dialogs, toggles, and imperative router pushes on native. */
export function actionButtonAccessibilityProps(): ActionButtonAccessibilityProps {
  return { accessibilityRole: 'button' };
}

export type TabDestinationAccessibilityProps = Pick<
  AccessibilityProps,
  'accessibilityRole' | 'accessibilityState'
> & {
  'aria-current'?: 'page';
};

/** Bottom-tab destination controls — not a standalone Web link role (use Expo Router Link + href on Web). */
export function tabDestinationAccessibilityProps(options: {
  isCurrent: boolean;
}): TabDestinationAccessibilityProps {
  if (Platform.OS === 'web') {
    return options.isCurrent ? { accessibilityRole: 'text', 'aria-current': 'page' } : {};
  }

  return {
    accessibilityRole: 'button',
    ...(options.isCurrent ? { accessibilityState: { selected: true } as const } : {}),
  };
}

/** @deprecated PW-005A-B4A — use actionButtonAccessibilityProps or tabDestinationAccessibilityProps + Link href. */
export function navigationControlAccessibilityProps(
  options: { isCurrent?: boolean } = {},
): TabDestinationAccessibilityProps {
  return tabDestinationAccessibilityProps({ isCurrent: options.isCurrent ?? false });
}