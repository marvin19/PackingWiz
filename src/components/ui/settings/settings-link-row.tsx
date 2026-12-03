import type { ReactNode } from 'react';
import { Feather } from '@expo/vector-icons';
import { StyleSheet, View } from 'react-native';

import { FocusablePressable } from '@/components/ui/focusable-pressable';
import { AppText } from '@/components/ui/app-text';
import { useTheme } from '@/hooks/use-theme';
import { actionButtonAccessibilityProps } from '@/lib/navigation-accessibility';

type SettingsLinkRowProps = {
  icon: ReactNode;
  label: string;
  hint?: string;
  onPress?: () => void;
  disabled?: boolean;
};

function displayAccessibilityLabel(label: string, hint?: string): string {
  return hint ? `${label}, ${hint}` : label;
}

export function SettingsLinkRow({
  icon,
  label,
  hint,
  onPress,
  disabled = false,
}: SettingsLinkRowProps) {
  const theme = useTheme();
  const interactive = Boolean(onPress) && !disabled;
  const accessibilityLabel = displayAccessibilityLabel(label, hint);

  const visual = (
    <>
      <View
        style={[styles.iconWrap, { backgroundColor: theme.colors.accent }]}
        importantForAccessibility="no"
        accessibilityElementsHidden>
        {icon}
      </View>
      <AppText
        variant="bodySmall"
        color={disabled ? 'mutedForeground' : 'foreground'}
        style={{ flex: 1, fontFamily: theme.fontFamilies.sansMedium }}
        importantForAccessibility="no">
        {label}
      </AppText>
      {hint ? (
        <AppText variant="caption" color="mutedForeground" importantForAccessibility="no">
          {hint}
        </AppText>
      ) : null}
      {interactive ? (
        <View importantForAccessibility="no" accessibilityElementsHidden>
          <Feather name="chevron-right" size={16} color={theme.colors.mutedForeground} />
        </View>
      ) : null}
    </>
  );

  if (!interactive) {
    return (
      <View style={styles.row} accessible accessibilityRole="text" accessibilityLabel={accessibilityLabel}>
        {visual}
      </View>
    );
  }

  return (
    <FocusablePressable
      {...actionButtonAccessibilityProps()}
      accessibilityLabel={accessibilityLabel}
      onPress={onPress}
      focusRingRadius={12}
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}>
      {visual}
    </FocusablePressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    minHeight: 52,
  },
  iconWrap: {
    width: 32,
    height: 32,
    borderRadius: 9999,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: {
    opacity: 0.85,
  },
});