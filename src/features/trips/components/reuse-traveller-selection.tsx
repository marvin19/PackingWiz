import { Feather } from '@expo/vector-icons';
import { Pressable, View } from 'react-native';

import { FocusablePressable } from '@/components/ui/focusable-pressable';
import { AppText } from '@/components/ui/app-text';
import { packingProfileListStyles } from '@/features/trip-creation/components/packing-profile-list-styles';
import type { ReuseTripTravellerRow } from '@/features/trips/utils/reuse-trip-view-model';
import { errorMessageAccessibilityProps } from '@/lib/form-accessibility';
import { AccessibleList, AccessibleListItem } from '@/components/ui/accessible-collection';
import { useTheme } from '@/hooks/use-theme';

type ReuseTravellerSelectionProps = {
  rows: ReuseTripTravellerRow[];
  error: string | null;
  onToggle: (listId: string) => void;
  onAddPerson: () => void;
};

export function ReuseTravellerSelection({
  rows,
  error,
  onToggle,
  onAddPerson,
}: ReuseTravellerSelectionProps) {
  const theme = useTheme();

  return (
    <AccessibleList style={packingProfileListStyles.list} accessibilityLabel="Travellers to include">
      {rows.map((row) => {
        const selected = row.selected;

        return (
          <AccessibleListItem key={row.listId}>
          <FocusablePressable
            accessibilityRole="checkbox"
            accessibilityState={{ checked: selected }}
            accessibilityLabel={row.label}
            onPress={() => onToggle(row.listId)}
            webToggleOnSpace
            focusRingRadius={16}
            style={({ pressed }) => [
              packingProfileListStyles.row,
              {
                backgroundColor: theme.colors.card,
                borderColor: theme.colors.border,
              },
              pressed && packingProfileListStyles.rowPressed,
            ]}>
            <View
              style={[
                packingProfileListStyles.selectionIndicatorSlot,
                {
                  backgroundColor: selected ? theme.colors.accent : theme.colors.muted,
                },
              ]}>
              <Feather
                name={selected ? 'check' : 'square'}
                size={selected ? 14 : 16}
                color={selected ? theme.colors.primary : theme.colors.mutedForeground}
              />
            </View>
            <AppText
              variant="bodySmall"
              numberOfLines={1}
              style={{ flex: 1, fontFamily: theme.fontFamilies.sansSemiBold }}>
              {row.label}
            </AppText>
          </FocusablePressable>
          </AccessibleListItem>
        );
      })}

      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Add person"
        onPress={onAddPerson}
        style={({ pressed }) => [
          packingProfileListStyles.addTrigger,
          { borderColor: theme.colors.border },
          pressed && packingProfileListStyles.addTriggerPressed,
        ]}>
        <Feather name="plus" size={16} color={theme.colors.primary} />
        <AppText variant="bodySmall" color="primary" style={{ fontFamily: theme.fontFamilies.sansSemiBold }}>
          Add person
        </AppText>
      </Pressable>

      {error ? (
        <AppText
          variant="bodySmall"
          color="destructive"
          style={{ lineHeight: 20 }}
          {...errorMessageAccessibilityProps()}>
          {error}
        </AppText>
      ) : null}
    </AccessibleList>
  );
}