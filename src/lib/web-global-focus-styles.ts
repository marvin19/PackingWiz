import { Platform } from 'react-native';

import { colors } from '@/theme/colors';
import { WEB_FOCUS_RING_OFFSET, WEB_FOCUS_RING_WIDTH } from '@/lib/web-focus';

export const WEB_GLOBAL_FOCUS_STYLE_ELEMENT_ID = 'pw-web-focus-styles';

/** Matches AppTextInput chrome in field.tsx (visual focus only; does not change control styles). */
export const WEB_FOCUS_FIELD_BORDER_RADIUS_PX = 16;
/** Soft rounding for full-width tab targets when the Pressable has no explicit radius. */
export const WEB_FOCUS_TAB_BORDER_RADIUS_PX = 12;

const FOCUS_VISIBLE_SELECTORS = [
  'a:focus-visible',
  'button:focus-visible',
  'input:focus-visible',
  'textarea:focus-visible',
  'select:focus-visible',
  '[role="button"]:focus-visible',
  '[role="checkbox"]:focus-visible',
  '[role="radio"]:focus-visible',
  '[role="link"]:focus-visible',
  '[role="tab"]:focus-visible',
  '[role="menuitem"]:focus-visible',
  '[tabindex]:not([tabindex="-1"]):focus-visible',
].join(',\n');

export function buildWebGlobalFocusStylesheet(): string {
  return `
/* PW-005A-E8/E10 — application-wide keyboard focus */
:root {
  --pw-focus-ring: ${colors.focusRing};
  --pw-focus-ring-on-primary: ${colors.focusRingOnPrimary};
  --pw-focus-ring-width: ${WEB_FOCUS_RING_WIDTH}px;
  --pw-focus-ring-offset: ${WEB_FOCUS_RING_OFFSET}px;
  --pw-focus-radius-field: ${WEB_FOCUS_FIELD_BORDER_RADIUS_PX}px;
  --pw-focus-radius-tab: ${WEB_FOCUS_TAB_BORDER_RADIUS_PX}px;
}

${FOCUS_VISIBLE_SELECTORS} {
  outline: var(--pw-focus-ring-width) solid var(--pw-focus-ring) !important;
  outline-offset: var(--pw-focus-ring-offset);
  /*
   * Outlines follow the focused element's own border-radius (set by RN inline styles).
   * inherit keeps pill/chip/card corners aligned without per-control CSS.
   */
  border-radius: inherit;
}

input:focus-visible,
textarea:focus-visible,
select:focus-visible {
  border-radius: var(--pw-focus-radius-field);
}

[role="tab"]:focus-visible {
  border-radius: var(--pw-focus-radius-tab);
}

[data-pw-focus-variant="inset"]:focus-visible {
  outline: none !important;
  box-shadow: inset 0 0 0 var(--pw-focus-ring-width) var(--pw-focus-ring) !important;
  border-radius: inherit;
}

[data-pw-focus-variant="inset"]:focus-visible,
[data-pw-focus-action="menu"]:focus-visible {
  position: relative;
  z-index: 2;
}

@media (forced-colors: active) {
  ${FOCUS_VISIBLE_SELECTORS},
  [data-pw-focus-variant="inset"]:focus-visible {
    outline: 2px solid Highlight !important;
    outline-offset: 2px;
    box-shadow: none !important;
  }
}
`.trim();
}

export function installWebGlobalFocusStyles(): void {
  if (Platform.OS !== 'web' || typeof document === 'undefined') {
    return;
  }
  if (document.getElementById(WEB_GLOBAL_FOCUS_STYLE_ELEMENT_ID)) {
    return;
  }
  const element = document.createElement('style');
  element.id = WEB_GLOBAL_FOCUS_STYLE_ELEMENT_ID;
  element.textContent = buildWebGlobalFocusStylesheet();
  document.head.appendChild(element);
}

export function webFocusDataSet(options?: {
  variant?: 'inset' | 'outset';
  action?: 'menu';
}): Record<string, string> | undefined {
  if (Platform.OS !== 'web') {
    return undefined;
  }
  const dataSet: Record<string, string> = {};
  if (options?.variant === 'inset') {
    dataSet.pwFocusVariant = 'inset';
  }
  if (options?.action === 'menu') {
    dataSet.pwFocusAction = 'menu';
  }
  return Object.keys(dataSet).length > 0 ? dataSet : undefined;
}