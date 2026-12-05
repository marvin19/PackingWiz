import {
  checkboxGroupAccessibilityProps,
  choiceGroupAccessibilityProps,
  errorMessageAccessibilityProps,
  modalOverlayAccessibilityProps,
  modalSheetTitleAccessibilityProps,
  modalSurfaceAccessibilityProps,
  requiredFieldAccessibilityLabel,
  savedTravellerAddAccessibilityLabel,
  savedTravellerAddedAnnouncement,
  wizardStepProgressAccessibilityLabel,
} from '@/lib/form-accessibility';

describe('form-accessibility', () => {
  it('builds required field labels', () => {
    expect(requiredFieldAccessibilityLabel('Destination', true)).toBe('Destination, required');
    expect(requiredFieldAccessibilityLabel('Note', false)).toBe('Note');
  });

  it('builds wizard step progress label', () => {
    expect(wizardStepProgressAccessibilityLabel(0, 7)).toBe('Step 1 of 7');
    expect(wizardStepProgressAccessibilityLabel(6, 7)).toBe('Step 7 of 7');
  });

  it('exposes error alert semantics', () => {
    expect(errorMessageAccessibilityProps()).toEqual({
      accessibilityRole: 'alert',
      accessibilityLiveRegion: 'polite',
    });
  });

  it('builds choice group props', () => {
    expect(choiceGroupAccessibilityProps('Accommodation')).toEqual({
      accessibilityRole: 'radiogroup',
      accessibilityLabel: 'Accommodation',
    });
  });

  it('builds checkbox group props with a web role', () => {
    const props = checkboxGroupAccessibilityProps('Travel context');
    expect(props.accessibilityLabel).toBe('Travel context');
  });

  it('builds saved traveller add copy', () => {
    expect(savedTravellerAddAccessibilityLabel('Emilie, 8')).toBe('Add Emilie, 8 to this trip');
    expect(savedTravellerAddedAnnouncement('Emilie, 8')).toBe('Emilie, 8 added to trip');
  });

  it('exposes modal surface props without a redundant dialog suffix (PW-005A-F2)', () => {
    expect(modalSurfaceAccessibilityProps('Filter list')).toEqual({
      accessibilityViewIsModal: true,
      accessibilityLabel: 'Filter list',
    });
  });

  it('exposes modal overlay props for celebration-style overlays', () => {
    expect(modalOverlayAccessibilityProps()).toEqual({ accessibilityViewIsModal: true });
  });

  it('hides duplicate sheet titles from screen readers when the modal is named', () => {
    expect(modalSheetTitleAccessibilityProps()).toEqual({
      importantForAccessibility: 'no',
      accessibilityElementsHidden: true,
    });
  });
});