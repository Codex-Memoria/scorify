import { beforeEach, describe, expect, it } from '@jest/globals';
import { screen, userEvent } from '@testing-library/react-native';
import SkatSheet from '@/features/round-entry/skat/screens/SkatSheetScreen';
import { QUICK_RULES } from '@/domain/game/scoring';
import type { SkatVariants } from '@/domain/game/types';
import { pressOnFakeClock } from '@/test/pressClock';
import { renderApp } from '@/test/render';
import { required } from '@/test/required';
import { roundAddedBy } from '@/test/roundAddedBy';
import { resetRouter, setParams } from '@/test/router';
import { seatIdsOf } from '@/test/seats';
import { resetApp, testApp } from '@/test/testApp';

pressOnFakeClock();

beforeEach(() => {
  resetApp();
  resetRouter();
});

async function openSheet(names: readonly string[] = ['Ana', 'Ben', 'Cléo'], skat: SkatVariants = {}) {
  const game = await testApp().services.games.start({
    templateId: null,
    name: 'Skat',
    rules: { ...QUICK_RULES, allowNegative: true, rotatingDealer: true, calculator: 'skat', skat },
    participants: names.map((guestName, color) => ({ color, guestName })),
  });
  setParams({ id: game.id });
  await renderApp(<SkatSheet />);

  return seatIdsOf(game, 3);
}

const press = (role: 'button' | 'radio' | 'switch', name: string | RegExp) => userEvent.press(screen.getByRole(role, { name }));
const saved = async () => (await roundAddedBy(() => press('button', 'Valider la donne'))).scores;

describe('Skat deal sheet', () => {
  it('scores the declarer alone, with what was announced in a hand game', async () => {
    const [ana, ben, cleo] = await openSheet();
    expect(screen.getByRole('button', { name: 'Valider la donne' })).toBeDisabled();

    await press('radio', 'Ben');
    await press('radio', /^Pique/);
    await press('button', 'Un honneur de plus');
    await press('switch', 'De la main');
    await userEvent.press(required(screen.getAllByRole('radio', { name: 'Schneider' })[1], 'the announced Schneider'));
    await press('radio', 'Gagné');

    expect(await saved()).toEqual({ [ana]: 0, [ben]: 66, [cleo]: 0 });
  });

  it('loses a game worth less than its bid, whatever the cards said', async () => {
    const [ana, ben, cleo] = await openSheet();
    await press('radio', 'Ana');
    await press('radio', /^Carreau/);
    await press('button', 'Enchère plus basse');
    await press('button', 'Enchère plus haute');
    await press('radio', 'Gagné');

    expect(screen.getByText(/Le jeu vaut moins que l’enchère de 20/)).toBeOnTheScreen();
    expect(await saved()).toEqual({ [ana]: -54, [ben]: 0, [cleo]: 0 });
  });

  it('doubles a game and adds the tournament points where the table plays them', async () => {
    const [ana, ben, cleo] = await openSheet(undefined, { kontra: true, tournament: true });
    await press('radio', 'Ana');
    await press('radio', /^Trèfle/);
    await press('radio', 'Contré ×2');
    await press('radio', 'Perdu');

    expect(screen.getByText('Ana\u00a0: −146 (12 × 2 × 2 × 2 + 50) Les autres\u00a0: +40 chacun.')).toBeOnTheScreen();
    expect(await saved()).toEqual({ [ana]: -146, [ben]: 40, [cleo]: 40 });
  });

  it('plays a null open or not, never under its bid', async () => {
    const [ana] = await openSheet();
    await press('radio', 'Ana');
    await press('radio', /^Null/);
    await press('radio', 'Perdu');
    for (let bid = 0; bid < 4; bid++) await press('button', 'Enchère plus haute');

    expect(screen.getByText(/il ne peut pas être annoncé/)).toBeOnTheScreen();
    expect(screen.getByRole('button', { name: 'Valider la donne' })).toBeDisabled();

    await press('switch', 'Ouvert');

    expect((await saved())[ana]).toBe(-92);
  });

  it('keeps the dealer of a table of four out of the deal', async () => {
    await openSheet(['Ana', 'Ben', 'Cléo', 'Dan']);

    expect(screen.getByText('Ana distribue et ne joue pas cette donne.')).toBeOnTheScreen();
    expect(screen.queryByRole('radio', { name: 'Ana' })).toBeNull();
  });

  it('holds the matadors to the four jacks of a grand', async () => {
    await openSheet();
    for (let step = 0; step < 5; step++) await press('button', 'Un honneur de plus');
    await press('radio', 'Cléo');
    await press('radio', /^Grand/);
    await press('radio', 'Gagné');

    expect(screen.getByText(/\(24 × 5\)/)).toBeOnTheScreen();

    await press('button', 'Un honneur de moins');

    expect(screen.getByText(/\(24 × 4\)/)).toBeOnTheScreen();
  });

  it('leaves a table of two to scores typed by hand', async () => {
    const game = await testApp().services.games.start({
      templateId: null,
      name: 'Skat',
      rules: { ...QUICK_RULES, calculator: 'skat' },
      participants: ['Ana', 'Ben'].map((guestName, color) => ({ color, guestName })),
    });
    setParams({ id: game.id });
    await renderApp(<SkatSheet />);

    expect(screen.getByText('Cette partie ne se saisit pas sur cette feuille.')).toBeOnTheScreen();
  });
});
