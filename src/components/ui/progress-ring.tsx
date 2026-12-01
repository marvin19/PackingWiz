import { Children, cloneElement, isValidElement, useState, type ReactElement } from 'react';
import { LayoutChangeEvent, StyleSheet, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';

import { AppText } from '@/components/ui/app-text';
import {
  clampProgressPercent,
  progressArcLength,
  progressRingStrokeGeometry,
  resolveProgressRingSize,
} from '@/components/ui/progress-ring-geometry';
import { useTheme } from '@/hooks/use-theme';

type ProgressRingProps = {
  value: number;
  size?: number;
  stroke?: number;
  children?: React.ReactNode;
};

type MeasurableChildProps = {
  onLayout?: (event: LayoutChangeEvent) => void;
};

export function ProgressRing({ value, size = 58, stroke = 6, children }: ProgressRingProps) {
  const theme = useTheme();
  const clamped = clampProgressPercent(value);
  const complete = clamped === 100;
  const [contentWidth, setContentWidth] = useState(0);
  const [contentHeight, setContentHeight] = useState(0);

  const resolvedSize = resolveProgressRingSize(size, stroke, contentWidth, contentHeight);
  const { center, radius, circumference } = progressRingStrokeGeometry(resolvedSize, stroke);
  const arcLength = progressArcLength(circumference, clamped);
  const dashOffset = circumference - arcLength;

  const handleContentLayout = (event: LayoutChangeEvent) => {
    const { width, height } = event.nativeEvent.layout;
    setContentWidth(width);
    setContentHeight(height);
  };

  const contentChild =
    Children.count(children) === 1 && isValidElement(children)
      ? cloneElement(children as ReactElement<MeasurableChildProps>, {
          onLayout: (event: LayoutChangeEvent) => {
            handleContentLayout(event);
            (children as ReactElement<MeasurableChildProps>).props.onLayout?.(event);
          },
        })
      : (
        <View onLayout={handleContentLayout} style={styles.measureWrap}>
          {children}
        </View>
        );

  const trackColor = complete ? theme.colors.success : theme.colors.muted;
  const progressColor = complete ? theme.colors.success : theme.colors.primary;
  const rounded = Math.round(clamped);

  return (
    <View
      accessibilityRole="progressbar"
      accessibilityLabel="Packing progress"
      accessibilityValue={{
        min: 0,
        max: 100,
        now: rounded,
        text: `${rounded} percent packed`,
      }}
      style={[styles.wrap, { width: resolvedSize, height: resolvedSize }]}>
      <View
        pointerEvents="none"
        importantForAccessibility="no-hide-descendants"
        accessibilityElementsHidden
        style={[styles.svgLayer, { width: resolvedSize, height: resolvedSize }]}>
        <Svg
          width={resolvedSize}
          height={resolvedSize}
          viewBox={`0 0 ${resolvedSize} ${resolvedSize}`}
          style={styles.svgFill}>
        <Circle
          cx={center}
          cy={center}
          r={radius}
          stroke={trackColor}
          strokeWidth={stroke}
          fill="none"
        />
        {!complete && clamped > 0 ? (
          <Circle
            cx={center}
            cy={center}
            r={radius}
            stroke={progressColor}
            strokeWidth={stroke}
            fill="none"
            strokeLinecap="round"
            strokeDasharray={`${circumference} ${circumference}`}
            strokeDashoffset={dashOffset}
            transform={`rotate(-90 ${center} ${center})`}
          />
        ) : null}
        </Svg>
      </View>
      <View
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
        style={styles.content}>
        {contentChild}
      </View>
    </View>
  );
}

type ProgressRingLabelProps = {
  value: number;
  onLayout?: (event: LayoutChangeEvent) => void;
};

export function ProgressRingLabel({ value, onLayout }: ProgressRingLabelProps) {
  const theme = useTheme();
  const clamped = clampProgressPercent(value);

  return (
    <AppText
      variant="bodySmall"
      onLayout={onLayout}
      style={[styles.label, { fontFamily: theme.fontFamilies.displayExtraBold, color: theme.colors.foreground }]}>
      {clamped}%
    </AppText>
  );
}

const styles = StyleSheet.create({
  wrap: {
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  svgLayer: {
    position: 'absolute',
    top: 0,
    left: 0,
  },
  svgFill: {
    width: '100%',
    height: '100%',
  },
  content: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
    maxWidth: '100%',
  },
  measureWrap: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: {
    textAlign: 'center',
  },
});