import React from 'react';
import TestRenderer, { act } from 'react-test-renderer';

import { AppTextInput, Field } from '@/components/ui/field';

jest.mock('@/hooks/use-theme', () => {
  const { theme } = jest.requireActual('@/theme') as typeof import('@/theme');
  return { useTheme: () => theme };
});

describe('Field', () => {
  it('uses controlBorder for default input outlines', () => {
    const { theme } = jest.requireActual('@/theme') as typeof import('@/theme');
    let tree: TestRenderer.ReactTestRenderer | undefined;

    act(() => {
      tree = TestRenderer.create(
        <Field label="Name">
          <AppTextInput value="" onChangeText={jest.fn()} />
        </Field>,
      );
    });

    const input = tree!.root.find(
      (node) => node.props.accessibilityLabel === 'Name' && node.props.value !== undefined,
    );
    const flatStyle = [input!.props.style].flat();
    expect(
      flatStyle.some(
        (entry) =>
          entry &&
          typeof entry === 'object' &&
          'borderColor' in entry &&
          entry.borderColor === theme.colors.controlBorder,
      ),
    ).toBe(true);
  });

  it('associates required labels with AppTextInput via accessibilityLabelledBy', () => {
    let tree: TestRenderer.ReactTestRenderer | undefined;

    act(() => {
      tree = TestRenderer.create(
        <Field label="Destination" required>
          <AppTextInput value="" onChangeText={jest.fn()} />
        </Field>,
      );
    });

    const input = tree!.root.find(
      (node) =>
        node.props.accessibilityLabel === 'Destination, required' &&
        node.props.value !== undefined,
    );
    expect(input).toBeTruthy();
    expect(input!.props.accessibilityLabelledBy).toBeTruthy();
    expect(input!.props.accessibilityHint).toBeUndefined();
  });

  it('does not put validation copy in the input hint', () => {
    let tree: TestRenderer.ReactTestRenderer | undefined;

    act(() => {
      tree = TestRenderer.create(
        <Field label="Name" required>
          <AppTextInput value="" onChangeText={jest.fn()} errorMessage="Name is required" />
        </Field>,
      );
    });

    const input = tree!.root.find(
      (node) => node.props.accessibilityLabel === 'Name, required' && node.props.value !== undefined,
    );
    expect(input!.props.accessibilityHint).toBeUndefined();
  });
});