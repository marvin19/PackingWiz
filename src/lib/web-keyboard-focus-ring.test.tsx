import { Platform } from 'react-native';
import TestRenderer, { act } from 'react-test-renderer';

import {
  WEB_KEYBOARD_FOCUS_RING_OFFSET,
  WEB_KEYBOARD_FOCUS_RING_WIDTH,
  flattenPressableStyle,
  setTestKeyboardFocusModality,
  useWebKeyboardFocusRing,
} from '@/lib/web-keyboard-focus-ring';

function renderHook<T>(render: () => T): T {
  let value!: T;
  function Probe() {
    value = render();
    return null;
  }
  act(() => {
    TestRenderer.create(<Probe />);
  });
  return value;
}

describe('web-keyboard-focus-ring (PW-005A-E2)', () => {
  const originalPlatform = Platform.OS;

  afterEach(() => {
    Object.defineProperty(Platform, 'OS', { configurable: true, value: originalPlatform });
    setTestKeyboardFocusModality(false);
  });

  it('does not apply a web focus ring style on native platforms', () => {
    Object.defineProperty(Platform, 'OS', { configurable: true, value: 'ios' });
    const { resolveFocusRingStyle } = renderHook(() => useWebKeyboardFocusRing('#000000'));
    expect(resolveFocusRingStyle(true, 16)).toEqual({});
  });

  it('exposes a controlBorder-compatible ring on web when keyboard modality is active', () => {
    Object.defineProperty(Platform, 'OS', { configurable: true, value: 'web' });
    const { theme } = jest.requireActual('@/theme') as typeof import('@/theme');
    const { resolveFocusRingStyle } = renderHook(() => useWebKeyboardFocusRing());

    setTestKeyboardFocusModality(true);
    const ringStyle = resolveFocusRingStyle(true, 24);
    expect(ringStyle.outlineWidth).toBe(WEB_KEYBOARD_FOCUS_RING_WIDTH);
    expect(ringStyle.outlineColor).toBe(theme.colors.focusRing);
    expect(ringStyle.outlineOffset).toBe(WEB_KEYBOARD_FOCUS_RING_OFFSET);
    expect(ringStyle.borderRadius).toBe(24);
  });

  it('suppresses the ring on web after pointer interaction until the next keyboard event', () => {
    Object.defineProperty(Platform, 'OS', { configurable: true, value: 'web' });
    const { resolveFocusRingStyle, onPointerDown } = renderHook(() =>
      useWebKeyboardFocusRing('#336699'),
    );

    setTestKeyboardFocusModality(true);
    expect(resolveFocusRingStyle(true, 16).outlineWidth).toBe(WEB_KEYBOARD_FOCUS_RING_WIDTH);

    act(() => {
      onPointerDown();
    });
    expect(resolveFocusRingStyle(true, 16).outlineWidth).toBe(0);
  });
});

describe('flattenPressableStyle', () => {
  it('resolves function styles using Pressable interaction state', () => {
    const flattened = flattenPressableStyle(
      ({ focused }) => ({ opacity: focused ? 1 : 0.5, borderRadius: 24 }),
      { pressed: false, focused: true },
    );
    expect(flattened).toMatchObject({ opacity: 1, borderRadius: 24 });
  });
});