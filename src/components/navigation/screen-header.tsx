import { StyleSheet, View } from 'react-native';
import { Feather } from '@expo/vector-icons';

import { FocusablePressable } from '@/components/ui/focusable-pressable';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText } from '@/components/ui/app-text';
import { hitSlopToMinTouchTarget } from '@/lib/compact-touch-target';
import { SCREEN_HEADING_LEVEL } from '@/lib/heading-accessibility';
import { useTheme } from '@/hooks/use-theme';
import { screenPaddingHorizontal } from '@/theme/spacing';

const SCREEN_HEADER_BUTTON_VISIBLE_SIZE = 36;
const screenHeaderButtonHitSlop = hitSlopToMinTouchTarget(SCREEN_HEADER_BUTTON_VISIBLE_SIZE);

type ScreenHeaderProps = {
  title: string;
  onBack?: () => void;
  onClose?: () => void;
  closeAccessibilityLabel?: string;
  border?: boolean;
};

export function ScreenHeader({
  title,
  onBack,
  onClose,
  closeAccessibilityLabel = 'Close',
  border = false,
}: ScreenHeaderProps) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();

  return (
    <View
      style={[
        styles.header,
        {
          paddingTop: Math.max(insets.top, theme.spacing.md),
          paddingHorizontal: screenPaddingHorizontal - 4,
          borderBottomColor: theme.colors.border,
          borderBottomWidth: border ? StyleSheet.hairlineWidth : 0,
        },
      ]}>
      {onBack ? (
        <FocusablePressable
          accessibilityRole="button"
          accessibilityLabel="Go back"
          hitSlop={screenHeaderButtonHitSlop}
          onPress={onBack}
          focusRingRadius={12}
          style={({ pressed }) => [styles.backButton, pressed && styles.pressed]}>
          <Feather name="chevron-left" size={24} color={theme.colors.foreground} />
        </FocusablePressable>
      ) : (
        <View style={styles.backPlaceholder} />
      )}

      <AppText
        headingLevel={SCREEN_HEADING_LEVEL}
        variant="bodySemiBold"
        style={styles.title}
        numberOfLines={1}>
        {title}
      </AppText>

      {onClose ? (
        <FocusablePressable
          accessibilityRole="button"
          accessibilityLabel={closeAccessibilityLabel}
          hitSlop={screenHeaderButtonHitSlop}
          onPress={onClose}
          focusRingRadius={12}
          style={({ pressed }) => [styles.backButton, pressed && styles.pressed]}>
          <Feather name="x" size={22} color={theme.colors.foreground} />
        </FocusablePressable>
      ) : (
        <View style={styles.backPlaceholder} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingBottom: 8,
  },
  backButton: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 9999,
  },
  backPlaceholder: {
    width: 36,
    height: 36,
  },
  title: {
    flex: 1,
    textAlign: 'center',
  },
  pressed: {
    opacity: 0.7,
  },
});
