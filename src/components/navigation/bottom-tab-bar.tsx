import type { ComponentProps } from 'react';
import { Platform, Pressable, StyleSheet, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { Link, Tabs, type Href } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AccessibleList, AccessibleListItem } from '@/components/ui/accessible-collection';
import { AppText } from '@/components/ui/app-text';
import { tabDestinationAccessibilityProps } from '@/lib/navigation-accessibility';
import { useTheme } from '@/hooks/use-theme';

type BottomTabBarProps = Parameters<
  NonNullable<ComponentProps<typeof Tabs>['tabBar']>
>[0];

type TabDefinition = {
  routeName: string;
  label: string;
  icon: keyof typeof Feather.glyphMap;
  href: Href;
};

const TABS: TabDefinition[] = [
  { routeName: 'index', label: 'Trips', icon: 'briefcase', href: '/(tabs)' },
  { routeName: 'pack', label: 'Pack', icon: 'package', href: '/(tabs)/pack' },
  { routeName: 'profile', label: 'Profile', icon: 'user', href: '/(tabs)/profile' },
];

export function BottomTabBar({ state, navigateToTab }: BottomTabBarProps) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();

  return (
    <View
      accessibilityRole="navigation"
      accessibilityLabel="Main navigation"
      style={[
        styles.container,
        {
          backgroundColor: theme.colors.card,
          borderTopColor: theme.colors.border,
          paddingBottom: Math.max(insets.bottom, theme.spacing.sm),
        },
      ]}>
      <AccessibleList style={styles.tabList}>
        {state.routes.map((route, index) => {
          const tab = TABS.find((entry) => entry.routeName === route.name) ?? TABS[0];
          const isFocused = state.index === index;

          const onPress = () => {
            if (!isFocused) {
              navigateToTab(route.key);
            }
          };

          const tabControl = (
            <Pressable
              {...tabDestinationAccessibilityProps({ isCurrent: isFocused })}
              accessibilityLabel={tab.label}
              onPress={Platform.OS === 'web' ? undefined : onPress}
              style={styles.tab}>
              <View
                style={[
                  styles.iconPill,
                  isFocused && { backgroundColor: theme.colors.accent },
                ]}>
                <Feather
                  name={tab.icon}
                  size={22}
                  color={isFocused ? theme.colors.primary : theme.colors.mutedForeground}
                />
              </View>
              <AppText
                variant="micro"
                color={isFocused ? 'foreground' : 'mutedForeground'}
                style={styles.label}
                importantForAccessibility="no"
                accessibilityElementsHidden>
                {tab.label}
              </AppText>
            </Pressable>
          );

          return (
            <AccessibleListItem key={route.key} style={styles.tabItem}>
              {Platform.OS === 'web' && !isFocused ? (
                <Link href={tab.href} asChild>
                  {tabControl}
                </Link>
              ) : (
                tabControl
              )}
            </AccessibleListItem>
          );
        })}
      </AccessibleList>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderTopWidth: StyleSheet.hairlineWidth,
    paddingTop: 6,
    paddingHorizontal: 8,
  },
  tabList: {
    flexDirection: 'row',
    width: '100%',
  },
  tabItem: {
    flex: 1,
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    gap: 4,
    paddingVertical: 6,
  },
  iconPill: {
    width: 56,
    height: 32,
    borderRadius: 9999,
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: {
    textAlign: 'center',
  },
});