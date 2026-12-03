import { useCallback } from 'react';
import { useTheme } from '@/hooks/use-theme';
import {
  Platform,
  StyleSheet,
  type ColorValue,
  type PressableProps,
  type ViewStyle,
} from 'react-native';

import type { colors as Colors } from '@/theme/colors';

export const WEB_FOCUS_RING_WIDTH = 2;
export const WEB_FOCUS_RING_OFFSET = 2;

export type WebFocusSurface = 'default' | 'primary' | 'muted' | 'accent';
export type WebFocusRingVariant = 'outset' | 'inset';
export type WebFocusRingShowPolicy = 'keyboard-modality' | 'while-focused';

let keyboardFocusModalityActive = false;
let modalityListenersInstalled = false;
let testKeyboardFocusModalityActive = false;

type PressableInteractionState = {
  pressed: boolean;
  hovered?: boolean;
  focused?: boolean;
};

type WebKeyEvent = {
  key: string;
  preventDefault?: () => void;
  stopPropagation?: () => void;
};

export function setTestKeyboardFocusModality(active: boolean) {
  if (process.env.NODE_ENV !== 'test') {
    return;
  }
  testKeyboardFocusModalityActive = active;
}

export function readPressableInteractionState(
  state: PressableInteractionState,
): PressableInteractionState {
  return state;
}

function ensureWebFocusModalityListeners() {
  if (
    modalityListenersInstalled ||
    Platform.OS !== 'web' ||
    typeof window === 'undefined' ||
    typeof window.addEventListener !== 'function'
  ) {
    return;
  }

  modalityListenersInstalled = true;
  const onKeyDown = (event: KeyboardEvent) => {
    if (
      event.key === 'Tab' ||
      event.key === 'ArrowUp' ||
      event.key === 'ArrowDown' ||
      event.key === 'ArrowLeft' ||
      event.key === 'ArrowRight'
    ) {
      keyboardFocusModalityActive = true;
    }
  };
  const onPointerDown = () => {
    keyboardFocusModalityActive = false;
  };

  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('pointerdown', onPointerDown, true);
}

export function shouldShowWebFocusRing(focused: boolean): boolean {
  if (Platform.OS !== 'web' || !focused) {
    return false;
  }
  return keyboardFocusModalityActive || (process.env.NODE_ENV === 'test' && testKeyboardFocusModalityActive);
}

export function registerWebPointerDown() {
  keyboardFocusModalityActive = false;
  if (process.env.NODE_ENV === 'test') {
    testKeyboardFocusModalityActive = false;
  }
}

export function resolveWebFocusRingColor(
  surface: WebFocusSurface,
  palette: typeof Colors,
): ColorValue {
  switch (surface) {
    case 'primary':
      return palette.focusRingOnPrimary;
    case 'muted':
      return palette.focusRing;
    case 'accent':
      return palette.focusRing;
    default:
      return palette.focusRing;
  }
}

function webOutlineReset(borderRadius: number): ViewStyle {
  return {
    outlineStyle: 'solid',
    outlineWidth: 0,
    outlineColor: 'transparent',
    borderRadius,
  } as ViewStyle;
}

export function resolveWebFocusRingStyle(options: {
  focused: boolean;
  borderRadius: number;
  palette: typeof Colors;
  surface?: WebFocusSurface;
  variant?: WebFocusRingVariant;
  showPolicy?: WebFocusRingShowPolicy;
}): ViewStyle {
  if (Platform.OS !== 'web') {
    return {};
  }

  ensureWebFocusModalityListeners();
  const showPolicy = options.showPolicy ?? 'keyboard-modality';
  const showRing =
    options.focused &&
    (showPolicy === 'while-focused' || shouldShowWebFocusRing(options.focused));
  const color = resolveWebFocusRingColor(options.surface ?? 'default', options.palette);
  const variant = options.variant ?? 'outset';
  const radius = options.borderRadius;

  if (!showRing) {
    return webOutlineReset(radius);
  }

  if (variant === 'inset') {
    return {
      outlineStyle: 'solid',
      outlineWidth: 0,
      outlineColor: 'transparent',
      borderRadius: radius,
      // RN Web maps boxShadow to CSS box-shadow (inset ring without sibling overlap).
      boxShadow: `inset 0 0 0 ${WEB_FOCUS_RING_WIDTH}px ${String(color)}`,
    } as ViewStyle;
  }

  return {
    outlineStyle: 'solid',
    outlineWidth: WEB_FOCUS_RING_WIDTH,
    outlineColor: color,
    outlineOffset: WEB_FOCUS_RING_OFFSET,
    borderRadius: radius,
  };
}

export function useWebFocusRingConfig(
  palette: typeof Colors,
  showPolicy: WebFocusRingShowPolicy = 'keyboard-modality',
) {
  const onPointerDown = useCallback(() => {
    registerWebPointerDown();
  }, []);

  const resolveFocusRingStyle = useCallback(
    (
      focused: boolean,
      borderRadius: number,
      options?: { surface?: WebFocusSurface; variant?: WebFocusRingVariant },
    ) =>
      resolveWebFocusRingStyle({
        focused,
        borderRadius,
        palette,
        surface: options?.surface,
        variant: options?.variant,
        showPolicy,
      }),
    [palette, showPolicy],
  );

  return {
    onPointerDown,
    resolveFocusRingStyle,
  };
}

/** Backwards-compatible hook used by trip cards (E2). */
export function useWebKeyboardFocusRing(_legacyOutlineColor?: ColorValue) {
  const theme = useTheme();
  return useWebFocusRingConfig(theme.colors);
}

export function composeWebCheckboxSpaceKeyDown(
  onPress: () => void,
  existing?: PressableProps['onKeyDown'],
): PressableProps['onKeyDown'] {
  if (Platform.OS !== 'web') {
    return existing;
  }

  return (event) => {
    const nativeEvent = event.nativeEvent as unknown as WebKeyEvent;
    const key = nativeEvent.key;
    if (key === ' ' || key === 'Spacebar') {
      nativeEvent.preventDefault?.();
      nativeEvent.stopPropagation?.();
      event.preventDefault();
      event.stopPropagation();
      onPress();
      return;
    }
    existing?.(event);
  };
}

export function flattenPressableStyle(
  style:
    | ViewStyle
    | ViewStyle[]
    | ((state: PressableInteractionState) => ViewStyle | ViewStyle[])
    | undefined,
  interactionState: PressableInteractionState,
): ViewStyle | undefined {
  if (style == null) {
    return undefined;
  }
  const resolved = typeof style === 'function' ? style(interactionState) : style;
  return StyleSheet.flatten(resolved) ?? undefined;
}