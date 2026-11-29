import { Feather } from '@expo/vector-icons';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/app-text';
import { formatTripCardLocationLine } from '@/domain/destination';
import { SummaryDetailCard } from '@/features/trip-creation/components/summary-detail-card';
import { getAccommodationIcon, getBagIcon } from '@/features/trip-creation/utils/catalog-icons';
import {
  getBagsSummaryLabel,
  getStayingInSummaryLabel,
  getTripContextLabel,
} from '@/features/trip-creation/utils/summary-labels';
import type { ReuseTripFormState } from '@/features/trips/utils/reuse-trip-view-model';
import type { ReuseTripSection } from '@/features/trips/utils/reuse-trip-navigation';
import { getTripContextIcon } from '@/features/trips/utils/trip-context-icon';
import { useTheme } from '@/hooks/use-theme';
import { spacing } from '@/theme/spacing';

type ReuseTripDetailsSummaryProps = {
  form: ReuseTripFormState;
  onEditSection: (section: ReuseTripSection) => void;
};

export function ReuseTripDetailsSummary({ form, onEditSection }: ReuseTripDetailsSummaryProps) {
  const theme = useTheme();
  const tripContextIcon = getTripContextIcon(form.tripContext[0]);
  const accommodationIcon = getAccommodationIcon(form.accommodation);
  const packingInIcon = getBagIcon('carryon');
  const destinationLine = formatTripCardLocationLine(form.destination);

  return (
    <View style={styles.factsStack}>
      <SummaryDetailCard
        icon={<Feather name="map-pin" size={16} color={theme.colors.primary} />}
        title="Destination"
        editAccessibilityLabel="Edit destination"
        onEdit={() => onEditSection('destination')}>
        <AppText variant="bodySmall" color="mutedForeground" style={styles.factValue}>
          {destinationLine || 'Add destination'}
        </AppText>
      </SummaryDetailCard>

      <SummaryDetailCard
        icon={<Feather name={tripContextIcon} size={16} color={theme.colors.primary} />}
        title="Trip context"
        editAccessibilityLabel="Edit trip context"
        onEdit={() => onEditSection('trip-context')}>
        <AppText variant="bodySmall" color="mutedForeground" style={styles.factValue}>
          {getTripContextLabel(form.tripContext)}
        </AppText>
      </SummaryDetailCard>

      <SummaryDetailCard
        icon={<Feather name={accommodationIcon} size={16} color={theme.colors.primary} />}
        title="Staying in"
        editAccessibilityLabel="Edit accommodation and laundry"
        onEdit={() => onEditSection('accommodation')}>
        <AppText variant="bodySmall" color="mutedForeground" style={styles.factValue}>
          {getStayingInSummaryLabel(form.accommodation, form.laundry)}
        </AppText>
      </SummaryDetailCard>

      <SummaryDetailCard
        icon={<Feather name={packingInIcon} size={16} color={theme.colors.primary} />}
        title="Packing in"
        editAccessibilityLabel="Edit bags"
        onEdit={() => onEditSection('bags')}>
        <AppText variant="bodySmall" color="mutedForeground" style={styles.factValue}>
          {getBagsSummaryLabel(form.bags)}
        </AppText>
      </SummaryDetailCard>

      <SummaryDetailCard
        icon={<Feather name="file-text" size={16} color={theme.colors.primary} />}
        title="Additional information"
        editAccessibilityLabel="Edit additional information"
        onEdit={() => onEditSection('note')}>
        {form.note ? (
          <AppText variant="bodySmall" color="mutedForeground" style={styles.factValue}>
            {form.note}
          </AppText>
        ) : (
          <AppText variant="bodySmall" color="mutedForeground" style={styles.factValue}>
            No information added
          </AppText>
        )}
      </SummaryDetailCard>
    </View>
  );
}

const styles = StyleSheet.create({
  factsStack: {
    gap: 0,
    marginBottom: spacing.lg,
  },
  factValue: {
    lineHeight: 20,
  },
});