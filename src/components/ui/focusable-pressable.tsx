import React from 'react';
import { Pressable, type PressableProps, Platform } from 'react-native';

import {
  composeWebCheckboxSpaceKeyDown,
  type WebFocusRingVariant,
} from '@/lib/web-focus';
import { webFocusDataSet } from '@/lib/web-global-focus-styles';

type FocusablePressableProps = PressableProps & {
  focusRingRadius?: number;
  focusRingVariant?: WebFocusRingVariant;
  webFocusAction?: 'menu';
  webToggleOnSpace?: boolean;
};

type FocusablePressableRef = React.ComponentRef<typeof Pressable>;

export const FocusablePressable = React.forwardRef<FocusablePressableRef, FocusablePressableProps>(
  function FocusablePressable(
    {
      style,
      onKeyDown,
      onPress,
      focusRingVariant = 'outset',
      webFocusAction,
      webToggleOnSpace = false,
      tabIndex,
      ...rest
    },
    forwardedRef,
  ) {
    const resolvedOnKeyDown =
      webToggleOnSpace && onPress
        ? composeWebCheckboxSpaceKeyDown(() => {
            onPress(undefined as never);
          }, onKeyDown)
        : onKeyDown;

    return (
      <Pressable
        {...rest}
        ref={forwardedRef}
        tabIndex={tabIndex}
        onPress={onPress}
        onKeyDown={resolvedOnKeyDown}
        dataSet={
          Platform.OS === 'web'
            ? webFocusDataSet({
                variant: focusRingVariant === 'inset' ? 'inset' : undefined,
                action: webFocusAction,
              })
            : undefined
        }
        style={style}
      />
    );
  },
);