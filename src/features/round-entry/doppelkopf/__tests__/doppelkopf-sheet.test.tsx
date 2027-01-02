import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import { screen, userEvent, within } from '@testing-library/react-native';
import DoppelkopfSheet from '@/features/round-entry/doppelkopf/screens/DoppelkopfSheetScreen';
import { QUICK_RULES } from '@/domain/game/scoring';
import type { DoppelkopfVariants } from '@/domain/game/types';
import { atTextSize } from '@/test/atTextSize';
import { pressOnFakeClock } from '@/test/pressClock';
import { renderApp } from '@/test/render';
import { roundAddedBy } from '@/test/roundAddedBy';
import { resetRouter, setParams } from '@/test/router';
import { seatIdsOf } from '@/test/seats';
import { resetApp, testApp } from '@/test/testApp';

pressOnFakeClock();

beforeEach(() => {
  resetApp();
  resetRouter();
});

afterEach(() => {
  jest.restoreAllMocks();
});

async function openSheet(names: readonly string[] = ['Ana', 'Ben', 'Cléo', 'Dan'], doppelkopf: DoppelkopfVariants = {}) {
  const game = await testApp().services.games.start({
    templateId: null,
    name: 'Doppelkopf',
    rules: { ...QUICK_RULES, allowNegative: true, roundTotal: 0, rotatingDealer: true, calculator: 'doppelkopf', doppelkopf },
    participants: names.map((guestName, color) => ({ color, guestName })),
  });
  setParams({ id: game.id });
  await renderApp(<DoppelkopfSheet />);

  return seatIdsOf(game, 4);
}

const press = (role: 'button' | 'switch' | 'togglebutton', name: string) => userEvent.press(screen.getByRole(role, { name }));
const announce = (side: string, name: string) => userEvent.press(within(screen.getByLabelText(`Annonces · ${side}`)).getByRole('radio', { name }));
const saved = async () => (await roundAddedBy(() => press('button', 'Valider la donne'))).scores;

describe('Doppelkopf deal sheet', () => {
  it('scores both sides from the card points, the announcements and the extras', async () => {
    const [ana, ben, cleo, dan] = await openSheet();
    expect(screen.getByRole('button', { name: 'Valider la donne' })).toBeDisabled();

    for (const name of ['Dan', 'Ana', 'Cléo']) await press('switch', name);
    await userEvent.clear(screen.getByLabelText('Points de cartes · Contre'));
    await userEvent.type(screen.getByLabelText('Points de cartes · Contre'), '100');
    await press('button', 'Un point de plus · Re');
    await announce('Re', 'Re');
    await press('button', 'Un bonus de plus · Re');
    await press('button', 'Un bonus de plus · Contre');
    await press('button', 'Un bonus de moins · Contre');

    expect(await saved()).toEqual({ [ana]: 4, [ben]: -4, [cleo]: 4, [dan]: -4 });
  });

  it('counts a Bock deal twice where the table plays them', async () => {
    const [ana, ben] = await openSheet(undefined, { bock: true });
    await press('switch', 'Ana');
    await press('switch', 'Ben');
    await press('switch', 'Bock');

    expect(await saved()).toMatchObject({ [ana]: -4, [ben]: -4 });
  });

  it('scores a soloist for three, without extras', async () => {
    const [ana, ben, cleo, dan] = await openSheet();
    await press('switch', 'Ana');
    await press('switch', 'Ben');
    await press('switch', 'Ana');
    await press('togglebutton', 'Capot · Contre');

    expect(screen.queryByRole('button', { name: 'Un bonus de plus · Re' })).toBeNull();
    expect(screen.getByText(/^Victoire : Contre\./)).toBeOnTheScreen();
    expect(await saved()).toEqual({ [ana]: 5, [ben]: -15, [cleo]: 5, [dan]: 5 });
  });

  it('says that nobody wins when both sides fail what they announced', async () => {
    await openSheet();
    await press('switch', 'Ana');
    await press('switch', 'Ben');
    await press('togglebutton', 'Capot · Re');
    await press('togglebutton', 'Capot · Re');
    await announce('Re', '< 90');
    await announce('Contre', '< 90');

    expect(screen.getByText(/^Personne ne gagne/)).toBeOnTheScreen();
  });

  it('gives the dealer of a table of five nothing', async () => {
    const [ana, ben] = await openSheet(['Ana', 'Ben', 'Cléo', 'Dan', 'Eve']);
    expect(screen.queryByRole('switch', { name: 'Ana' })).toBeNull();
    await press('switch', 'Ben');
    await press('switch', 'Eve');

    expect(await saved()).toMatchObject({ [ana]: 0, [ben]: -2 });
  });

  it('offers every player and announcement at the largest text size', async () => {
    atTextSize(2);
    await openSheet();

    expect(screen.getAllByRole('switch')).toHaveLength(4);
    expect(screen.getAllByRole('radio')).toHaveLength(12);
  });

  it('says that the game is gone', async () => {
    setParams({ id: 'gone' });
    await renderApp(<DoppelkopfSheet />);

    expect(screen.getByText('Cette partie n’existe plus.')).toBeOnTheScreen();
  });
});
