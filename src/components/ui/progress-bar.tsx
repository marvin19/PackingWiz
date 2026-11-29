import { StyleSheet, View } from 'react-native';

import { useTheme } from '@/hooks/use-theme';

type ProgressBarProps = {
  value: number;
  trackHeight?: number;
  accessibilityLabel?: string;
  /** When true, progress is announced by a parent (e.g. trip card) — avoid duplicate stops. */
  decorativeForScreenReader?: boolean;
};

export function ProgressBar({
  value,
  trackHeight = 8,
  accessibilityLabel = 'Packing progress',
  decorativeForScreenReader = false,
}: ProgressBarProps) {
  const theme = useTheme();
  const clamped = Math.min(100, Math.max(0, value));

  return (
    <View
      accessible={decorativeForScreenReader ? false : undefined}
      accessibilityElementsHidden={decorativeForScreenReader ? true : undefined}
      importantForAccessibility={decorativeForScreenReader ? 'no-hide-descendants' : undefined}
      accessibilityRole={decorativeForScreenReader ? undefined : 'progressbar'}
      accessibilityLabel={decorativeForScreenReader ? undefined : accessibilityLabel}
      accessibilityValue={
        decorativeForScreenReader ? undefined : { min: 0, max: 100, now: Math.round(clamped) }
      }
      style={[
        styles.track,
        {
          height: trackHeight,
          borderRadius: trackHeight / 2,
          backgroundColor: theme.colors.muted,
        },
      ]}>
      <View
        style={[
          styles.fill,
          {
            width: `${clamped}%`,
            borderRadius: trackHeight / 2,
            backgroundColor: theme.colors.primary,
          },
        ]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  track: {
    width: '100%',
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
  },
});
