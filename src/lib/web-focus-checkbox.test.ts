import { Platform } from 'react-native';

import { composeWebCheckboxSpaceKeyDown } from '@/lib/web-focus';

describe('composeWebCheckboxSpaceKeyDown (PW-005A-E4)', () => {
  const originalPlatform = Platform.OS;

  afterEach(() => {
    Object.defineProperty(Platform, 'OS', { configurable: true, value: originalPlatform });
  });

  it('activates once on Space and prevents default scrolling on web', () => {
    Object.defineProperty(Platform, 'OS', { configurable: true, value: 'web' });
    const onPress = jest.fn();
    const preventDefault = jest.fn();
    const stopPropagation = jest.fn();
    const handler = composeWebCheckboxSpaceKeyDown(onPress)!;

    handler({
      nativeEvent: { key: ' ' },
      preventDefault,
      stopPropagation,
    } as never);

    expect(onPress).toHaveBeenCalledTimes(1);
    expect(preventDefault).toHaveBeenCalled();
    expect(stopPropagation).toHaveBeenCalled();
  });

  it('does not install a handler on native', () => {
    Object.defineProperty(Platform, 'OS', { configurable: true, value: 'ios' });
    expect(composeWebCheckboxSpaceKeyDown(jest.fn())).toBeUndefined();
  });
});