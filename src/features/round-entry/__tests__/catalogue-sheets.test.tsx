import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import { fireEvent, screen, userEvent, within } from '@testing-library/react-native';
import { Platform } from 'react-native';
import FinalScoreSheet from '@/features/round-entry/screens/FinalScoreSheetScreen';
import { sevenWonders } from '@/catalog/games/7-wonders.game';
import { cascadia } from '@/catalog/games/cascadia.game';
import { chateauCombo } from '@/catalog/games/chateau-combo.game';
import { dominion } from '@/catalog/games/dominion.game';
import { kingdomino } from '@/catalog/games/kingdomino.game';
import { splendor } from '@/catalog/games/splendor.game';
import { SCORE_KEYS } from '@/domain/preferences';
import type { Game, Rules } from '@/domain/game/types';
import fr from '@/i18n/fr';
import { atLargestText } from '@/test/atLargestText';
import { pressOnFakeClock } from '@/test/pressClock';
import { renderApp } from '@/test/render';
import { resetRouter, setParams } from '@/test/router';
import { numberKey } from '@/test/numberKeys';
import { resetApp, testApp } from '@/test/testApp';

const started = (rules: Readonly<Rules>): Promise<Game> =>
  testApp().services.games.start({
    templateId: null,
    name: 'Royaume',
    rules,
    participants: [
      { guestName: 'Alice', color: 0 },
      { guestName: 'Bruno', color: 1 },
    ],
  });

async function open(game: Game) {
  setParams({ id: game.id });
  return renderApp(<FinalScoreSheet />);
}

const box = (line: string, who: string) => screen.getByLabelText(fr.finalScore.boxA11y(line, who));
const type = (line: string, who: string, value: string) => fireEvent.changeText(box(line, who), value);
const tick = (line: string, who: string, points: number) =>
  screen.getByRole('checkbox', { name: fr.common.labelled(fr.finalScore.boxA11y(line, who), fr.common.points(points)) });
const total = (text: string) => screen.getByLabelText(fr.common.labelled(fr.finalScore.total, text));

pressOnFakeClock();

beforeEach(() => {
  resetApp();
  resetRouter();
});

afterEach(() => {
  jest.restoreAllMocks();
});

describe('the Kingdomino sheet', () => {
  const { centredCastle, fullKingdom, mines, wheatFields } = fr.sheetLines;

  it('adds a bonus once ticked, and takes it back when touched again', async () => {
    await open(await started(kingdomino.rules));
    await type(wheatFields, 'Alice', '12');

    await userEvent.press(tick(centredCastle, 'Alice', 10));
    await userEvent.press(tick(fullKingdom, 'Alice', 5));
    expect(tick(centredCastle, 'Alice', 10)).toBeChecked();
    expect(total('27')).toBeOnTheScreen();

    await userEvent.press(tick(centredCastle, 'Alice', 10));
    expect(tick(centredCastle, 'Alice', 10)).not.toBeChecked();
    expect(total('17')).toBeOnTheScreen();
  });

  it('writes what a bonus is worth beside its tick at the largest text size', async () => {
    atLargestText();
    await open(await started(kingdomino.rules));

    expect(within(tick(centredCastle, 'Alice', 10)).getByText(fr.common.points(10))).toBeOnTheScreen();
  });

  it('closes the keyboard on the last box typed in, before the ticks', async () => {
    jest.replaceProperty(Platform, 'OS', 'android');
    await open(await started(kingdomino.rules));

    expect(box(mines, 'Alice')).toHaveProp('returnKeyType', 'done');
  });
});

describe('the Cascadia sheet', () => {
  const { mountains, bears } = fr.sheetLines;
  const { boxSize, boxBonus, habitats, subtotalOf } = fr.finalScore;

  it('takes a habitat’s size and bonus apart, and adds up the habitats', async () => {
    await open(await started(cascadia.rules));
    await type(bears, 'Alice', '11');
    await type(`${mountains}, ${boxSize}`, 'Alice', '7');
    await type(`${mountains}, ${boxBonus}`, 'Alice', '2');

    expect(screen.getByLabelText(fr.common.labelled(subtotalOf(habitats), '9'))).toBeOnTheScreen();
    expect(total('20')).toBeOnTheScreen();
  });
});

describe('the Dominion sheet', () => {
  const PER_PROVINCE = '6 points par carte';

  it('says under a line what one of its cards is worth, and that curses come off', async () => {
    const { rules } = dominion;
    const participants = [
      { guestName: 'Alice', color: 0 },
      { guestName: 'Bruno', color: 1 },
    ];
    await open(await testApp().services.games.startFromCatalog(dominion, 'fr', { name: 'Dominion', rules, participants }));

    expect(screen.getByText(PER_PROVINCE)).toBeOnTheScreen();
    expect(screen.getByText(`1 point par carte, ${fr.finalScore.subtracted}`)).toBeOnTheScreen();
  });
});

describe('the Splendor sheet', () => {
  it('takes the points of each colour and how many nobles, worth 3 each', async () => {
    await open(await started(splendor.rules));
    const { whiteCards, blueCards, greenCards, redCards, blackCards, nobles } = fr.sheetLines;
    const counted = fr.finalScore.counted(fr.common.points(3));
    await type(whiteCards, 'Alice', '3');
    await type(blueCards, 'Alice', '4');
    await type(greenCards, 'Alice', '0');
    await type(redCards, 'Alice', '5');
    await type(blackCards, 'Alice', '1');
    await type(`${nobles}, ${counted}`, 'Alice', '1');

    expect(screen.getByText(counted)).toBeOnTheScreen();
    expect(total('16')).toBeOnTheScreen();
  });
});

describe('the 7 Wonders sheet', () => {
  it('puts the app’s pad away with the next player, whose scores it would go on typing', async () => {
    testApp().services.preferences.set(SCORE_KEYS.key, 'app');
    await open(await started(sevenWonders.rules));
    await fireEvent(box(fr.sheetLines.treasury, 'Alice'), 'focus');
    expect(numberKey(fr.numberPad.close)).toBeOnTheScreen();

    await userEvent.press(screen.getByLabelText(/^Bruno/));

    expect(numberKey(fr.numberPad.close)).toBeNull();
  });

  it('opens the number pad on every line but the military one, the only one with a minus', async () => {
    jest.replaceProperty(Platform, 'OS', 'android');
    await open(await started(sevenWonders.rules));
    const { civic, military, treasury } = fr.sheetLines;

    expect(box(treasury, 'Alice')).toHaveProp('keyboardType', 'number-pad');
    expect(box(military, 'Alice')).toHaveProp('keyboardType', 'numeric');
    expect(box(civic, 'Alice')).toHaveProp('keyboardType', 'number-pad');
  });
});

describe('the Château Combo sheet', () => {
  it('names each card’s box by its place in the tableau', async () => {
    await open(await started(chateauCombo.rules));
    const { boxSpot } = fr.finalScore;
    const { tableauCards, keys } = fr.sheetLines;
    await type(`${tableauCards}, ${boxSpot(1, 1)}`, 'Alice', '6');
    await type(`${tableauCards}, ${boxSpot(3, 3)}`, 'Alice', '4');
    await type(keys, 'Alice', '2');

    expect(total('12')).toBeOnTheScreen();
  });
});
