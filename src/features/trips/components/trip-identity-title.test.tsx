import React from 'react';
import { StyleSheet } from 'react-native';
import TestRenderer, { act } from 'react-test-renderer';

import { createDestinationFromText } from '@/domain/destination';
import { formatPackScreenIdentityAccessibilityLabel } from '@/domain/trip-identity-display';
import { TripIdentityTitle } from '@/features/trips/components/trip-identity-title';

jest.mock('@expo/vector-icons', () => ({
  Feather: 'Feather',
}));

jest.mock('@/hooks/use-theme', () => {
  const { theme } = jest.requireActual('@/theme') as typeof import('@/theme');
  return { useTheme: () => theme };
});

describe('TripIdentityTitle', () => {
  it('shows custom trip name with secondary destination line', () => {
    let tree: TestRenderer.ReactTestRenderer | undefined;

    act(() => {
      tree = TestRenderer.create(
        <TripIdentityTitle
          trip={{
            name: 'Sommerferie 2027',
            title: 'Sommerferie 2027',
            destination: createDestinationFromText('Madrid'),
          }}
        />,
      );
    });

    expect(tree!.root.findByProps({ children: 'Sommerferie 2027' })).toBeTruthy();
    expect(tree!.root.findByProps({ children: 'Madrid' })).toBeTruthy();
    expect(tree!.root.findByProps({ accessibilityLabel: 'Sommerferie 2027, Madrid' })).toBeTruthy();
  });

  it('omits secondary line when it would repeat the trip name', () => {
    let tree: TestRenderer.ReactTestRenderer | undefined;

    act(() => {
      tree = TestRenderer.create(
        <TripIdentityTitle
          trip={{
            name: 'Madrid',
            title: 'Madrid',
            destination: createDestinationFromText('Madrid'),
          }}
        />,
      );
    });

    const titleNodes = tree!.root.findAll(
      (node) => node.props.children === 'Madrid' && node.props.variant === 'title',
    );
    expect(titleNodes).toHaveLength(1);
    expect(tree!.root.findByProps({ accessibilityLabel: 'Madrid' })).toBeTruthy();
  });

  it('uses compact inline typography with two-line wrap beside constrained header chrome', () => {
    let tree: TestRenderer.ReactTestRenderer | undefined;
    const longName =
      'Family summer cabin trip with grandparents and cousins across two weeks';

    act(() => {
      tree = TestRenderer.create(
        <TripIdentityTitle
          layout="inline"
          trip={{
            name: longName,
            title: longName,
            destination: createDestinationFromText('Norefjell', 'Norway'),
          }}
        />,
      );
    });

    const title = tree!.root.findByProps({ children: longName });
    expect(title.props.variant).toBe('subheading');
    expect(title.props.numberOfLines).toBe(2);
    expect(title.props.maxFontSizeMultiplier).toBeUndefined();
    expect(tree!.root.findByProps({ accessibilityLabel: `${longName}, Norefjell, Norway` })).toBeTruthy();
  });

  it('allows stacked layout to wrap long titles up to three lines', () => {
    let tree: TestRenderer.ReactTestRenderer | undefined;
    const longName = 'Annual company offsite and team-building retreat in the mountains';

    act(() => {
      tree = TestRenderer.create(
        <TripIdentityTitle
          layout="stacked"
          trip={{
            name: longName,
            title: longName,
            destination: createDestinationFromText('Lisbon', 'Portugal'),
          }}
        />,
      );
    });

    const title = tree!.root.findByProps({ children: longName });
    expect(title.props.variant).toBe('title');
    expect(title.props.numberOfLines).toBe(3);
  });

  it('renders inline composite destination without flex-collapsing subtitle styles (PW-TECH-001H-A)', () => {
    let tree: TestRenderer.ReactTestRenderer | undefined;
    const destinationLine = 'Tokyo & Kyoto, Japan';

    act(() => {
      tree = TestRenderer.create(
        <TripIdentityTitle
          layout="inline"
          trip={{
            name: 'Kirsebærblomstring',
            title: 'Kirsebærblomstring',
            destination: createDestinationFromText('Tokyo & Kyoto', 'Japan'),
          }}
        />,
      );
    });

    expect(tree!.root.findByProps({ name: 'map-pin', size: 14 })).toBeTruthy();
    const location = tree!.root.findByProps({ children: destinationLine });
    expect(location.props.color).toBe('mutedForeground');
    const locationStyle = StyleSheet.flatten(location.props.style);
    expect(locationStyle.flex).toBe(1);
    expect(tree!.root.findByProps({ accessibilityLabel: `Kirsebærblomstring, ${destinationLine}` })).toBeTruthy();
  });

  it('renders the location pin on inline and stacked layouts by default', () => {
    let inlineTree: TestRenderer.ReactTestRenderer | undefined;
    let stackedTree: TestRenderer.ReactTestRenderer | undefined;

    act(() => {
      inlineTree = TestRenderer.create(
        <TripIdentityTitle
          layout="inline"
          trip={{
            name: 'Skiferie',
            title: 'Skiferie',
            destination: createDestinationFromText('Chamonix', 'France'),
          }}
        />,
      );
      stackedTree = TestRenderer.create(
        <TripIdentityTitle
          layout="stacked"
          trip={{
            name: 'Skiferie',
            title: 'Skiferie',
            destination: createDestinationFromText('Chamonix', 'France'),
          }}
        />,
      );
    });

    expect(inlineTree!.root.findByProps({ name: 'map-pin' })).toBeTruthy();
    expect(stackedTree!.root.findByProps({ name: 'map-pin' })).toBeTruthy();
    expect(
      inlineTree!.root.find(
        (node) => node.props.accessibilityElementsHidden === true,
      ),
    ).toBeTruthy();
  });

  it('stacked layout still renders a distinct destination subtitle', () => {
    let tree: TestRenderer.ReactTestRenderer | undefined;

    act(() => {
      tree = TestRenderer.create(
        <TripIdentityTitle
          layout="stacked"
          trip={{
            name: 'Cherry blossom',
            title: 'Cherry blossom',
            destination: createDestinationFromText('Tokyo & Kyoto', 'Japan'),
          }}
        />,
      );
    });

    expect(tree!.root.findByProps({ children: 'Tokyo & Kyoto, Japan' })).toBeTruthy();
    expect(tree!.root.findByProps({ name: 'map-pin' })).toBeTruthy();
  });

  it('does not cap destination subtitle font scaling (PW-005A-D4 / A11Y-013)', () => {
    let tree: TestRenderer.ReactTestRenderer | undefined;

    act(() => {
      tree = TestRenderer.create(
        <TripIdentityTitle
          layout="inline"
          trip={{
            name: 'Hyttetur',
            title: 'Hyttetur',
            destination: createDestinationFromText('Norefjell', 'Norway'),
          }}
        />,
      );
    });

    const location = tree!.root.findByProps({ children: 'Norefjell, Norway' });
    expect(location.props.maxFontSizeMultiplier).toBeUndefined();
  });

  it('puts Pack packing-list context on the heading, not the wrapper (PW-005A-F4)', () => {
    const trip = {
      name: 'Kirsebærblomstring',
      title: 'Kirsebærblomstring',
      destination: createDestinationFromText('Tokyo & Kyoto', 'Japan'),
    };
    const expectedLabel = formatPackScreenIdentityAccessibilityLabel(trip);
    let tree: TestRenderer.ReactTestRenderer | undefined;

    act(() => {
      tree = TestRenderer.create(<TripIdentityTitle trip={trip} layout="inline" packScreenContext />);
    });

    const heading = tree!.root.findByProps({
      accessibilityRole: 'header',
      children: 'Kirsebærblomstring',
    });
    expect(heading.props.accessibilityLabel).toBe(expectedLabel);

    const viewNodesWithPackLabel = tree!.root.findAll(
      (node) =>
        typeof node.type === 'string' &&
        node.type.toLowerCase() === 'view' &&
        typeof node.props.accessibilityLabel === 'string' &&
        node.props.accessibilityLabel.includes('packing list'),
    );
    expect(viewNodesWithPackLabel).toHaveLength(0);

    const nonAccessibleWrapper = tree!.root.findAll(
      (node) => node.props.accessible === false && node.props.importantForAccessibility === 'no',
    );
    expect(nonAccessibleWrapper.length).toBeGreaterThanOrEqual(1);
    expect(tree!.root.findByProps({ children: 'Tokyo & Kyoto, Japan' })).toBeTruthy();
  });

  it('exposes Pack destination subtitle separately from the heading (PW-005A-F6)', () => {
    const trip = {
      name: 'Kirsebærblomstring',
      title: 'Kirsebærblomstring',
      destination: createDestinationFromText('Tokyo & Kyoto', 'Japan'),
    };
    let tree: TestRenderer.ReactTestRenderer | undefined;

    act(() => {
      tree = TestRenderer.create(<TripIdentityTitle trip={trip} layout="inline" packScreenContext />);
    });

    expect(
      tree!.root.findByProps({
        accessibilityRole: 'header',
        children: 'Kirsebærblomstring',
      }).props.accessibilityLabel,
    ).toBe('Kirsebærblomstring, packing list');

    const destination = tree!.root.findByProps({ children: 'Tokyo & Kyoto, Japan' });
    expect(destination.props.accessibilityElementsHidden).not.toBe(true);

    const hiddenRows = tree!.root.findAll(
      (node) =>
        node.props.accessibilityElementsHidden === true &&
        node.props.importantForAccessibility === 'no-hide-descendants',
    );
    expect(hiddenRows).toHaveLength(0);
  });

  it('omits a Pack destination stop when the secondary line is absent (PW-005A-F6)', () => {
    let tree: TestRenderer.ReactTestRenderer | undefined;

    act(() => {
      tree = TestRenderer.create(
        <TripIdentityTitle
          layout="inline"
          packScreenContext
          trip={{
            name: 'Madrid',
            title: 'Madrid',
            destination: createDestinationFromText('Madrid'),
          }}
        />,
      );
    });

    expect(
      tree!.root.findByProps({ accessibilityRole: 'header', children: 'Madrid' }).props
        .accessibilityLabel,
    ).toBe('Madrid, packing list');
    expect(tree!.root.findAll((node) => node.props.color === 'mutedForeground')).toHaveLength(0);
  });

  it('does not add packing list suffix without packScreenContext', () => {
    const trip = {
      name: 'Hyttetur',
      title: 'Hyttetur',
      destination: createDestinationFromText('Norefjell', 'Norway'),
    };
    let tree: TestRenderer.ReactTestRenderer | undefined;

    act(() => {
      tree = TestRenderer.create(<TripIdentityTitle trip={trip} layout="stacked" />);
    });

    expect(
      tree!.root.findAll(
        (node) =>
          typeof node.props.accessibilityLabel === 'string' &&
          node.props.accessibilityLabel.includes('packing list'),
      ),
    ).toHaveLength(0);
    expect(tree!.root.findByProps({ accessibilityLabel: 'Hyttetur, Norefjell, Norway' })).toBeTruthy();
  });

  it('does not render a location row when destination is empty', () => {
    let tree: TestRenderer.ReactTestRenderer | undefined;

    act(() => {
      tree = TestRenderer.create(
        <TripIdentityTitle
          trip={{
            name: 'Mystery trip',
            title: 'Mystery trip',
            destination: createDestinationFromText(''),
          }}
        />,
      );
    });

    expect(tree!.root.findByProps({ children: 'Mystery trip' })).toBeTruthy();
    expect(tree!.root.findByProps({ accessibilityLabel: 'Mystery trip' })).toBeTruthy();
    expect(tree!.root.findAllByProps({ color: 'mutedForeground' })).toHaveLength(0);
    expect(tree!.root.findAll((node) => node.props.name === 'map-pin')).toHaveLength(0);
  });
});
