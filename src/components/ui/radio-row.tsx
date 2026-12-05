import { Feather } from '@expo/vector-icons';
import { useCallback, useRef } from 'react';
import type { ComponentRef } from 'react';
import { type PressableProps, StyleSheet, View } from 'react-native';

import { FocusablePressable } from '@/components/ui/focusable-pressable';
import { AppText } from '@/components/ui/app-text';
import { useTheme } from '@/hooks/use-theme';

type RadioRowProps = {
  label: string;
  selected: boolean;
  onPress: () => void;
  tabIndex?: PressableProps['tabIndex'];
  onFocus?: PressableProps['onFocus'];
  onKeyDown?: PressableProps['onKeyDown'];
  nativeRef?: (node: ComponentRef<typeof FocusablePressable> | null) => void;
};

export function RadioRow({
  label,
  selected,
  onPress,
  tabIndex,
  onFocus,
  onKeyDown,
  nativeRef,
}: RadioRowProps) {
  const theme = useTheme();
  const pressableRef = useRef<ComponentRef<typeof FocusablePressable> | null>(null);
  const assignRef = useCallback(
    (node: ComponentRef<typeof FocusablePressable> | null) => {
      pressableRef.current = node;
      nativeRef?.(node);
    },
    [nativeRef],
  );

  return (
    <FocusablePressable
      ref={assignRef}
      accessibilityRole="radio"
      accessibilityLabel={label}
      accessibilityState={{ selected }}
      onPress={onPress}
      tabIndex={tabIndex}
      onFocus={onFocus}
      onKeyDown={onKeyDown}
      focusRingRadius={16}
      style={({ pressed }) => [
        styles.row,
        {
          backgroundColor: selected ? theme.colors.accent : theme.colors.card,
          borderColor: selected ? theme.colors.primary : theme.colors.controlBorder,
        },
        pressed && styles.pressed,
      ]}>
      <AppText variant="bodySmall" style={{ fontFamily: 'Inter_500Medium' }}>
        {label}
      </AppText>
      <View
        style={[
          styles.radio,
          {
            borderColor: selected ? theme.colors.primary : theme.colors.controlBorder,
            backgroundColor: selected ? theme.colors.primary : 'transparent',
          },
        ]}>
        {selected ? <Feather name="check" size={12} color={theme.colors.primaryForeground} /> : null}
      </View>
    </FocusablePressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderRadius: 16,
    borderWidth: StyleSheet.hairlineWidth,
  },
  radio: {
    width: 20,
    height: 20,
    borderRadius: 9999,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: {
    opacity: 0.95,
  },
});