import { Feather } from '@expo/vector-icons';
import { useMemo, useState } from 'react';
import { AccessibilityInfo, Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/app-text';
import type { PackingProfile } from '@/domain/packing-profile';
import {
  availableSavedPackingProfiles,
  formatPackingProfileLabel,
} from '@/domain/trip-draft-profiles';
import type { TripDraft } from '@/domain/trip-draft';
import { AddPackingProfileSheet } from '@/features/trip-creation/components/add-packing-profile-sheet';
import { packingProfileListStyles } from '@/features/trip-creation/components/packing-profile-list-styles';
import { PackingProfileRow } from '@/features/trip-creation/components/packing-profile-row';
import { SavedPackingProfileRow } from '@/features/trip-creation/components/saved-packing-profile-row';
import { savedTravellerAddedAnnouncement } from '@/lib/form-accessibility';
import { useTheme } from '@/hooks/use-theme';
import { AccessibleList, AccessibleListItem } from '@/components/ui/accessible-collection';

type PackingProfilesStepProps = {
  draft: TripDraft;
  savedPackingProfiles: PackingProfile[];
  onAddProfile: (name: string, age: number, rememberForFutureTrips: boolean) => void;
  onAddSavedProfile: (profile: PackingProfile) => void;
  onRemoveProfile: (profileId: string) => void;
};

export function PackingProfilesStep({
  draft,
  savedPackingProfiles,
  onAddProfile,
  onAddSavedProfile,
  onRemoveProfile,
}: PackingProfilesStepProps) {
  const theme = useTheme();
  const [addProfileVisible, setAddProfileVisible] = useState(false);

  const availableSavedProfiles = useMemo(
    () => availableSavedPackingProfiles(savedPackingProfiles, draft.packingProfiles),
    [draft.packingProfiles, savedPackingProfiles],
  );

  return (
    <View style={styles.container}>
      <AppText variant="bodySmall" color="mutedForeground" style={styles.lead}>
        PackingWiz will create a packing list for each person selected here.
      </AppText>

      <View style={styles.section}>
        <AppText variant="sectionLabel" color="mutedForeground" style={styles.sectionLabel}>
          Selected
        </AppText>
        <AccessibleList style={packingProfileListStyles.list} accessibilityLabel="Selected travellers">
          {draft.packingProfiles.map((profile) => (
            <AccessibleListItem key={profile.id}>
              <PackingProfileRow
                profile={profile}
                canRemove={!profile.isSelf}
                onRemove={() => onRemoveProfile(profile.id)}
              />
            </AccessibleListItem>
          ))}
        </AccessibleList>
      </View>

      {availableSavedProfiles.length > 0 ? (
        <View style={styles.section}>
          <AppText variant="sectionLabel" color="mutedForeground" style={styles.sectionLabel}>
            People you&apos;ve packed for before
          </AppText>
          <AccessibleList
            style={packingProfileListStyles.list}
            accessibilityLabel="People you've packed for before">
            {availableSavedProfiles.map((profile) => (
              <AccessibleListItem key={profile.id}>
                <SavedPackingProfileRow
                  profile={profile}
                  onSelect={() => {
                    onAddSavedProfile(profile);
                    const label = formatPackingProfileLabel(profile);
                    void AccessibilityInfo.announceForAccessibility(savedTravellerAddedAnnouncement(label));
                  }}
                />
              </AccessibleListItem>
            ))}
          </AccessibleList>
        </View>
      ) : null}

      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Add someone new"
        onPress={() => setAddProfileVisible(true)}
        style={({ pressed }) => [
          packingProfileListStyles.addTrigger,
          { borderColor: theme.colors.border },
          pressed && packingProfileListStyles.addTriggerPressed,
        ]}>
        <Feather name="plus" size={16} color={theme.colors.primary} />
        <AppText variant="bodySmall" color="primary" style={{ fontFamily: theme.fontFamilies.sansSemiBold }}>
          Add someone new
        </AppText>
      </Pressable>

      <AddPackingProfileSheet
        visible={addProfileVisible}
        existingProfiles={draft.packingProfiles}
        onAdd={onAddProfile}
        onClose={() => setAddProfileVisible(false)}
      />

      <View style={[styles.infoBanner, { backgroundColor: theme.colors.muted }]}>
        <Feather name="users" size={16} color={theme.colors.primary} style={styles.infoIcon} />
        <AppText variant="caption" color="mutedForeground" style={styles.infoText}>
          Age helps tailor clothing and essentials. Me is always included for your own list.
        </AppText>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 20,
  },
  lead: {
    lineHeight: 20,
  },
  section: {
    gap: 8,
  },
  sectionLabel: {
    letterSpacing: 0.4,
  },
  infoBanner: {
    flexDirection: 'row',
    gap: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 16,
  },
  infoIcon: {
    marginTop: 2,
  },
  infoText: {
    flex: 1,
    lineHeight: 18,
  },
});
