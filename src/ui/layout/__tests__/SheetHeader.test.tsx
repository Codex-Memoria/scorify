import { afterEach, describe, expect, it, jest } from '@jest/globals';
import React from 'react';
import type { HostInstance } from 'react-native';
import { screen, userEvent } from '@testing-library/react-native';
import { atLargestText } from '@/test/atLargestText';
import { holdFinger } from '@/test/holdFinger';
import { styleOf } from '@/test/hostElements';
import { renderApp } from '@/test/render';
import { required } from '@/test/required';
import { classic } from '@/theme/themes';
import { SHEET_GRABBER_TEST_ID } from '@/ui/layout/SheetGrabber';
import { SheetHeader } from '@/ui/layout/SheetHeader';
import { SheetTitleProvider } from '@/ui/layout/SheetTitleProvider';
import { Body } from '@/ui/typography/Body';

afterEach(() => {
  jest.restoreAllMocks();
});

/** The texts of the header in the order a screen reader walks them. */
const readingOrder = (): string[] => screen.getAllByText(/^(Annuler|Tour 07|12 min)$/).map((text) => String(text.props.children));

/** The row or column that lays the title out beside or under the action. */
const titleRow = () => required(screen.getByRole('header', { name: 'Tour 07' }).parent?.parent, 'the title row');

const header = (onAction: () => void = () => undefined) => (
  <SheetHeader title="Tour 07" action="Annuler" onAction={onAction} trailing={<Body>12 min</Body>} />
);

describe('SheetHeader', () => {
  it('reads the title first, the action at its end, as drawn at the regular text size', async () => {
    await renderApp(header());

    expect(readingOrder()).toEqual(['Tour 07', '12 min', 'Annuler']);
    expect(styleOf(titleRow()).flexDirection).toBe('row');
  });

  it('keeps the title apart from the timer and the action, so a long title never touches them', async () => {
    await renderApp(header());

    expect(screen.getByRole('header', { name: 'Tour 07' }).parent?.parent).toHaveStyle({ gap: 12 });
  });

  it('keeps the title on one line beside the action, shrinking it rather than parting « Manche » from « 1 »', async () => {
    await renderApp(header());

    expect(screen.getByRole('header', { name: 'Tour 07' }).props).toMatchObject({ numberOfLines: 1, adjustsFontSizeToFit: true });
  });

  it('lets the title wrap at its full size once stacked, where it has the whole width', async () => {
    atLargestText();
    await renderApp(header());

    expect(screen.getByRole('header', { name: 'Tour 07' }).props.numberOfLines).toBeUndefined();
  });

  it('puts the action above the title at the largest text size, where focus then reads it first', async () => {
    atLargestText();
    await renderApp(header());

    expect(readingOrder()).toEqual(['12 min', 'Annuler', 'Tour 07']);
    expect(styleOf(titleRow()).flexDirection).toBe('column');
  });

  it('keeps its action working when stacked', async () => {
    atLargestText();
    const onAction = jest.fn();
    await renderApp(header(onAction));

    await userEvent.press(screen.getByRole('button', { name: 'Annuler' }));

    expect(onAction).toHaveBeenCalledTimes(1);
  });

  it('shows a title that is not a string as it is given, without naming a heading itself', async () => {
    await renderApp(<SheetHeader title={<Body>Manche 1</Body>} action="Annuler" onAction={() => undefined} />);

    expect(screen.getByText('Manche 1')).toBeOnTheScreen();
    expect(screen.queryByRole('header')).toBeNull();
  });

  it('dims its action under the finger', async () => {
    await renderApp(header());

    await holdFinger(screen.getByRole('button', { name: 'Annuler' }));

    expect(screen.getByRole('button', { name: 'Annuler' })).toHaveStyle({ opacity: classic.opacity.pressed });
  });

  it('writes in the ink of the dark band when it sits on it', async () => {
    await renderApp(<SheetHeader title="Tour 07" action="Annuler" onAction={() => undefined} tone="hero" />);

    expect(screen.getByRole('header', { name: 'Tour 07' })).toHaveStyle({ color: classic.colors.onHero });
    expect(screen.getByText('Annuler')).toHaveStyle({ color: classic.colors.onHero });
    expect(screen.getByTestId(SHEET_GRABBER_TEST_ID)).toHaveStyle({ backgroundColor: classic.colors.heroMuted });
  });

  it('has a handle on a sheet, and none on a page, which no swipe closes', async () => {
    await renderApp(header());
    expect(screen.getByTestId(SHEET_GRABBER_TEST_ID)).toBeOnTheScreen();

    await screen.rerender(<SheetHeader title="Tour 07" action="Annuler" onAction={() => undefined} isPage />);

    expect(screen.queryByTestId(SHEET_GRABBER_TEST_ID)).toBeNull();
  });

  it('gives its title to the window around it, which moves the screen reader there', async () => {
    const titleRef = React.createRef<HostInstance>();
    await renderApp(<SheetTitleProvider titleRef={titleRef}>{header()}</SheetTitleProvider>);

    expect(titleRef.current).not.toBeNull();
  });
});
