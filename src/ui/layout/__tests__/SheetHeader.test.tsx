import { afterEach, describe, expect, it, jest } from '@jest/globals';
import { screen, userEvent } from '@testing-library/react-native';
import { atLargestText } from '@/test/atLargestText';
import { renderApp } from '@/test/render';
import { classic } from '@/theme/themes';
import { SHEET_GRABBER_TEST_ID } from '@/ui/layout/SheetGrabber';
import { SheetHeader } from '@/ui/layout/SheetHeader';
import { Body } from '@/ui/typography/Body';

afterEach(() => {
  jest.restoreAllMocks();
});

const header = (onAction: () => void = () => undefined) => (
  <SheetHeader title="Tour 07" action="Annuler" onAction={onAction} trailing={<Body>12 min</Body>} />
);

describe('SheetHeader', () => {
  it('lets the title wrap at its full size once stacked, where it has the whole width', async () => {
    atLargestText();
    await renderApp(header());

    expect(screen.getByRole('header', { name: 'Tour 07' }).props.numberOfLines).toBeUndefined();
  });

  it('keeps its action working when stacked', async () => {
    atLargestText();
    const onAction = jest.fn();
    await renderApp(header(onAction));

    await userEvent.press(screen.getByRole('button', { name: 'Annuler' }));

    expect(onAction).toHaveBeenCalledTimes(1);
  });

  it('writes in the ink of the dark band when it sits on it', async () => {
    await renderApp(<SheetHeader title="Tour 07" action="Annuler" onAction={() => undefined} tone="hero" />);

    expect(screen.getByRole('header', { name: 'Tour 07' })).toHaveStyle({ color: classic.colors.onHero });
    expect(screen.getByText('Annuler')).toHaveStyle({ color: classic.colors.onHero });
    expect(screen.getByTestId(SHEET_GRABBER_TEST_ID)).toHaveStyle({ backgroundColor: classic.colors.heroMuted });
  });
});
