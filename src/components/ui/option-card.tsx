import { Feather } from '@expo/vector-icons';
import { useCallback, useRef } from 'react';
import type { ComponentRef } from 'react';
import { type PressableProps, StyleSheet, View } from 'react-native';

import { FocusablePressable } from '@/components/ui/focusable-pressable';
import { AppText } from '@/components/ui/app-text';
import { useTheme } from '@/hooks/use-theme';
import type { TripFeatherIcon } from '@/features/trips/utils/trip-type-icon';

type OptionCardProps = {
  label: string;
  icon: TripFeatherIcon;
  selected: boolean;
  onPress: () => void;
  compact?: boolean;
  tabIndex?: PressableProps['tabIndex'];
  onFocus?: PressableProps['onFocus'];
  onKeyDown?: PressableProps['onKeyDown'];
  nativeRef?: (node: ComponentRef<typeof FocusablePressable> | null) => void;
};

export function OptionCard({
  label,
  icon,
  selected,
  onPress,
  compact = false,
  tabIndex,
  onFocus,
  onKeyDown,
  nativeRef,
}: OptionCardProps) {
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
        styles.card,
        compact && styles.cardCompact,
        {
          backgroundColor: selected ? theme.colors.accent : theme.colors.card,
          borderColor: selected ? theme.colors.primary : theme.colors.controlBorder,
        },
        pressed && styles.pressed,
      ]}>
      <View
        style={[
          styles.iconBox,
          {
            backgroundColor: selected ? theme.colors.primary : theme.colors.muted,
          },
        ]}>
        <Feather
          name={icon}
          size={20}
          color={selected ? theme.colors.primaryForeground : theme.colors.mutedForeground}
        />
      </View>
      <AppText variant="bodySmall" numberOfLines={2} style={{ fontFamily: theme.fontFamilies.sansSemiBold }}>
        {label}
      </AppText>
    </FocusablePressable>
  );
}

const styles = StyleSheet.create({
  card: {
    width: '31%',
    gap: 8,
    padding: 14,
    borderRadius: 16,
    borderWidth: StyleSheet.hairlineWidth,
  },
  cardCompact: {
    width: '48%',
  },
  iconBox: {
    width: 36,
    height: 36,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: {
    opacity: 0.95,
  },
});