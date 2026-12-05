import type { ReactNode } from 'react';
import { View, type StyleProp, type ViewProps, type ViewStyle } from 'react-native';

type AccessibleListProps = ViewProps & {
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
};

/** Groups sibling items for platform list semantics (native + ul/li on Web). */
export function AccessibleList({ children, style, ...rest }: AccessibleListProps) {
  return (
    <View accessibilityRole="list" style={style} {...rest}>
      {children}
    </View>
  );
}

type AccessibleListItemProps = ViewProps & {
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
};

/**
 * Marks an item in an AccessibleList without merging descendants into one focus stop.
 * Interactive children (buttons, checkboxes) remain individually focusable.
 */
export function AccessibleListItem({ children, style, ...rest }: AccessibleListItemProps) {
  return (
    <View accessibilityRole="listitem" accessible={false} style={style} {...rest}>
      {children}
    </View>
  );
}