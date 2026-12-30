import { afterEach, describe, expect, it, jest } from '@jest/globals';
import { screen } from '@testing-library/react-native';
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
});
