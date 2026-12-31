import { beforeEach, describe, expect, it } from '@jest/globals';
import { fireEvent, screen, userEvent, within } from '@testing-library/react-native';
import TarotSheet from '@/features/round-entry/tarot/screens/TarotSheetScreen';
import { QUICK_RULES } from '@/domain/game/scoring';
import { SCORE_KEYS } from '@/domain/preferences';
import type { Rules } from '@/domain/game/types';
import fr from '@/i18n/fr';
import { endConfirmation } from '@/test/endConfirmation';
import { pressKey } from '@/test/numberKeys';
import { renderApp } from '@/test/render';
import { resetRouter, router, setParams } from '@/test/router';
import { roundAddedBy } from '@/test/roundAddedBy';
import { resetApp, testApp } from '@/test/testApp';
import { pressOnFakeClock } from '@/test/pressClock';

async function openTarot(players: string[], targetScore?: number, rules: Partial<Rules> = {}) {
  const game = await testApp().services.games.start({
    templateId: null,
    name: 'Tarot',
    rules: {
      ...QUICK_RULES,
      allowNegative: true,
      calculator: 'tarot',
      roundTotal: 0,
      rotatingDealer: true,
      ...(targetScore === undefined ? {} : { targetScore }),
      ...rules,
    },
    participants: players.map((guestName, color) => ({ guestName, color })),
  });
  setParams({ id: game.id });
  await renderApp(<TarotSheet />);
  return game;
}

pressOnFakeClock();

beforeEach(() => {
  resetApp();
  resetRouter();
});

const saved = async (game: Awaited<ReturnType<typeof openTarot>>) => {
  const round = await roundAddedBy(() => userEvent.press(screen.getByRole('button', { name: 'Valider la donne' })));
  return game.participants.map((p) => round.scores[p.id]);
};
const bout = (name: string) => userEvent.press(screen.getByRole('switch', { name: `${name} dans les plis de l’attaque` }));

