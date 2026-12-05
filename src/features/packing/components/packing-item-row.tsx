import { Feather } from '@expo/vector-icons';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/app-text';
import type { PackingItem } from '@/domain/packing-item';
import type { Traveler } from '@/domain/traveler';
import {
  PACKING_ITEM_ACTION_SIZE,
  PACKING_ITEM_CARD_PADDING_HORIZONTAL,
} from '@/features/packing/components/packing-list-layout';
import {
  buildPackingItemCheckboxAccessibilityLabel,
  buildPackingItemSummaryAccessibilityLabel,
  packingItemCheckboxCheckedState,
} from '@/features/packing/utils/packing-item-accessibility';
import { FocusablePressable } from '@/components/ui/focusable-pressable';
import { hitSlopToMinTouchTarget } from '@/lib/compact-touch-target';
import { useTheme } from '@/hooks/use-theme';

const PACKING_CHECKBOX_VISIBLE_SIZE = 28;
const packingCheckboxHitSlop = hitSlopToMinTouchTarget(PACKING_CHECKBOX_VISIBLE_SIZE);
const packingItemSettingsHitSlop = hitSlopToMinTouchTarget(PACKING_ITEM_ACTION_SIZE);

export type PackingCheckboxIntent = 'packed' | 'purchased';

type PackingItemRowProps = {
  item: PackingItem;
  travelers: Traveler[];
  checkboxIntent: PackingCheckboxIntent;
  readOnly?: boolean;
  onCheckboxPress: (itemId: string) => void;
  onOpenSettings: (itemId: string) => void;
};

