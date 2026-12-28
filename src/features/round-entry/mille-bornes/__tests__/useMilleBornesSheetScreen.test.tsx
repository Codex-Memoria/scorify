import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import { act, renderHook } from '@testing-library/react-native';
import { QUICK_RULES } from '@/domain/game/scoring';
import { useMilleBornesSheetScreen } from '@/features/round-entry/mille-bornes/hooks/useMilleBornesSheetScreen';
import fr from '@/i18n/fr';
import { heardAnnouncements } from '@/test/a11y';
import { TestProviders } from '@/test/render';
import { resetRouter, setParams } from '@/test/router';
import { resetApp, testApp } from '@/test/testApp';
import { seatIdsOf } from '@/test/seats';
import { roundAddedBy } from '@/test/roundAddedBy';
import { shown } from '@/test/sheets';

/** Starts a 1000 Bornes game for Ana and Ben and points the route at it. */
async function aRace() {
  const game = await testApp().services.games.start({
    templateId: null,
    name: '1000 Bornes',
    rules: { ...QUICK_RULES, calculator: 'milleBornes' },
    participants: ['Ana', 'Ben'].map((guestName, color) => ({ guestName, color })),
  });
  setParams({ id: game.id });
  return seatIdsOf(game, 2);
}

const renderSheet = () => renderHook(() => useMilleBornesSheetScreen(), { wrapper: TestProviders });

beforeEach(() => {
  resetApp();
  resetRouter();
});

afterEach(() => {
  jest.restoreAllMocks();
});

describe('useMilleBornesSheetScreen', () => {
  it('lays distance cards and stops a third 200', async () => {
    const [ana] = await aRace();
    const { result } = await renderSheet();
    await act(() => shown(result.current).addKm(ana, 200));

    await act(() => shown(result.current).addKm(ana, 200));

    expect(shown(result.current).sides[0]?.km).toBe(400);
    expect(shown(result.current).sides[0]?.distances.find((d) => d.distance === 200)).toEqual({ distance: 200, count: 2, canLay: false });
  });

  it('says the distance a side reaches with each card, and back to none', async () => {
    const [ana] = await aRace();
    const { result } = await renderSheet();
    const said = heardAnnouncements();

    await act(() => shown(result.current).addKm(ana, 100));
    await act(() => shown(result.current).addKm(ana, 75));
    await act(() => shown(result.current).resetKm(ana));

    expect(said).toEqual([100, 175, 0].map((km) => fr.common.labelled('Ana', fr.milleBornes.kmText(km))));
  });

  it('shows a safety laid by one side as held by it on the other side', async () => {
    const [ana] = await aRace();
    const { result } = await renderSheet();

    await act(() => shown(result.current).onTapSafety(ana, 'drivingAce'));

    expect(shown(result.current).sides[0]?.safeties[2]).toMatchObject({ isMine: true, isCoupFourre: false, state: 'posée' });
    expect(shown(result.current).sides[1]?.safeties[2]).toMatchObject({ isMine: false, isElsewhere: true, state: 'Ana' });
  });

  it('names the side at 1000 km and counts the delayed action only for it', async () => {
    const [ana] = await aRace();
    const { result } = await renderSheet();
    for (let i = 0; i < 10; i++) await act(() => shown(result.current).addKm(ana, 100));

    await act(() => shown(result.current).finish.toggleDelayedAction());

    expect(shown(result.current).sides[0]?.isFinished).toBe(true);
    expect(shown(result.current).finish).toMatchObject({ isDelayedAction: true, safeTrip: true, shutOut: true });
    expect(shown(result.current).verdict.tone).toBe('success');
  });

  it('stops at two 200 however fast they are pressed, and says the distance reached', async () => {
    const [ana] = await aRace();
    const { result } = await renderSheet();
    const said = heardAnnouncements();
    const drawn = shown(result.current);

    await act(async () => {
      for (let press = 0; press < 3; press++) drawn.addKm(ana, 200);
    });

    expect(shown(result.current).sides[0]?.km).toBe(400);
    expect(said.at(-1)).toBe(fr.common.labelled('Ana', fr.milleBornes.kmText(400)));
  });

  it('scores the hand as it stands at the press, even before the last card is drawn', async () => {
    const [ana, ben] = await aRace();
    const { result } = await renderSheet();
    await act(async () => shown(result.current).addKm(ana, 25));
    const drawn = shown(result.current);

    const round = await roundAddedBy(() =>
      act(async () => {
        drawn.addKm(ana, 100);
        drawn.onTapSafety(ben, 'extraTank');
        drawn.validate();
      })
    );

    expect([round.scores[ana], round.scores[ben]]).toEqual([125, 100]);
  });
});
