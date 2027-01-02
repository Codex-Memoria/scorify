import React from 'react';
import { beforeEach, describe, expect, it } from '@jest/globals';
import { screen, userEvent } from '@testing-library/react-native';
import HeartsSheet from '@/features/round-entry/hearts/screens/HeartsSheetScreen';
import { QUICK_RULES } from '@/domain/game/scoring';
import type { HeartsVariants } from '@/domain/game/types';
import { endConfirmation } from '@/test/endConfirmation';
import { renderApp } from '@/test/render';
import { resetRouter, setParams } from '@/test/router';
import { roundAddedBy } from '@/test/roundAddedBy';
import { resetApp, testApp } from '@/test/testApp';
import { seatIdsOf } from '@/test/seats';
import { pressOnFakeClock } from '@/test/pressClock';

async function openSheet(hearts?: HeartsVariants, targetScore?: number) {
  const game = await testApp().services.games.start({
    templateId: null,
    name: 'Dame de pique',
    rules: {
      ...QUICK_RULES,
      winCondition: 'lowest',
      allowNegative: true,
      calculator: 'hearts',
      ...(hearts === undefined ? {} : { hearts }),
      ...(targetScore === undefined ? {} : { targetScore }),
    },
    participants: ['Ana', 'Ben', 'Cléo', 'Dan'].map((guestName, color) => ({ guestName, color })),
  });
  setParams({ id: game.id });
  await renderApp(<HeartsSheet />);
  return seatIdsOf(game, 4);
}

const addHearts = async (who: string, count: number) => {
  for (let i = 0; i < count; i++) await userEvent.press(screen.getByRole('button', { name: `Un cœur de plus · ${who}` }));
};

const saved = async () => {
  const round = await roundAddedBy(() => userEvent.press(screen.getByRole('button', { name: 'Valider la donne' })));
  return round.scores;
};

pressOnFakeClock();

beforeEach(() => {
  resetApp();
  resetRouter();
});

const takeQueen = (who: string) => userEvent.press(screen.getByRole('radio', { name: `${who}, Dame de pique ?` }));

describe('Hearts sheet', () => {
  it('counts the hearts and the queen, once all 13 hearts are given out', async () => {
    const [ana, ben, cleo, dan] = await openSheet();
    await addHearts('Ana', 5);
    await takeQueen('Cléo');
    expect(screen.getByText('Encore 8 cœurs à attribuer.')).toBeOnTheScreen();
    expect(screen.getByText('Les 13 cœurs doivent être donnés.')).toBeOnTheScreen();
    await addHearts('Ben', 8);
    expect(screen.getByText('Tous donnés')).toBeOnTheScreen();
    expect(await saved()).toEqual({ [ana]: 5, [ben]: 8, [cleo]: 13, [dan]: 0 });
  });

  it('takes 10 off whoever took the jack of diamonds, where the table plays it', async () => {
    const [ana, ben, cleo, dan] = await openSheet({ jackOfDiamonds: true });
    await addHearts('Ana', 13);
    await takeQueen('Cléo');
    expect(screen.getByText('Qui a pris le valet de carreau\u00a0?')).toBeOnTheScreen();

    await userEvent.press(screen.getByRole('radio', { name: 'Dan, Valet de carreau\u00a0?' }));

    expect(await saved()).toEqual({ [ana]: 13, [ben]: 0, [cleo]: 13, [dan]: -10 });
  });

  it('asks before a deal that ends the game, naming the lowest total, and ends it once confirmed', async () => {
    await openSheet(undefined, 10);
    await addHearts('Ana', 5);
    await takeQueen('Cléo');
    await addHearts('Ben', 8);
    await userEvent.press(screen.getByRole('button', { name: 'Valider la donne' }));

    expect((await endConfirmation()).getByText('Dan gagne avec 0.')).toBeOnTheScreen();
    await roundAddedBy(async () => userEvent.press((await endConfirmation()).getByRole('button', { name: 'Valider et terminer' })));
    expect(testApp().store.getState().games[0]?.status).toBe('finished');
  });

  it('gives out no more than the 13 hearts', async () => {
    await openSheet();
    await addHearts('Ana', 13);
    expect(screen.getByLabelText('Un cœur de plus · Ben')).toBeDisabled();
    expect(screen.getByText('13 ♥')).toBeOnTheScreen();
  });

  it('takes a heart back from a player, the pool getting it again', async () => {
    await openSheet();
    await addHearts('Ana', 3);

    await userEvent.press(screen.getByRole('button', { name: 'Un cœur de moins · Ana' }));

    expect(screen.getByText('2 ♥')).toBeOnTheScreen();
    expect(screen.getByText('Encore 11 cœurs à attribuer.')).toBeOnTheScreen();
  });

  it('takes no more hearts back from a player once they have none', async () => {
    await openSheet();
    await addHearts('Ana', 1);

    await userEvent.press(screen.getByRole('button', { name: 'Un cœur de moins · Ana' }));

    expect(screen.getByRole('button', { name: 'Un cœur de moins · Ana' })).toBeDisabled();
  });

  it('checks the queen of the player who took it, and no other', async () => {
    await openSheet();
    await takeQueen('Cléo');
    expect(screen.getByRole('radio', { name: 'Cléo, A pris la dame (13)' })).toBeChecked();
    expect(screen.getByRole('radio', { name: 'Ana, Dame de pique ?' })).not.toBeChecked();
  });

  it('gives 26 to the others when a player shoots the moon', async () => {
    const [ana, ben, cleo, dan] = await openSheet();
    await addHearts('Ana', 13);
    await takeQueen('Ana');
    expect(screen.getByText('Ana a fait la lune !')).toBeOnTheScreen();
    expect(await saved()).toEqual({ [ana]: 0, [ben]: 26, [cleo]: 26, [dan]: 26 });
  });

  it('takes 26 off the shooter, not 26 on the others, when the game takes the moon the other way', async () => {
    const [ana, ben, cleo, dan] = await openSheet({ moon: 'shooter' });
    await addHearts('Ana', 13);
    await takeQueen('Ana');
    expect(await saved()).toEqual({ [ana]: -26, [ben]: 0, [cleo]: 0, [dan]: 0 });
  });
});
