import { Feather } from '@expo/vector-icons';
import { ActivityIndicator, Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText } from '@/components/ui/app-text';
import { useTheme } from '@/hooks/use-theme';
import { screenPaddingHorizontal, spacing } from '@/theme/spacing';

type SummaryFooterProps = {
  onGenerate: () => void;
  onManualCreate: () => void;
  manualCreateDisabled?: boolean;
  manualCreateLoading?: boolean;
  /** When more than one packing profile is selected (MP2B). */
  multiplePackingLists?: boolean;
};

export function SummaryFooter({
  onGenerate,
  onManualCreate,
  manualCreateDisabled = false,
  manualCreateLoading = false,
  multiplePackingLists = false,
}: SummaryFooterProps) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const generateLabel = multiplePackingLists
    ? 'Generate my packing lists'
    : 'Generate my packing list';
  const manualLabel = multiplePackingLists
    ? 'Create packing lists manually'
    : 'Create packing list manually';

  return (
    <View
      style={[
        styles.footer,
        {
          backgroundColor: theme.colors.background,
          borderTopColor: theme.colors.border,
          paddingHorizontal: screenPaddingHorizontal,
          paddingBottom: Math.max(insets.bottom, theme.spacing.base),
        },
      ]}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={generateLabel}
        onPress={onGenerate}
        style={({ pressed }) => [
          styles.primaryButton,
          {
            backgroundColor: theme.colors.primary,
            opacity: pressed ? 0.92 : 1,
            paddingHorizontal: theme.spacing.xl,
          },
        ]}>
        <View style={styles.primaryButtonContent}>
          <Feather
            name="star"
            size={20}
            color={theme.colors.primaryForeground}
            accessibilityElementsHidden
          />
          <AppText
            variant="body"
            style={[
              styles.primaryButtonLabel,
              { color: theme.colors.primaryForeground, fontFamily: theme.fontFamilies.displayExtraBold },
            ]}>
            {generateLabel}
          </AppText>
        </View>
      </Pressable>

      <Pressable
        accessibilityRole="button"
        accessibilityLabel={manualLabel}
        accessibilityState={{ disabled: manualCreateDisabled || manualCreateLoading }}
        disabled={manualCreateDisabled || manualCreateLoading}
        onPress={onManualCreate}
        style={({ pressed }) => [
          styles.secondaryButton,
          {
            borderColor: theme.colors.border,
            opacity: manualCreateDisabled || manualCreateLoading ? 0.5 : pressed ? 0.85 : 1,
          },
        ]}>
        {manualCreateLoading ? (
          <ActivityIndicator size="small" color={theme.colors.primary} />
        ) : (
          <AppText variant="bodySmall" color="primary" style={{ fontFamily: theme.fontFamilies.sansSemiBold }}>
            {manualLabel}
          </AppText>
        )}
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  footer: {
    borderTopWidth: StyleSheet.hairlineWidth,
    paddingTop: spacing.md,
    gap: spacing.sm,
  },
  primaryButton: {
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 9999,
    paddingVertical: 14,
    minHeight: 44,
  },
  primaryButtonContent: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'center',
    columnGap: spacing.sm,
    rowGap: spacing.xs,
    width: '100%',
    maxWidth: '100%',
  },
  primaryButtonLabel: {
    flexShrink: 1,
    flexGrow: 1,
    minWidth: 0,
    textAlign: 'center',
  },
  secondaryButton: {
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: StyleSheet.hairlineWidth,
    borderRadius: 9999,
    paddingVertical: spacing.md,
    minHeight: 44,
  },
});
