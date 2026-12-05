import { Feather } from '@expo/vector-icons';
import { Pressable, View } from 'react-native';

import { AppText } from '@/components/ui/app-text';
import { packingProfileListStyles } from '@/features/trip-creation/components/packing-profile-list-styles';
import type { ReuseTripNewTravellerRow } from '@/features/trips/utils/reuse-trip-view-model';
import { useTheme } from '@/hooks/use-theme';

type ReuseNewTravellerListProps = {
  rows: ReuseTripNewTravellerRow[];
  onRemove: (entryId: string) => void;
};

export function ReuseNewTravellerList({ rows, onRemove }: ReuseNewTravellerListProps) {
  const theme = useTheme();

  if (rows.length === 0) {
    return null;
  }

  return (
    <View style={packingProfileListStyles.list}>
      {rows.map((row) => (
        <View
          key={row.entryId}
          style={[
            packingProfileListStyles.row,
            {
              backgroundColor: theme.colors.card,
              borderColor: theme.colors.border,
            },
          ]}>
          <View style={[packingProfileListStyles.selectionIndicatorSlot, { backgroundColor: theme.colors.accent }]}>
            <Feather name="check" size={14} color={theme.colors.primary} />
          </View>
          <View style={packingProfileListStyles.copy}>
            <AppText variant="bodySmall" numberOfLines={1} style={{ fontFamily: theme.fontFamilies.sansSemiBold }}>
              {row.label}
            </AppText>
            <AppText variant="caption" color="mutedForeground">
              {row.packingModeLabel}
            </AppText>
          </View>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Remove ${row.label} from reuse plan`}
            onPress={() => onRemove(row.entryId)}
            hitSlop={8}
            style={({ pressed }) => [
              packingProfileListStyles.removeButton,
              pressed && packingProfileListStyles.removePressed,
            ]}>
            <Feather name="trash-2" size={16} color={theme.colors.mutedForeground} />
          </Pressable>
        </View>
      ))}
    </View>
  );
}