import React from 'react';
import { View } from 'react-native';
import { describe, expect, it } from '@jest/globals';
import { render, screen } from '@testing-library/react-native';
import type { TestInstance } from 'test-renderer';
import { argbOf } from '@/test/argbOf';
import { hostChildren } from '@/test/hostElements';
import { required } from '@/test/required';
import { symbolFills } from '@/test/symbolFills';
import { ScorifySymbol } from '@/ui/brand/ScorifySymbol';
import type { SymbolPalette } from '@/ui/brand/symbolGeometry';
import { BRAND_PALETTE, SCORIFY_SYMBOL, symbolInk } from '@/ui/brand/symbolGeometry';

const SHAPES = [...SCORIFY_SYMBOL.paths, ...SCORIFY_SYMBOL.circles];

/** A colour of its own for each slot, to tell which slot a shape was inked from. */
const DISTINCT_PALETTE: SymbolPalette = { navy: '#010101', teal: '#020202', offWhite: '#030303', gold: '#040404', white: '#050505' };

async function symbolIn(palette: SymbolPalette): Promise<TestInstance> {
  await render(
    <View testID="holder">
      <ScorifySymbol palette={palette} widthPt={90} heightPt={80} />
    </View>
  );

  return required(hostChildren(screen.getByTestId('holder'))[0], 'the symbol');
}

describe('ScorifySymbol', () => {
  it('fills the box it is given, hidden from screen readers', async () => {
    const { props } = await symbolIn(BRAND_PALETTE);

    expect([props.width, props.height, props['aria-hidden']]).toEqual([90, 80, true]);
  });

  it('inks each shape from the slot it names, and uses every slot', async () => {
    const fills = [...symbolFills(await symbolIn(DISTINCT_PALETTE)).values()];

    expect(fills).toEqual(SHAPES.map((shape) => argbOf(symbolInk(DISTINCT_PALETTE, shape.color))));
    expect(new Set(fills)).toEqual(new Set(Object.values(DISTINCT_PALETTE).map(argbOf)));
  });
});

describe('SCORIFY_SYMBOL', () => {
  it('gives every shape its part in the one-colour icon, which scripts/make-icons.py cuts from it', () => {
    expect(SHAPES.filter(({ mono }) => !['solid', 'hole', 'none'].includes(mono))).toEqual([]);
  });
});

describe('symbolInk', () => {
  it('refuses a colour the palette lacks', () => {
    expect(() => symbolInk(BRAND_PALETTE, 'purple')).toThrow('The Scorify symbol has no colour named purple.');
  });
});
