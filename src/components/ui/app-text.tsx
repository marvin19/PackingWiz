import { StyleSheet, Text, type TextProps, type TextStyle } from 'react-native';

import { useTheme } from '@/hooks/use-theme';
import { headingAccessibilityProps } from '@/lib/heading-accessibility';
import type { ColorToken } from '@/theme/colors';
import type { TypographyToken } from '@/theme/typography';

export type AppTextProps = TextProps & {
  variant?: TypographyToken;
  color?: ColorToken;
  /** Applies shared screen/section heading semantics (including Web aria-level). */
  headingLevel?: 1 | 2 | 3;
};

export function AppText({
  variant = 'body',
  color = 'foreground',
  headingLevel,
  style,
  children,
  numberOfLines,
  ...rest
}: AppTextProps) {
  const theme = useTheme();
  const textStyle = [
    theme.typography[variant] as TextStyle,
    { color: theme.colors[color] },
    style,
  ];

  return (
    <Text
      style={textStyle}
      numberOfLines={numberOfLines}
      {...rest}
      {...(headingLevel != null ? headingAccessibilityProps(headingLevel) : undefined)}>
      {children}
    </Text>
  );
}

export const textStyles = StyleSheet.create({});