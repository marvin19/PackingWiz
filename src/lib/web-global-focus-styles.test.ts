import { Platform } from 'react-native';

import {
  buildWebGlobalFocusStylesheet,
  installWebGlobalFocusStyles,
  webFocusDataSet,
} from '@/lib/web-global-focus-styles';
import { colors } from '@/theme/colors';

describe('web-global-focus-styles (PW-005A-E8)', () => {
  const originalPlatform = Platform.OS;

  afterEach(() => {
    Object.defineProperty(Platform, 'OS', { configurable: true, value: originalPlatform });
  });

  it('defines a :focus-visible ring using theme focusRing on light surfaces', () => {
    const css = buildWebGlobalFocusStylesheet();
    expect(css).toContain(':focus-visible');
    expect(css).toContain(colors.focusRing);
    expect(css).toContain('outline: var(--pw-focus-ring-width) solid var(--pw-focus-ring) !important');
    expect(css).toContain('[data-pw-focus-variant="inset"]:focus-visible');
    expect(css).toContain('@media (forced-colors: active)');
  });

  it('rounds focus indicators from control geometry (PW-005A-E10)', () => {
    const css = buildWebGlobalFocusStylesheet();
    expect(css).toContain('border-radius: inherit');
    expect(css).toContain('--pw-focus-radius-field: 16px');
    expect(css).toContain('input:focus-visible');
    expect(css).toContain('border-radius: var(--pw-focus-radius-field)');
    expect(css).toContain('[role="tab"]:focus-visible');
    expect(css).toContain('border-radius: var(--pw-focus-radius-tab)');
    expect(css).toMatch(
      /\[data-pw-focus-variant="inset"\]:focus-visible[\s\S]*border-radius: inherit/,
    );
  });

  it('maps inset and menu overrides through dataSet on web only', () => {
    Object.defineProperty(Platform, 'OS', { configurable: true, value: 'web' });
    expect(webFocusDataSet({ variant: 'inset' })).toEqual({ pwFocusVariant: 'inset' });
    expect(webFocusDataSet({ action: 'menu' })).toEqual({ pwFocusAction: 'menu' });
    Object.defineProperty(Platform, 'OS', { configurable: true, value: 'ios' });
    expect(webFocusDataSet({ variant: 'inset' })).toBeUndefined();
  });

  it('no-ops install when document is unavailable', () => {
    Object.defineProperty(Platform, 'OS', { configurable: true, value: 'web' });
    expect(() => installWebGlobalFocusStyles()).not.toThrow();
  });
});