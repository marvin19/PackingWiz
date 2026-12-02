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
  { routeName: 'index', label: 'Home', icon: 'briefcase', href: '/(tabs)' },
  { routeName: 'pack', label: 'Pack', icon: 'package', href: '/(tabs)/pack' },
  { routeName: 'profile', label: 'Profile', icon: 'user', href: '/(tabs)/profile' },
];

const IOS_BOTTOM_INSET_COMPACT_OFFSET = 10;

export function bottomTabBarContainerPaddingBottom(
  insetBottom: number,
  minimumSpacing: number,
  platform: typeof Platform.OS = Platform.OS,
): number {
  const insetForPadding =
    platform === 'ios' ? insetBottom - IOS_BOTTOM_INSET_COMPACT_OFFSET : insetBottom;
  return Math.max(insetForPadding, minimumSpacing);
}

const DECORATIVE_ICON_ACCESSIBILITY = {
  accessible: false as const,
  importantForAccessibility: 'no' as const,
};

type TabVisualProps = {
  tab: TabDefinition;
  isFocused: boolean;
  hideLabelFromAccessibility: boolean;
};

function TabDestinationVisual({ tab, isFocused, hideLabelFromAccessibility }: TabVisualProps) {
  const theme = useTheme();

  return (
    <>
      <View
        style={[styles.iconPill, isFocused && { backgroundColor: theme.colors.accent }]}>
        <Feather
          name={tab.icon}
          size={22}
          color={isFocused ? theme.colors.primary : theme.colors.mutedForeground}
          {...DECORATIVE_ICON_ACCESSIBILITY}
        />
      </View>
      <AppText
        variant="micro"
        color={isFocused ? 'foreground' : 'mutedForeground'}
        style={styles.label}
        {...(hideLabelFromAccessibility
          ? {
              importantForAccessibility: 'no' as const,
              accessibilityElementsHidden: true as const,
            }
          : undefined)}>
        {tab.label}
      </AppText>
    </>
  );
}

export function BottomTabBar({ state, navigateToTab }: BottomTabBarProps) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const isWeb = Platform.OS === 'web';

  const containerStyle = [
    isWeb ? styles.containerWeb : styles.containerNative,
    {
      backgroundColor: theme.colors.card,
      borderTopColor: theme.colors.border,
      paddingBottom: bottomTabBarContainerPaddingBottom(insets.bottom, theme.spacing.sm),
    },
  ];

  const tabPressableStyle =
    Platform.OS === 'ios' ? ([styles.tab, styles.tabIos] as const) : styles.tab;

  const renderRoute = (route: (typeof state.routes)[number], index: number) => {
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
        onPress={isWeb ? undefined : onPress}
        style={tabPressableStyle}>
        <TabDestinationVisual tab={tab} isFocused={isFocused} hideLabelFromAccessibility={isWeb} />
      </Pressable>
    );

    if (!isWeb) {
      return (
        <Pressable
          key={route.key}
          {...tabDestinationAccessibilityProps({ isCurrent: isFocused })}
          accessibilityLabel={tab.label}
          onPress={onPress}
          style={tabPressableStyle}>
          <TabDestinationVisual tab={tab} isFocused={isFocused} hideLabelFromAccessibility={false} />
        </Pressable>
      );
    }

    return (
      <AccessibleListItem key={route.key} style={styles.tabItem}>
        {!isFocused ? (
          <Link href={tab.href} asChild>
            {tabControl}
          </Link>
        ) : (
          tabControl
        )}
      </AccessibleListItem>
    );
  };

  const routesContent = state.routes.map(renderRoute);

  if (isWeb) {
    return (
      <View
        accessibilityRole="navigation"
        accessibilityLabel="Main navigation"
        style={containerStyle}>
        <AccessibleList style={styles.tabList}>{routesContent}</AccessibleList>
      </View>
    );
  }

  return <View style={containerStyle}>{routesContent}</View>;
}

const styles = StyleSheet.create({
  containerNative: {
    flexDirection: 'row',
    borderTopWidth: StyleSheet.hairlineWidth,
    paddingTop: 6,
    paddingHorizontal: 8,
  },
  containerWeb: {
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
  tabIos: {
    paddingBottom: 0,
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