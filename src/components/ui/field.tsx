import {
  createContext,
  useContext,
  useId,
  useMemo,
  type ReactNode,
} from 'react';
import { Platform, StyleSheet, TextInput, type TextInputProps, View } from 'react-native';

import { AppText } from '@/components/ui/app-text';
import { requiredFieldAccessibilityLabel } from '@/lib/form-accessibility';
import { useTheme } from '@/hooks/use-theme';

/** Shared legend for forms that mark required fields with an asterisk (D5-1 convention). */
export const REQUIRED_FIELDS_LEGEND = '* Required fields';

type FieldLabelContextValue = {
  nativeId: string;
  label: string;
  required: boolean;
};

const FieldLabelContext = createContext<FieldLabelContextValue | null>(null);

type FieldProps = {
  label: string;
  required?: boolean;
  children: ReactNode;
};

export function Field({ label, required = false, children }: FieldProps) {
  const theme = useTheme();
  const nativeId = useId();
  const contextValue = useMemo(
    () => ({ nativeId, label, required }),
    [label, nativeId, required],
  );
  const accessibilityLabel = requiredFieldAccessibilityLabel(label, required);

  return (
    <FieldLabelContext.Provider value={contextValue}>
      <View style={styles.field}>
        <View
          nativeID={nativeId}
          accessible={Platform.OS === 'web'}
          accessibilityRole="text"
          accessibilityLabel={accessibilityLabel}>
          <AppText
            variant="bodySmall"
            style={styles.label}
            importantForAccessibility={Platform.OS === 'web' ? 'no' : undefined}>
            {label}
            {required ? (
              <AppText variant="bodySmall" style={{ color: theme.colors.destructive }}>
                {' *'}
              </AppText>
            ) : null}
          </AppText>
        </View>
        {children}
      </View>
    </FieldLabelContext.Provider>
  );
}

export type AppTextInputProps = TextInputProps & {
  focused?: boolean;
  /** When set, marks the input invalid. Prefer a separate alert for the error message. */
  errorMessage?: string;
};

export function AppTextInput({
  style,
  focused,
  errorMessage,
  accessibilityHint,
  accessibilityLabel,
  accessibilityLabelledBy,
  accessibilityState,
  ...rest
}: AppTextInputProps) {
  const theme = useTheme();
  const fieldContext = useContext(FieldLabelContext);
  const hasError = Boolean(errorMessage);

  const resolvedAccessibilityLabel =
    accessibilityLabel ??
    (fieldContext
      ? requiredFieldAccessibilityLabel(fieldContext.label, fieldContext.required)
      : undefined);

  const resolvedLabelledBy =
    accessibilityLabel || accessibilityLabelledBy
      ? accessibilityLabelledBy
      : fieldContext?.nativeId;

  const webInvalidProps =
    Platform.OS === 'web' && hasError
      ? ({ 'aria-invalid': true } as TextInputProps)
      : undefined;

  return (
    <TextInput
      placeholderTextColor={theme.colors.mutedForeground}
      accessibilityLabel={resolvedAccessibilityLabel}
      accessibilityLabelledBy={resolvedLabelledBy}
      accessibilityHint={hasError ? undefined : accessibilityHint}
      accessibilityState={accessibilityState}
      style={[
        styles.input,
        {
          backgroundColor: theme.colors.card,
          borderColor: hasError
            ? theme.colors.destructive
            : focused
              ? theme.colors.primary
              : theme.colors.controlBorder,
          color: theme.colors.foreground,
          fontFamily: theme.fontFamilies.sans,
        },
        style,
      ]}
      {...webInvalidProps}
      {...rest}
    />
  );
}

const styles = StyleSheet.create({
  field: {
    gap: 6,
  },
  label: {
    paddingHorizontal: 4,
    fontFamily: 'Inter_600SemiBold',
  },
  input: {
    borderWidth: StyleSheet.hairlineWidth,
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 14,
    lineHeight: 20,
  },
});