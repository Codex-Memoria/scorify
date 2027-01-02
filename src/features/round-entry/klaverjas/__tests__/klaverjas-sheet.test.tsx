import { beforeEach, describe, expect, it } from '@jest/globals';
import { screen, userEvent } from '@testing-library/react-native';
import KlaverjasSheet from '@/features/round-entry/klaverjas/screens/KlaverjasSheetScreen';
import { QUICK_RULES } from '@/domain/game/scoring';
import type { KlaverjasVariants } from '@/domain/game/types';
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

async function openSheet(klaverjas: KlaverjasVariants = {}) {
  const game = await testApp().services.games.start({
    templateId: null,
    name: 'Klaverjas',
    rules: { ...QUICK_RULES, teamPlay: true, calculator: 'klaverjas', klaverjas },
    participants: [
      { color: 0, teamName: 'Nous', members: [{ guestName: 'Ana' }, { guestName: 'Cléo' }] },
      { color: 1, teamName: 'Eux', members: [{ guestName: 'Ben' }, { guestName: 'Dan' }] },
    ],
  });
  setParams({ id: game.id });
  await renderApp(<KlaverjasSheet />);

  return seatIdsOf(game, 2);
}

const press = (role: 'button' | 'radio' | 'togglebutton', name: string) => userEvent.press(screen.getByRole(role, { name }));
const saved = async () => (await roundAddedBy(() => press('button', 'Valider la donne'))).scores;

describe('Klaverjas deal sheet', () => {
  it('waits for the team that chose trumps', async () => {
    await openSheet();

    expect(screen.getByRole('button', { name: 'Valider la donne' })).toBeDisabled();
    expect(screen.getByText('Choisis l’équipe qui a fait l’atout pour voir les points.')).toBeOnTheScreen();
  });

  it('gives each team its card points and roem', async () => {
    const [us, them] = await openSheet();
    await press('radio', 'Eux');
    await userEvent.clear(screen.getByLabelText('Points de cartes · Nous'));
    await userEvent.type(screen.getByLabelText('Points de cartes · Nous'), '61');
    await press('button', 'Un point de plus · Eux');
    await press('button', 'Ajouter 50 à Eux');
    await press('button', 'Ajouter 20 à Nous');
    await press('button', 'Retirer 50 à Nous');

    expect(await saved()).toEqual({ [us]: 60, [them]: 152 });
  });

  it('adds 200 in one press where four jacks are worth them', async () => {
    const [us] = await openSheet({ fourJacks: 200 });
    await press('radio', 'Nous');
    await press('button', 'Ajouter 200 à Nous');

    expect((await saved())[us]).toBe(281);
  });

  it('gives a kraakt deal whole to the defence that took every trick', async () => {
    const [us, them] = await openSheet();
    await press('radio', 'Eux');
    await press('togglebutton', 'Capot Eux');
    await press('togglebutton', 'Capot Eux');
    await press('togglebutton', 'Capot Nous');
    await press('radio', 'Contré ×2');

    expect(screen.getByText('Tous les points : Nous, 324.')).toBeOnTheScreen();
    expect(await saved()).toEqual({ [us]: 324, [them]: 0 });
  });

  it('says that the game is gone', async () => {
    setParams({ id: 'gone' });
    await renderApp(<KlaverjasSheet />);

    expect(screen.getByText('Cette partie n’existe plus.')).toBeOnTheScreen();
  });
});
