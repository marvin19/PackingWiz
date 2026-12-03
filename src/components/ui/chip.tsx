import { Feather } from '@expo/vector-icons';
import { StyleSheet } from 'react-native';

import { FocusablePressable } from '@/components/ui/focusable-pressable';
import { AppText } from '@/components/ui/app-text';
import { useTheme } from '@/hooks/use-theme';

type ChipProps = {
  label: string;
  selected: boolean;
  onPress: () => void;
};

export function Chip({ label, selected, onPress }: ChipProps) {
  const theme = useTheme();

  return (
    <FocusablePressable
      accessibilityRole="checkbox"
      accessibilityLabel={label}
      accessibilityState={{ checked: selected }}
      onPress={onPress}
      webToggleOnSpace
      focusRingRadius={9999}
      style={({ pressed }) => [
        styles.chip,
        {
          backgroundColor: selected ? theme.colors.primary : theme.colors.card,
          borderColor: selected ? theme.colors.primary : theme.colors.controlBorder,
        },
        pressed && styles.pressed,
      ]}>
      {selected ? (
        <Feather name="check" size={14} color={theme.colors.primaryForeground} />
      ) : null}
      <AppText
        variant="bodySmall"
        importantForAccessibility="no"
        style={{
          color: selected ? theme.colors.primaryForeground : theme.colors.foreground,
          fontFamily: theme.fontFamilies.sansMedium,
        }}>
        {label}
      </AppText>
    </FocusablePressable>
  );
}

const styles = StyleSheet.create({
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 9999,
    borderWidth: StyleSheet.hairlineWidth,
  },
  pressed: {
    opacity: 0.95,
  },
});