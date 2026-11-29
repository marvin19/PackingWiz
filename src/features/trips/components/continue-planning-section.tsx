import type { Href } from 'expo-router';
import { View } from 'react-native';

import { SectionTitle } from '@/components/ui/section-title';
import type { StoredTripDraft } from '@/domain/trip-drafts-state';
import { DraftPlanningList } from '@/features/trips/components/draft-planning-list';
import { HomeViewAllLink } from '@/features/trips/components/home-view-all-link';
import {
  buildViewAllDraftsAccessibilityLabel,
  buildViewAllDraftsLabel,
  getHomeDraftPreview,
} from '@/features/trips/utils/draft-home-preview';

type ContinuePlanningSectionProps = {
  drafts: StoredTripDraft[];
  onResumeDraft: (draftId: string) => void;
  onDeleteDraft: (draftId: string) => void;
  onViewAllDrafts?: () => void;
  viewAllDraftsHref?: Href;
};

export function ContinuePlanningSection({
  drafts,
  onResumeDraft,
  onDeleteDraft,
  onViewAllDrafts,
  viewAllDraftsHref,
}: ContinuePlanningSectionProps) {
  const { visibleDrafts, totalCount, hasMore } = getHomeDraftPreview(drafts);

  if (drafts.length === 0) {
    return null;
  }

  return (
    <View>
      <SectionTitle>Continue planning</SectionTitle>
      <DraftPlanningList
        drafts={visibleDrafts}
        onResumeDraft={onResumeDraft}
        onDeleteDraft={onDeleteDraft}
      />

      {hasMore && onViewAllDrafts && viewAllDraftsHref ? (
        <HomeViewAllLink
          contextual
          label={buildViewAllDraftsLabel(totalCount)}
          accessibilityLabel={buildViewAllDraftsAccessibilityLabel(totalCount)}
          href={viewAllDraftsHref}
          onPress={onViewAllDrafts}
        />
      ) : null}
    </View>
  );
}
