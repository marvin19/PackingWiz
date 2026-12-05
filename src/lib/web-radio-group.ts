import { useCallback, useLayoutEffect, useRef, useState } from 'react';
import { Platform, type PressableProps } from 'react-native';

import type { FocusablePressable } from '@/components/ui/focusable-pressable';
import type { ComponentRef } from 'react';

type WebKeyEvent = {
  key: string;
  preventDefault?: () => void;
  stopPropagation?: () => void;
};

export type WebRadioOptionProps = {
  tabIndex: 0 | -1;
  onFocus: () => void;
  onKeyDown: NonNullable<PressableProps['onKeyDown']>;
  nativeRef: (node: ComponentRef<typeof FocusablePressable> | null) => void;
};

type WebRadioGroupResult<T extends string> = {
  getOptionProps: (id: T) => WebRadioOptionProps;
};

function firstEnabledOptionId<T extends string>(
  optionIds: readonly T[],
  isOptionDisabled?: (id: T) => boolean,
): T {
  for (const id of optionIds) {
    if (!isOptionDisabled?.(id)) {
      return id;
    }
  }
  return optionIds[0];
}

function preventKeyEvent(event: Parameters<NonNullable<PressableProps['onKeyDown']>>[0]) {
  const nativeEvent = event.nativeEvent as unknown as WebKeyEvent;
  nativeEvent.preventDefault?.();
  nativeEvent.stopPropagation?.();
  event.preventDefault();
  event.stopPropagation();
}

function focusWebOption(node: ComponentRef<typeof FocusablePressable> | null) {
  if (Platform.OS !== 'web' || node == null) {
    return;
  }
  const element = node as unknown as HTMLElement;
  if (typeof element.focus === 'function') {
    element.focus();
  }
}

export function useWebRadioGroup<T extends string>(config: {
  optionIds: readonly T[];
  selectedId: T | null;
  onSelect: (id: T) => void;
  isOptionDisabled?: (id: T) => boolean;
}): WebRadioGroupResult<T> | null {
  const { optionIds, selectedId, onSelect, isOptionDisabled } = config;
  const firstFocusId = firstEnabledOptionId(optionIds, isOptionDisabled);
  const [focusedId, setFocusedId] = useState<T>(() => selectedId ?? firstFocusId);
  const [lastSelectedId, setLastSelectedId] = useState(selectedId);
  const optionRefs = useRef<Partial<Record<T, ComponentRef<typeof FocusablePressable> | null>>>({});
  const pendingFocusId = useRef<T | null>(null);

  if (selectedId !== lastSelectedId) {
    setLastSelectedId(selectedId);
    if (selectedId != null) {
      setFocusedId(selectedId);
    }
  }

  useLayoutEffect(() => {
    if (Platform.OS !== 'web' || pendingFocusId.current == null) {
      return;
    }
    const targetId = pendingFocusId.current;
    pendingFocusId.current = null;
    focusWebOption(optionRefs.current[targetId] ?? null);
  }, [focusedId]);

  const stepToId = useCallback(
    (direction: 1 | -1) => {
      if (optionIds.length === 0) {
        return focusedId;
      }
      const startIndex = optionIds.indexOf(focusedId);
      const safeStart = startIndex >= 0 ? startIndex : 0;
      for (let offset = 1; offset <= optionIds.length; offset += 1) {
        const index = (safeStart + direction * offset + optionIds.length) % optionIds.length;
        const candidate = optionIds[index];
        if (!isOptionDisabled?.(candidate)) {
          return candidate;
        }
      }
      return focusedId;
    },
    [focusedId, isOptionDisabled, optionIds],
  );

  const moveFocusAndSelect = useCallback(
    (nextId: T) => {
      pendingFocusId.current = nextId;
      setFocusedId(nextId);
      onSelect(nextId);
    },
    [onSelect],
  );

  const onOptionKeyDown = useCallback(
    (event: Parameters<NonNullable<PressableProps['onKeyDown']>>[0], optionId: T) => {
      if (Platform.OS !== 'web' || optionIds.length === 0) {
        return;
      }

      const nativeEvent = event.nativeEvent as unknown as WebKeyEvent;
      const { key } = nativeEvent;

      if (optionId !== focusedId) {
        return;
      }

      if (key === 'ArrowDown' || key === 'ArrowRight') {
        preventKeyEvent(event);
        moveFocusAndSelect(stepToId(1));
        return;
      }

      if (key === 'ArrowUp' || key === 'ArrowLeft') {
        preventKeyEvent(event);
        moveFocusAndSelect(stepToId(-1));
        return;
      }

      if (key === ' ' || key === 'Spacebar') {
        preventKeyEvent(event);
        onSelect(focusedId);
        return;
      }

      if (key === 'Enter') {
        preventKeyEvent(event);
        onSelect(focusedId);
      }
    },
    [focusedId, moveFocusAndSelect, onSelect, optionIds.length, stepToId],
  );

  const getOptionProps = useCallback(
    (id: T): WebRadioOptionProps => ({
      tabIndex: (id === focusedId ? 0 : -1) as 0 | -1,
      onFocus: () => setFocusedId(id),
      onKeyDown: (event) => onOptionKeyDown(event, id),
      nativeRef: (node) => {
        optionRefs.current[id] = node;
      },
    }),
    [focusedId, onOptionKeyDown],
  );

  if (Platform.OS !== 'web') {
    return null;
  }

  return {
    getOptionProps,
  };
}