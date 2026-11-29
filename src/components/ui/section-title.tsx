import { StyleSheet } from 'react-native';

import { AppText } from '@/components/ui/app-text';
import { SECTION_HEADING_LEVEL, headingAccessibilityProps } from '@/lib/heading-accessibility';

type SectionTitleProps = {
  children: string;
};

export function SectionTitle({ children }: SectionTitleProps) {
  return (
    <AppText
      {...headingAccessibilityProps(SECTION_HEADING_LEVEL)}
      variant="sectionLabel"
      color="mutedForeground"
      style={styles.title}>
      {children}
    </AppText>
  );
}

const styles = StyleSheet.create({
  title: {
    marginBottom: 12,
    paddingHorizontal: 4,
  },
});
