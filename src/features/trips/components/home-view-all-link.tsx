import { Link, type Href } from 'expo-router';
import { Platform, Pressable, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { AppText } from '@/components/ui/app-text';
import { HOME_VIEW_ALL_LINK_SPACING } from '@/features/trips/utils/home-screen-spacing';
import { useTheme } from '@/hooks/use-theme';
import { actionButtonAccessibilityProps } from '@/lib/navigation-accessibility';

export const MANAGE_ALL_TRIPS_LABEL = 'Manage all trips';
export const MANAGE_ALL_TRIPS_ACCESSIBILITY_LABEL = 'Manage all trips';

/** @deprecated Use MANAGE_ALL_TRIPS_LABEL */
export const VIEW_ALL_TRIPS_LABEL = MANAGE_ALL_TRIPS_LABEL;

/** @deprecated Use MANAGE_ALL_TRIPS_ACCESSIBILITY_LABEL */
export const VIEW_ALL_TRIPS_ACCESSIBILITY_LABEL = MANAGE_ALL_TRIPS_ACCESSIBILITY_LABEL;

type HomeViewAllLinkProps = {
  label: string;
  accessibilityLabel: string;
  /** Expo Router target — rendered as a real anchor on Web via Link. */
  href: Href;
  onPress: () => void;
  /** When true, adds compact top spacing after related cards. */
  contextual?: boolean;
  containerStyle?: StyleProp<ViewStyle>;
};

export function HomeViewAllLink({
  label,
  accessibilityLabel,
  href,
  onPress,
  contextual = false,
  containerStyle,
}: HomeViewAllLinkProps) {
  const theme = useTheme();

  const control = (
    <Pressable
      {...actionButtonAccessibilityProps()}
      accessibilityLabel={accessibilityLabel}
      onPress={Platform.OS === 'web' ? undefined : onPress}
      style={({ pressed }) => [
        styles.link,
        {
          backgroundColor: theme.colors.accent,
          borderColor: theme.colors.primary,
          opacity: pressed ? 0.9 : 1,
        },
      ]}>
      <AppText
        variant="bodySmall"
        color="primary"
        numberOfLines={1}
        style={{ fontFamily: theme.fontFamilies.sansSemiBold }}>
        {label}
      </AppText>
    </Pressable>
  );

  return (
    <View
      style={[
        styles.container,
        contextual ? styles.contextualContainer : null,
        containerStyle,
      ]}>
      {Platform.OS === 'web' ? (
        <Link href={href} asChild>
          {control}
        </Link>
      ) : (
        control
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
  },
  contextualContainer: {
    marginTop: HOME_VIEW_ALL_LINK_SPACING,
  },
  link: {
    borderWidth: StyleSheet.hairlineWidth,
    borderRadius: 9999,
    paddingHorizontal: 14,
    paddingVertical: 10,
    minHeight: 44,
    justifyContent: 'center',
    alignItems: 'center',
  },
});