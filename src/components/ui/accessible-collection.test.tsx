import React from 'react';
import { View } from 'react-native';
import TestRenderer, { act } from 'react-test-renderer';

import { AccessibleList, AccessibleListItem } from '@/components/ui/accessible-collection';

describe('AccessibleList collection (PW-005A-B3)', () => {
  it('applies list and listitem roles while keeping items non-merged', () => {
    let tree: TestRenderer.ReactTestRenderer | undefined;

    act(() => {
      tree = TestRenderer.create(
        <AccessibleList>
          <AccessibleListItem>
            <View accessibilityRole="button" accessibilityLabel="Trip card" />
          </AccessibleListItem>
        </AccessibleList>,
      );
    });

    expect(tree!.root.findByProps({ accessibilityRole: 'list' })).toBeTruthy();
    const listItem = tree!.root.find(
      (node) =>
        typeof node.type === 'string' &&
        node.props.accessibilityRole === 'listitem' &&
        node.props.accessible === false,
    );
    expect(listItem).toBeTruthy();
  });
});