import React from 'react';
import { describe, expect, it } from '@jest/globals';
import { render, screen } from '@testing-library/react-native';
import { Text, View } from 'react-native';
import { hostChildren, styleOf } from '@/test/hostElements';

describe('hostChildren', () => {
  it('gives the host elements of an element, leaving out its text', async () => {
    await render(
      <View testID="parent">
        <View testID="first" />
        <Text>Second</Text>
      </View>
    );

    expect(hostChildren(screen.getByTestId('parent')).map((child) => child.props.testID ?? child.type)).toEqual(['first', 'Text']);
  });
});

describe('styleOf', () => {
  it('flattens the styles an element is given, the later one winning', async () => {
    await render(<View testID="box" style={[{ width: 10, height: 20 }, { width: 30 }]} />);

    expect(styleOf(screen.getByTestId('box'))).toEqual({ width: 30, height: 20 });
  });

  it('is empty for an element that has no style', async () => {
    await render(<View testID="box" />);

    expect(styleOf(screen.getByTestId('box'))).toEqual({});
  });
});
