import { Platform, type AccessibilityProps } from 'react-native';

export function requiredFieldAccessibilityLabel(label: string, required: boolean): string {
  return required ? `${label}, required` : label;
}

export function textInputAccessibilityLabel(
  label: string,
  options?: { required?: boolean; placeholderSoleLabel?: boolean },
): string {
  const { required = false, placeholderSoleLabel = false } = options ?? {};
  if (placeholderSoleLabel) {
    return requiredFieldAccessibilityLabel(label, required);
  }
  return requiredFieldAccessibilityLabel(label, required);
}

export function errorMessageAccessibilityProps(): Pick<
  AccessibilityProps,
  'accessibilityRole' | 'accessibilityLiveRegion'
> {
  return {
    accessibilityRole: 'alert',
    accessibilityLiveRegion: 'polite',
  };
}

/** Checkbox-style multi-select option label — state comes from accessibilityState.checked. */
export function checkboxOptionAccessibilityLabel(label: string): string {
  return label;
}

/** Radio-style single-select option label — state comes from accessibilityState.selected. */
export function radioOptionAccessibilityLabel(label: string): string {
  return label;
}

export function wizardStepProgressAccessibilityLabel(stepIndex: number, totalSteps: number): string {
  return `Step ${stepIndex + 1} of ${totalSteps}`;
}

export type ModalSurfaceAccessibilityProps = Pick<
  AccessibilityProps,
  'accessibilityViewIsModal' | 'accessibilityRole' | 'accessibilityLabel'
>;

/** iOS modal isolation + accessible name (platform announces dialog role; omit redundant “dialog”). */
export function modalSurfaceAccessibilityProps(dialogTitle: string): ModalSurfaceAccessibilityProps {
  return {
    accessibilityViewIsModal: true,
    accessibilityLabel: dialogTitle,
  };
}

/** Full-screen overlays where the primary message is content, not a sheet chrome title. */
export function modalOverlayAccessibilityProps(): Pick<AccessibilityProps, 'accessibilityViewIsModal'> {
  return {
    accessibilityViewIsModal: true,
  };
}

/** Hide visible sheet title text when the Modal already exposes the same dialog name. */
export function modalSheetTitleAccessibilityProps(): Pick<
  AccessibilityProps,
  'importantForAccessibility' | 'accessibilityElementsHidden'
> {
  return {
    importantForAccessibility: 'no',
    accessibilityElementsHidden: true,
  };
}

export function choiceGroupAccessibilityProps(groupLabel: string): Pick<AccessibilityProps, 'accessibilityRole' | 'accessibilityLabel'> {
  return {
    accessibilityRole: 'radiogroup',
    accessibilityLabel: groupLabel,
  };
}

export function checkboxGroupAccessibilityProps(groupLabel: string): Pick<AccessibilityProps, 'accessibilityRole' | 'accessibilityLabel'> {
  if (Platform.OS === 'web') {
    return {
      accessibilityRole: 'group',
      accessibilityLabel: groupLabel,
    };
  }

  return {
    accessibilityRole: undefined,
    accessibilityLabel: groupLabel,
  };
}

export function savedTravellerAddAccessibilityLabel(displayLabel: string): string {
  return `Add ${displayLabel} to this trip`;
}

export function savedTravellerAddedAnnouncement(displayLabel: string): string {
  return `${displayLabel} added to trip`;
}