import { StyleSheet } from 'react-native';

import { FocusablePressable } from '@/components/ui/focusable-pressable';
import { AppText } from '@/components/ui/app-text';
import { useTheme } from '@/hooks/use-theme';

type PrimaryButtonProps = {
  label: string;
  onPress: () => void;
  disabled?: boolean;
};

export function PrimaryButton({ label, onPress, disabled = false }: PrimaryButtonProps) {
  const theme = useTheme();

  return (
    <FocusablePressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      focusRingRadius={16}
      style={({ pressed }) => [
        styles.button,
        {
          backgroundColor: theme.colors.primary,
          paddingHorizontal: theme.spacing.xl,
          minHeight: 44,
          opacity: disabled ? 0.4 : pressed ? 0.9 : 1,
        },
      ]}>
      <AppText
        variant="bodySmall"
        style={[styles.label, { color: theme.colors.primaryForeground, fontFamily: theme.fontFamilies.sansBold }]}>
        {label}
      </AppText>
    </FocusablePressable>
  );
}

const styles = StyleSheet.create({
  button: {
    width: '100%',
    borderRadius: 16,
    paddingVertical: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: {
    fontSize: 14,
    textAlign: 'center',
    alignSelf: 'stretch',
    flexShrink: 1,
    minWidth: 0,
  },
});