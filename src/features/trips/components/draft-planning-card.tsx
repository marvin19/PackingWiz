import { Feather } from '@expo/vector-icons';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/app-text';
import type { StoredTripDraft } from '@/domain/trip-drafts-state';
import {
  buildDraftCardAccessibilityLabel,
  buildDraftDeleteAccessibilityLabel,
  getDraftDisplayTitle,
  getDraftMetadataLine,
} from '@/features/trips/utils/draft-home-display';
import { useTheme } from '@/hooks/use-theme';
import { readPressableInteractionState } from '@/lib/web-focus';
import { webFocusDataSet } from '@/lib/web-global-focus-styles';

const CARD_BORDER_RADIUS = 16;

type DraftPlanningCardProps = {
  stored: StoredTripDraft;
  onResume: (draftId: string) => void;
  onDeleteRequest: (draftId: string) => void;
};

export function DraftPlanningCard({ stored, onResume, onDeleteRequest }: DraftPlanningCardProps) {
  const theme = useTheme();
  const title = getDraftDisplayTitle(stored.draft);
  const metadataLine = getDraftMetadataLine(stored.draft);

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: theme.colors.card,
          borderColor: theme.colors.border,
        },
      ]}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={buildDraftCardAccessibilityLabel(stored)}
        onPress={() => onResume(stored.id)}
        dataSet={webFocusDataSet({ variant: 'inset' })}
        style={(state) => {
          const { pressed } = readPressableInteractionState(state);
          return [styles.mainPressable, pressed && styles.pressed];
        }}>
        <View
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
          style={styles.mainContent}>
          <View style={[styles.iconBox, { backgroundColor: theme.colors.accent }]}>
            <Feather name="edit-3" size={20} color={theme.colors.primary} />
          </View>
          <View style={styles.copy}>
            <AppText variant="bodySemiBold" numberOfLines={2}>
              {title}
            </AppText>
            <AppText variant="bodySmall" color="mutedForeground" numberOfLines={1}>
              {metadataLine}
            </AppText>
          </View>
          <Feather name="arrow-right" size={20} color={theme.colors.mutedForeground} />
        </View>
      </Pressable>

      <Pressable
        accessibilityRole="button"
        accessibilityLabel={buildDraftDeleteAccessibilityLabel(stored)}
        onPress={() => onDeleteRequest(stored.id)}
        dataSet={webFocusDataSet({ action: 'menu' })}
        style={(state) => {
          const { pressed } = readPressableInteractionState(state);
          return [
            styles.menuButton,
            {
              backgroundColor: theme.colors.muted,
              borderLeftColor: theme.colors.border,
              opacity: pressed ? 0.85 : 1,
            },
          ];
        }}>
        <Feather name="more-horizontal" size={18} color={theme.colors.foreground} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'stretch',
    borderRadius: CARD_BORDER_RADIUS,
    borderWidth: StyleSheet.hairlineWidth,
  },
  mainPressable: {
    flex: 1,
    minHeight: 44,
    borderTopLeftRadius: CARD_BORDER_RADIUS,
    borderBottomLeftRadius: CARD_BORDER_RADIUS,
  },
  mainContent: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingLeft: 16,
    paddingRight: 8,
    paddingVertical: 14,
  },
  pressed: {
    opacity: 0.95,
  },
  iconBox: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  copy: {
    flex: 1,
    gap: 2,
    minWidth: 0,
  },
  menuButton: {
    width: 44,
    alignSelf: 'stretch',
    alignItems: 'center',
    justifyContent: 'center',
    borderLeftWidth: StyleSheet.hairlineWidth,
    borderTopRightRadius: CARD_BORDER_RADIUS,
    borderBottomRightRadius: CARD_BORDER_RADIUS,
  },
});