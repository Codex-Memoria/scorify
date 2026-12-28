import React from 'react';
import { afterEach, describe, expect, it, jest } from '@jest/globals';
import { screen } from '@testing-library/react-native';
import { atLargestText } from '@/test/atLargestText';
import { atTextSize } from '@/test/atTextSize';
import { styleOf } from '@/test/hostElements';
import { renderApp } from '@/test/render';
import { required } from '@/test/required';
import { HeroTitleRow } from '@/ui/layout/HeroTitleRow';
import { Body } from '@/ui/typography/Body';

afterEach(() => {
  jest.restoreAllMocks();
});

const titleBox = () => required(screen.getByRole('header', { name: 'Jeux' }).parent, 'the title’s box');
const direction = (): unknown => styleOf(titleBox()).flexDirection;

describe('HeroTitleRow', () => {
  it('reads its title as a heading, with its action beside it at the regular text size', async () => {
    await renderApp(<HeroTitleRow title="Jeux" action={<Body>Nouveau</Body>} />);

    expect(direction()).toBe('row');
    expect(required(screen.getByText('Nouveau').parent, 'the action’s box')).toBe(titleBox());
  });

  it.each([
    // ×1.3 on a 360 dp phone: the large tier, where the usable width falls under 320 dp.
    ['large', () => atTextSize(1.3)],
    ['largest', atLargestText],
  ])('puts the action under the title at the %s text tier, so the two never overlap', async (_tier, setTextSize) => {
    setTextSize();
    await renderApp(<HeroTitleRow title="Jeux" action={<Body>Nouveau</Body>} />);

    expect(direction()).toBe('column');
    expect(screen.getByText('Nouveau').parent).toBe(titleBox());
  });
});
