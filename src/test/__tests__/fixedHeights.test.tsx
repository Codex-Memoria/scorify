import React from 'react';
import { describe, expect, it } from '@jest/globals';
import { Text, View } from 'react-native';
import { render, screen } from '@testing-library/react-native';
import { textsInFixedHeights } from '@/test/fixedHeights';

describe('textsInFixedHeights', () => {
  it('finds text in a box of fixed height that neither caps nor shrinks it', async () => {
    await render(
      <View>
        <View style={{ height: 44 }}>
          <Text>Cut</Text>
          <Text maxFontSizeMultiplier={1.4}>Capped</Text>
          <Text adjustsFontSizeToFit>Shrinks</Text>
        </View>
        <View style={{ minHeight: 44 }}>
          <Text>Grows</Text>
        </View>
      </View>
    );

    expect(textsInFixedHeights(screen.toJSON())).toEqual(['Cut']);
  });
});
