import React from 'react';
import { Platform } from 'react-native';
import TestRenderer, { act } from 'react-test-renderer';

import { useWebRadioGroup } from '@/lib/web-radio-group';

type TestId = 'a' | 'b' | 'c';

function renderGroup(selectedId: TestId | null, onSelect = jest.fn(), isOptionDisabled?: (id: TestId) => boolean) {
  const apiRef: {
    current: ReturnType<typeof useWebRadioGroup<TestId>> | null;
  } = { current: null };

  function Probe() {
    apiRef.current = useWebRadioGroup({
      optionIds: ['a', 'b', 'c'],
      selectedId,
      onSelect,
      isOptionDisabled,
    });
    return null;
  }

  act(() => {
    TestRenderer.create(<Probe />);
  });

  return { result: () => apiRef.current!, onSelect };
}

function keyEvent(key: string, optionId: TestId, group: NonNullable<ReturnType<typeof useWebRadioGroup<TestId>>>) {
  const props = group.getOptionProps(optionId);
  act(() => {
    props.onKeyDown({
      nativeEvent: { key },
      preventDefault: jest.fn(),
      stopPropagation: jest.fn(),
    } as never);
  });
}

describe('useWebRadioGroup (PW-005A-E6)', () => {
  const originalPlatform = Platform.OS;

  afterEach(() => {
    Object.defineProperty(Platform, 'OS', { configurable: true, value: originalPlatform });
  });

  it('returns null on native platforms', () => {
    Object.defineProperty(Platform, 'OS', { configurable: true, value: 'ios' });
    const { result } = renderGroup('a');
    expect(result()).toBeNull();
  });

  it('uses one tab stop and keeps null selectedId until explicit activation', () => {
    Object.defineProperty(Platform, 'OS', { configurable: true, value: 'web' });
    const onSelect = jest.fn();
    const { result } = renderGroup(null, onSelect);

    expect(result().getOptionProps('a').tabIndex).toBe(0);
    expect(result().getOptionProps('b').tabIndex).toBe(-1);
    expect(onSelect).not.toHaveBeenCalled();
  });

  it('moves focus tab stop with arrow navigation and updates selection', () => {
    Object.defineProperty(Platform, 'OS', { configurable: true, value: 'web' });
    const onSelect = jest.fn();
    const { result } = renderGroup(null, onSelect);

    keyEvent('ArrowDown', 'a', result());

    expect(onSelect).toHaveBeenCalledWith('b');
    expect(result().getOptionProps('b').tabIndex).toBe(0);
    expect(result().getOptionProps('a').tabIndex).toBe(-1);
  });

  it('activates the focused option with Space without scrolling defaults', () => {
    Object.defineProperty(Platform, 'OS', { configurable: true, value: 'web' });
    const onSelect = jest.fn();
    const { result } = renderGroup(null, onSelect);
    const props = result().getOptionProps('a');
    const preventDefault = jest.fn();

    act(() => {
      props.onKeyDown({
        nativeEvent: { key: ' ' },
        preventDefault,
        stopPropagation: jest.fn(),
      } as never);
    });

    expect(onSelect).toHaveBeenCalledTimes(1);
    expect(onSelect).toHaveBeenCalledWith('a');
    expect(preventDefault).toHaveBeenCalled();
  });

  it('activates only the focused option on Enter', () => {
    Object.defineProperty(Platform, 'OS', { configurable: true, value: 'web' });
    const onSelect = jest.fn();
    const { result } = renderGroup(null, onSelect);
    const group = result();

    keyEvent('Enter', 'b', group);
    expect(onSelect).not.toHaveBeenCalled();

    keyEvent('Enter', 'a', group);
    expect(onSelect).toHaveBeenCalledWith('a');
  });

  it('skips disabled options when wrapping', () => {
    Object.defineProperty(Platform, 'OS', { configurable: true, value: 'web' });
    const onSelect = jest.fn();
    const { result } = renderGroup('a', onSelect, (id) => id === 'b');

    keyEvent('ArrowDown', 'a', result());

    expect(onSelect).toHaveBeenCalledWith('c');
    expect(result().getOptionProps('c').tabIndex).toBe(0);
  });
});