describe('Tarot deal sheet', () => {
  it('announces each line as a radio group named after the player, with its taker and called pills', async () => {
    await openTarot(['Alice', 'Bruno', 'Chloé', 'David', 'Emma']);

    const line = screen.getByLabelText('Alice');

    expect(line).toHaveProp('accessibilityRole', 'radiogroup');
    expect(within(line).getByRole('radio', { name: 'Alice prend' })).toBeOnTheScreen();
    expect(within(line).getByRole('radio', { name: 'Alice est appelé' })).toBeOnTheScreen();
    expect(within(line).getAllByRole('radio')).toHaveLength(2);
  });

  it('announces who takes and who is called as radios, the chosen ones checked', async () => {
    await openTarot(['Alice', 'Bruno', 'Chloé', 'David', 'Emma']);
    expect(screen.getByRole('radio', { name: 'Alice prend' })).not.toBeChecked();
    expect(screen.getByRole('radio', { name: 'Alice est appelé' })).toBeDisabled();

    await userEvent.press(screen.getByRole('radio', { name: 'Alice prend' }));
    await userEvent.press(screen.getByRole('radio', { name: 'Chloé est appelé' }));

    expect(screen.getByRole('radio', { name: 'Alice prend' })).toBeChecked();
    expect(screen.getByRole('radio', { name: 'Bruno prend' })).not.toBeChecked();
    expect(screen.getByRole('radio', { name: 'Chloé est appelé' })).toBeChecked();
    expect(screen.getByRole('radio', { name: 'Alice est appelé' })).toBeDisabled();
  });

  it('goes back to the game, or to the same round in free entry', async () => {
    const game = await openTarot(['Ana', 'Ben', 'Cléo']);

    await userEvent.press(screen.getByRole('button', { name: 'Saisir les scores à la main' }));
    await userEvent.press(screen.getByRole('button', { name: 'Annuler' }));

    expect(router.replace).toHaveBeenCalledWith({ pathname: '/game/[id]/round', params: { id: game.id } });
    expect(router.back).toHaveBeenCalled();
  });

  it('scores a garde made exactly with one oudler, four players', async () => {
    const game = await openTarot(['Ana', 'Ben', 'Cléo', 'Dan']);
    expect(screen.getByText('Touche « Prend » sur la ligne du preneur.')).toBeOnTheScreen();
    await userEvent.press(screen.getByRole('radio', { name: 'Ben prend' }));
    await bout('Petit');
    expect(screen.getByRole('switch', { name: 'Petit dans les plis de l’attaque' })).toBeChecked();
    expect(screen.getAllByText('Fait tout juste').length).toBeGreaterThan(0);
    expect(screen.getByText('Ben joue seul contre 3.')).toBeOnTheScreen();
    expect(await saved(game)).toEqual([-50, 150, -50, -50]);
  });

  it('asks before a deal that ends the game, naming the winner, and ends it once confirmed', async () => {
    const game = await openTarot(['Ana', 'Ben', 'Cléo', 'Dan'], 100);
    await userEvent.press(screen.getByRole('radio', { name: 'Ben prend' }));
    await bout('Petit');

    await userEvent.press(screen.getByRole('button', { name: 'Valider la donne' }));

    expect((await endConfirmation()).getByText('Ben gagne avec 150.')).toBeOnTheScreen();
    expect(testApp().store.getState().games[0]?.rounds).toHaveLength(0);
    await roundAddedBy(async () => userEvent.press((await endConfirmation()).getByRole('button', { name: 'Valider et terminer' })));
    expect(
      testApp()
        .store.getState()
        .games.find((g) => g.id === game.id)?.status
    ).toBe('finished');
  });

  it('scores a garde with a called partner at five, failed by 3', async () => {
    const game = await openTarot(['Alice', 'Bruno', 'Chloé', 'David', 'Emma']);
    await userEvent.press(screen.getByRole('radio', { name: 'Alice prend' }));
    expect(screen.getByText('Touche « Appelé » sur la ligne de celui qui avait le roi.')).toBeOnTheScreen();
    await userEvent.press(screen.getByRole('radio', { name: 'Chloé est appelé' }));
    await bout('Petit');
    await bout('Excuse');
    await fireEvent.changeText(screen.getByLabelText('Points de l’attaque'), '38');
    expect(screen.getByText('Alice et Chloé contre 3.')).toBeOnTheScreen();
    expect(screen.getByText('56 par défenseur')).toBeOnTheScreen();
    expect(await saved(game)).toEqual([-112, 56, -56, 56, 56]);
  });

  it('lets the taker play alone after calling themselves', async () => {
    const game = await openTarot(['Ana', 'Ben', 'Cléo', 'Dan', 'Eva']);
    await userEvent.press(screen.getByRole('radio', { name: 'Ana prend' }));
    await userEvent.press(screen.getByRole('switch', { name: 'Le preneur s’est appelé : il joue seul' }));
    await bout('Petit');
    expect(await saved(game)).toEqual([200, -50, -50, -50, -50]);
  });

  it('gives the handful thresholds for the number of players', async () => {
    await openTarot(['Ana', 'Ben', 'Cléo', 'Dan', 'Eva']);
    for (const handful of ['8 atouts', '10 atouts', '13 atouts']) expect(screen.getByText(handful)).toBeOnTheScreen();
  });

  it('names the handfuls without a trump count at a table that has no rule for them', async () => {
    await openTarot(['Ana', 'Ben', 'Cléo', 'Dan', 'Eva', 'Fay']);

    expect(screen.getByRole('radio', { name: 'Simple' })).toBeOnTheScreen();
    expect(screen.queryByText(/atouts/)).toBeNull();
  });

  it('shows who deals, cuts and deals next only when the game turns a dealer', async () => {
    await openTarot(['Ana', 'Ben', 'Cléo', 'Dan'], undefined, { rotatingDealer: false });

    expect(screen.queryByText(/Distribue/)).toBeNull();
    expect(screen.queryByText(/Donne suivante/)).toBeNull();
  });

  it.each([
    ['Petite', [-25, 75, -25, -25]],
    ['Garde sans', [-100, 300, -100, -100]],
    ['Garde contre', [-150, 450, -150, -150]],
  ])('multiplies a deal made exactly by the contract picked: %s', async (contract, scores) => {
    const game = await openTarot(['Ana', 'Ben', 'Cléo', 'Dan']);
    await userEvent.press(screen.getByRole('radio', { name: 'Ben prend' }));
    await bout('Petit');

    await userEvent.press(screen.getByRole('radio', { name: new RegExp(`^${contract}`) }));

    expect(await saved(game)).toEqual(scores);
  });

  it.each([
    ['Petit au bout', 'Attaque', [-70, 210, -70, -70]],
    ['Petit au bout', 'Défense', [-30, 90, -30, -30]],
    ['Poignée montrée', 'Double', [-80, 240, -80, -80]],
  ])('adds the bonus picked in %s: %s', async (group, choice, scores) => {
    const game = await openTarot(['Ana', 'Ben', 'Cléo', 'Dan']);
    await userEvent.press(screen.getByRole('radio', { name: 'Ben prend' }));
    await bout('Petit');

    await userEvent.press(within(screen.getByLabelText(group)).getByRole('radio', { name: new RegExp(`^${choice}`) }));

    expect(await saved(game)).toEqual(scores);
  });

  it('takes the slam announced by the attack back off when the switch is pressed again', async () => {
    await openTarot(['Ana', 'Ben', 'Cléo', 'Dan']);
    const announced = screen.getByRole('switch', { name: 'Chelem annoncé par l’attaque' });

    await userEvent.press(announced);
    expect(screen.getByText('Annoncé mais pas tous les plis : −200')).toBeOnTheScreen();
    await userEvent.press(announced);

    expect(screen.queryByText('Annoncé mais pas tous les plis : −200')).toBeNull();
  });

  it('withdraws the confirmation of a slam when the switch is pressed again', async () => {
    await openTarot(['Ana', 'Ben', 'Cléo', 'Dan']);
    await fireEvent.changeText(screen.getByLabelText('Points de l’attaque'), '87');
    const allTricks = screen.getByRole('switch', { name: 'L’attaque a fait tous les plis' });

    await userEvent.press(allTricks);
    expect(screen.getByText('Chelem de l’attaque sans annonce : +200')).toBeOnTheScreen();

    await userEvent.press(allTricks);

    expect(screen.queryByText('Chelem de l’attaque sans annonce : +200')).toBeNull();
  });

  it('turns an oudler back over when it is pressed again', async () => {
    await openTarot(['Ana', 'Ben', 'Cléo', 'Dan']);
    await userEvent.press(screen.getByRole('radio', { name: 'Ben prend' }));
    await bout('Petit');
    expect(screen.getByRole('switch', { name: 'Petit dans les plis de l’attaque' })).toBeChecked();
    expect(screen.queryByText('Chuté de 5')).toBeNull();

    await bout('Petit');

    expect(screen.getByRole('switch', { name: 'Petit dans les plis de l’attaque' })).not.toBeChecked();
    expect(screen.getAllByText('Chuté de 5')).toHaveLength(2);
  });

  it('rewrites the points typed as the sheet reads them once the field is left', async () => {
    testApp().services.preferences.set(SCORE_KEYS.key, 'app');
    await openTarot(['Ana', 'Ben', 'Cléo', 'Dan']);
    const pointsRead = () => screen.getByRole('button', { name: 'Points de l’attaque' }).props.accessibilityValue?.text;

    await userEvent.press(screen.getByRole('button', { name: 'Points de l’attaque' }));
    for (const name of ['9', '9', '9', ',', '5']) await pressKey(name);
    expect(pointsRead()).toBe('999,5');
    await pressKey(fr.numberPad.close);

    expect(pointsRead()).toBe('91');
  });

  it('keeps the confirmed slam with its side when the points change', async () => {
    await openTarot(['Ana', 'Ben', 'Cléo', 'Dan']);
    await fireEvent.changeText(screen.getByLabelText('Points de l’attaque'), '87');
    await userEvent.press(screen.getByRole('switch', { name: 'L’attaque a fait tous les plis' }));
    await fireEvent.changeText(screen.getByLabelText('Points de l’attaque'), '3');
    expect(screen.queryByText('Chelem de la défense : −200')).toBeNull();
  });
});
