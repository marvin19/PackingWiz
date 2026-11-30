import { Feather } from '@expo/vector-icons';
import { Pressable, View } from 'react-native';

import { AppText } from '@/components/ui/app-text';
import type { PackingProfile } from '@/domain/packing-profile';
import { formatPackingProfileLabel } from '@/domain/trip-draft-profiles';
import { packingProfileListStyles } from '@/features/trip-creation/components/packing-profile-list-styles';
import { useTheme } from '@/hooks/use-theme';

type PackingProfileRowProps = {
  profile: PackingProfile;
  canRemove: boolean;
  onRemove: () => void;
};

export function PackingProfileRow({ profile, canRemove, onRemove }: PackingProfileRowProps) {
  const theme = useTheme();
  const label = formatPackingProfileLabel(profile);

  const rowSummary = profile.isSelf
    ? `${label}, selected, your packing list`
    : `${label}, selected`;

  return (
    <View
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
      <View
        accessible
        accessibilityRole="text"
        accessibilityLabel={rowSummary}
        style={packingProfileListStyles.copy}>
        <AppText
          variant="bodySmall"
          numberOfLines={1}
          importantForAccessibility="no"
          style={{ fontFamily: theme.fontFamilies.sansSemiBold }}>
          {label}
        </AppText>
        {profile.isSelf ? (
          <AppText variant="caption" color="mutedForeground" importantForAccessibility="no">
            Your packing list
          </AppText>
        ) : null}
      </View>
      {canRemove ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Remove ${profile.name}`}
          onPress={onRemove}
          hitSlop={8}
          style={({ pressed }) => [
            packingProfileListStyles.removeButton,
            pressed && packingProfileListStyles.removePressed,
          ]}>
          <Feather name="trash-2" size={16} color={theme.colors.mutedForeground} />
        </Pressable>
      ) : null}
    </View>
  );
}
