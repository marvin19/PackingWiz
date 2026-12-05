import { Feather } from '@expo/vector-icons';
import { StyleSheet, View } from 'react-native';

import { OptionCard } from '@/components/ui/option-card';
import { RadioRow } from '@/components/ui/radio-row';
import { AppText } from '@/components/ui/app-text';
import { AccessibleList, AccessibleListItem } from '@/components/ui/accessible-collection';
import { choiceGroupAccessibilityProps } from '@/lib/form-accessibility';
import { ACCOMMODATIONS, LAUNDRY_OPTIONS } from '@/domain/catalog';
import type { AccommodationId, LaundryOption } from '@/domain/trip';
import type { TripDraft } from '@/domain/trip-draft';
import { getAccommodationIcon } from '@/features/trip-creation/utils/catalog-icons';
import { useTheme } from '@/hooks/use-theme';
import { useWebRadioGroup } from '@/lib/web-radio-group';

type AccommodationStepProps = {
  draft: TripDraft;
  onSelectAccommodation: (id: AccommodationId) => void;
  onSelectLaundry: (id: LaundryOption) => void;
};

export function AccommodationStep({
  draft,
  onSelectAccommodation,
  onSelectLaundry,
}: AccommodationStepProps) {
  const theme = useTheme();
  const accommodationIds = ACCOMMODATIONS.map((entry) => entry.id);
  const laundryIds = LAUNDRY_OPTIONS.map((entry) => entry.id);
  const accommodationRadioGroup = useWebRadioGroup({
    optionIds: accommodationIds,
    selectedId: draft.accommodation,
    onSelect: onSelectAccommodation,
  });
  const laundryRadioGroup = useWebRadioGroup({
    optionIds: laundryIds,
    selectedId: draft.laundry,
    onSelect: onSelectLaundry,
  });

  return (
    <View style={styles.container}>
      <View>
        <AppText
          variant="bodySmall"
          style={styles.sectionLabel}
          accessibilityRole="header"
          nativeID="accommodation-group-label">
          Accommodation
        </AppText>
        <View
          style={styles.grid}
          {...choiceGroupAccessibilityProps('Accommodation')}
          accessibilityLabelledBy="accommodation-group-label"
        >
          {ACCOMMODATIONS.map((accommodation) => {
            const webProps = accommodationRadioGroup?.getOptionProps(accommodation.id);
            return (
              <OptionCard
                key={accommodation.id}
                compact
                label={accommodation.label}
                icon={getAccommodationIcon(accommodation.id)}
                selected={draft.accommodation === accommodation.id}
                onPress={() => onSelectAccommodation(accommodation.id)}
                tabIndex={webProps?.tabIndex}
                onFocus={webProps?.onFocus}
                onKeyDown={webProps?.onKeyDown}
                nativeRef={webProps?.nativeRef}
              />
            );
          })}
        </View>
      </View>

      <View>
        <View style={styles.laundryHeading}>
          <Feather name="droplet" size={16} color={theme.colors.primary} />
          <AppText
            variant="bodySmall"
            style={styles.sectionLabel}
            accessibilityRole="header"
            nativeID="laundry-group-label">
            Will you be able to wash clothes?
          </AppText>
        </View>
        <AppText variant="caption" color="mutedForeground" style={styles.laundryHint}>
          We use this to decide how much clothing you really need.
        </AppText>
        <AccessibleList
          style={styles.radioList}
          {...choiceGroupAccessibilityProps('Laundry options')}
          accessibilityLabelledBy="laundry-group-label"
        >
          {LAUNDRY_OPTIONS.map((option) => {
            const webProps = laundryRadioGroup?.getOptionProps(option.id);
            return (
              <AccessibleListItem key={option.id}>
                <RadioRow
                  label={option.label}
                  selected={draft.laundry === option.id}
                  onPress={() => onSelectLaundry(option.id)}
                  tabIndex={webProps?.tabIndex}
                  onFocus={webProps?.onFocus}
                  onKeyDown={webProps?.onKeyDown}
                  nativeRef={webProps?.nativeRef}
                />
              </AccessibleListItem>
            );
          })}
        </AccessibleList>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 24,
  },
  sectionLabel: {
    paddingHorizontal: 4,
    marginBottom: 12,
    fontFamily: 'Inter_600SemiBold',
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  laundryHeading: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 4,
    marginBottom: 4,
  },
  laundryHint: {
    paddingHorizontal: 4,
    marginBottom: 12,
  },
  radioList: {
    gap: 8,
  },
});