export function PackingItemRow({
  item,
  travelers,
  checkboxIntent,
  readOnly = false,
  onCheckboxPress,
  onOpenSettings,
}: PackingItemRowProps) {
  const theme = useTheme();

  const assigned = travelers.find(
    (traveler) => traveler.id === item.assignedTo,
  );
  const isPurchasedIntent = checkboxIntent === 'purchased';
  const checkboxChecked = packingItemCheckboxCheckedState(item, checkboxIntent);
  const checkboxLabel = buildPackingItemCheckboxAccessibilityLabel(item, checkboxIntent);
  const readOnlyAccessibilityLabel = buildPackingItemSummaryAccessibilityLabel(
    item,
    travelers,
    checkboxIntent,
    { includePackedState: true },
  );
  const editableSummaryAccessibilityLabel = buildPackingItemSummaryAccessibilityLabel(
    item,
    travelers,
    checkboxIntent,
    { includePackedState: false },
  );
  const historicalTitleColor =
    readOnly || item.packed ? theme.colors.mutedForeground : theme.colors.foreground;
  const personalNote = item.note?.trim();
  const hasSecondaryContent =
    Boolean(personalNote) ||
    item.source === 'important' ||
    item.needToBuy ||
    Boolean(assigned);

  const statusIndicator = (
    <View
      accessible={false}
      importantForAccessibility="no"
      accessibilityElementsHidden={readOnly ? true : undefined}
      style={[
        styles.checkButton,
        !hasSecondaryContent && styles.checkButtonSingleLine,
        {
          borderColor: checkboxChecked ? theme.colors.success : theme.colors.controlBorder,
          backgroundColor: checkboxChecked ? theme.colors.success : theme.colors.card,
        },
      ]}>
      {checkboxChecked ? (
        <Feather name="check" size={16} color={theme.colors.primaryForeground} />
      ) : isPurchasedIntent && readOnly ? (
        <Feather name="shopping-bag" size={14} color={theme.colors.buyForeground} />
      ) : null}
    </View>
  );

  const rowSurfaceStyle = readOnly
    ? { backgroundColor: theme.colors.muted }
    : item.packed
      ? { backgroundColor: theme.colors.muted }
      : null;

  return (
    <View
      style={[styles.row, rowSurfaceStyle]}
      accessible={readOnly}
      accessibilityRole={readOnly ? 'text' : undefined}
      accessibilityLabel={readOnly ? readOnlyAccessibilityLabel : undefined}>
      <View
        style={[
          styles.mainRow,
          !hasSecondaryContent && styles.mainRowSingleLine,
        ]}>
        {readOnly ? (
          statusIndicator
        ) : (
          <FocusablePressable
            accessibilityRole="checkbox"
            accessibilityLabel={checkboxLabel}
            accessibilityState={{ checked: checkboxChecked }}
            hitSlop={packingCheckboxHitSlop}
            onPress={() => onCheckboxPress(item.id)}
            webToggleOnSpace
            focusRingRadius={8}
            style={[
              styles.checkButton,
              !hasSecondaryContent && styles.checkButtonSingleLine,
              {
                borderColor: checkboxChecked
                  ? theme.colors.success
                  : theme.colors.controlBorder,
                backgroundColor: checkboxChecked
                  ? theme.colors.success
                  : theme.colors.card,
              },
            ]}>
            {checkboxChecked ? (
              <Feather
                name="check"
                size={16}
                color={theme.colors.primaryForeground}
              />
            ) : null}
          </FocusablePressable>
        )}

        <View
          style={styles.nameBlock}
          accessible={!readOnly}
          accessibilityRole={!readOnly ? 'text' : undefined}
          accessibilityLabel={!readOnly ? editableSummaryAccessibilityLabel : undefined}
          importantForAccessibility={readOnly ? 'no' : undefined}
          accessibilityElementsHidden={readOnly ? true : undefined}>
          <AppText
            variant="bodySmall"
            importantForAccessibility={readOnly ? undefined : 'no'}
            style={[
              styles.titleText,
              {
                fontFamily: theme.fontFamilies.sansMedium,
                color: historicalTitleColor,
                textDecorationLine: item.packed ? 'line-through' : 'none',
              },
            ]}>
            {item.name}
            {item.quantity > 1 ? (
              <AppText
                variant="caption"
                color="mutedForeground"
                style={styles.quantitySuffix}>
                {` · ×${item.quantity}`}
              </AppText>
            ) : null}
          </AppText>

          {item.source === 'important' || item.needToBuy || assigned ? (
            <View style={styles.metaRow}>
              {item.source === 'important' ? (
                <View
                  importantForAccessibility="no"
                  style={[
                    styles.importantBadge,
                    {
                      backgroundColor: `${theme.colors.important}26`,
                    },
                  ]}>
                  <Feather
                    name="alert-triangle"
                    size={11}
                    color={theme.colors.important}
                  />
                  <AppText
                    importantForAccessibility="no"
                    variant="micro"
                    style={{
                      color: theme.colors.importantForeground,
                      fontFamily: theme.fontFamilies.sansSemiBold,
                    }}>
                    Important
                  </AppText>
                </View>
              ) : null}
              {item.needToBuy ? (
                <View
                  importantForAccessibility="no"
                  style={[
                    styles.buyBadge,
                    {
                      backgroundColor: `${theme.colors.buy}26`,
                    },
                  ]}>
                  <Feather
                    name="shopping-bag"
                    size={11}
                    color={theme.colors.buyForeground}
                  />
                  <AppText
                    importantForAccessibility="no"
                    variant="micro"
                    style={{
                      color: theme.colors.buyForeground,
                      fontFamily: theme.fontFamilies.sansSemiBold,
                    }}>
                    Buy
                  </AppText>
                </View>
              ) : null}
              {assigned ? (
                <View
                  importantForAccessibility="no"
                  style={[
                    styles.ownerBadge,
                    {
                      backgroundColor: theme.colors.secondary,
                    },
                  ]}>
                  <AppText
                    importantForAccessibility="no"
                    variant="micro"
                    color="secondaryForeground"
                    style={{
                      fontFamily: theme.fontFamilies.sansMedium,
                    }}>
                    {assigned.name}
                  </AppText>
                </View>
              ) : null}
            </View>
          ) : null}

          {personalNote ? (
            <View style={styles.personalNoteRow} importantForAccessibility="no">
              <Feather
                name="file-text"
                size={11}
                color={theme.colors.mutedForeground}
                style={styles.personalNoteIcon}
              />
              <AppText
                variant="caption"
                color="mutedForeground"
                importantForAccessibility="no"
                numberOfLines={2}
                ellipsizeMode="tail"
                style={styles.personalNoteText}>
                {personalNote}
              </AppText>
            </View>
          ) : null}
        </View>

        {!readOnly ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Packing item settings for ${item.name}`}
            hitSlop={packingItemSettingsHitSlop}
            onPress={() => onOpenSettings(item.id)}
            style={({ pressed }) => [
              styles.iconButton,
              {
                backgroundColor: theme.colors.muted,
                opacity: pressed ? 0.85 : 1,
              },
            ]}>
            <View importantForAccessibility="no" accessibilityElementsHidden>
              <Feather name="more-horizontal" size={18} color={theme.colors.foreground} />
            </View>
          </Pressable>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    width: '100%',
  },
  mainRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    paddingHorizontal: PACKING_ITEM_CARD_PADDING_HORIZONTAL,
    paddingVertical: 10,
  },
  mainRowSingleLine: {
    alignItems: 'center',
  },
  checkButton: {
    width: 28,
    height: 28,
    borderRadius: 9999,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
    marginTop: 1,
  },
  checkButtonSingleLine: {
    marginTop: 0,
  },
  nameBlock: {
    flex: 1,
    minWidth: 0,
    gap: 2,
  },
  titleText: {
    flexShrink: 1,
  },
  quantitySuffix: {
    fontFamily: 'Inter_500Medium',
  },
  metaRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 6,
    marginTop: 2,
  },
  personalNoteRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 5,
    marginTop: 4,
  },
  personalNoteIcon: {
    marginTop: 2,
    flexShrink: 0,
    opacity: 0.85,
  },
  personalNoteText: {
    flex: 1,
    minWidth: 0,
    lineHeight: 18,
  },
  buyBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    borderRadius: 9999,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  importantBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    borderRadius: 9999,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  ownerBadge: {
    borderRadius: 9999,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  iconButton: {
    width: PACKING_ITEM_ACTION_SIZE,
    height: PACKING_ITEM_ACTION_SIZE,
    borderRadius: 9999,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
});