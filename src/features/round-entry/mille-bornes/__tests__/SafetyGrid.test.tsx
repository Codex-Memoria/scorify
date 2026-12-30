import { beforeEach, describe, expect, it } from '@jest/globals';
import { screen, userEvent, within } from '@testing-library/react-native';
import type { TestInstance } from 'test-renderer';
import type { Safety } from '@/domain/rulesets/mille-bornes/milleBornes';
import { SAFETY_CARDS } from '@/domain/rulesets/mille-bornes/milleBornes';
import { SafetyGrid } from '@/features/round-entry/mille-bornes/components/SafetyGrid';
import type { SafetyCard } from '@/features/round-entry/mille-bornes/hooks/useMilleBornesSheetScreen';
import fr from '@/i18n/fr';
import { argbOf } from '@/test/argbOf';
import { hostChildren } from '@/test/hostElements';
import { renderApp } from '@/test/render';
import { required } from '@/test/required';
import { resetApp } from '@/test/testApp';
import { classic } from '@/theme/themes';

const inTheDeck = (card: Safety): SafetyCard => ({ card, isMine: false, isCoupFourre: false, isElsewhere: false, state: '—' });

const tileOf = (card: Safety): TestInstance =>
  screen.getByRole('button', { name: fr.milleBornes.safetyLabel(fr.milleBornes.safetyNames[card], 'Ana', '—') });

/** The box that holds a tile's picture, which the tile draws before its text. */
const iconBoxOf = (card: Safety): TestInstance => required(hostChildren(tileOf(card))[0], 'the icon box');

/** The picture's two layers, the tinted one first. */
const layersOf = (card: Safety): TestInstance[] => hostChildren(iconBoxOf(card));

beforeEach(() => {
  resetApp();
});

describe('SafetyGrid', () => {
  it('follows the ink of a coup fourré tile', async () => {
    const coupFourre: SafetyCard = { ...inTheDeck('extraTank'), isMine: true, isCoupFourre: true };
    await renderApp(<SafetyGrid sideName="Ana" cards={[coupFourre]} onTap={() => undefined} />);

    expect(layersOf('extraTank')[0]?.props.tintColor).toBe(argbOf(classic.colors.selected.fg));
  });

  it('tells which safety is tapped, by the name its tile writes', async () => {
    const tapped: Safety[] = [];
    await renderApp(<SafetyGrid sideName="Ana" cards={SAFETY_CARDS.map(inTheDeck)} onTap={(card) => tapped.push(card)} />);

    await userEvent.press(tileOf('drivingAce'));

    expect(tapped).toEqual(['drivingAce']);
    expect(within(tileOf('drivingAce')).getByText(fr.milleBornes.safetyNames.drivingAce)).toBeOnTheScreen();
  });
});
