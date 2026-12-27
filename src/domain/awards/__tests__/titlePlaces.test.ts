import { describe, expect, it } from '@jest/globals';
import { TITLES } from '@/domain/awards/titleCatalog';
import type { TitleId } from '@/domain/awards/titleCatalog';
import { TITLE_PLACES } from '@/domain/awards/titlePlaces';

describe('TITLE_PLACES', () => {
  it.each(['freefall', 'redLantern', 'fallenKing', 'woodenSpoon'] as const)('gives %s to the last place alone', (id) => {
    expect(TITLE_PLACES[id]).toEqual(['last']);
  });

  it.each(['silver', 'heartbreak', 'rightHand', 'inTheShadow'] as const)('suits %s to the podium and to the last of a table of two', (id) => {
    expect(TITLE_PLACES[id]).toEqual(['podium', 'last']);
  });

  it('keeps the winner out of the titles meant for the seats behind', () => {
    const behind: readonly TitleId[] = ['blackCat', 'twins', 'fadeOut', 'worstRound', 'blank', 'slide', 'invisible'];

    for (const id of behind) expect(TITLE_PLACES[id]).toEqual(['podium', 'middle', 'bottom', 'last']);
  });

  it('keeps the last place out of neverLast, whose seat reads that it never held it', () => {
    expect(TITLE_PLACES.neverLast).toEqual(['podium', 'middle', 'bottom']);
  });

  it('suits the fourth of a large table whether it is in the middle, the bottom or tied for last', () => {
    expect(TITLE_PLACES.chocolateMedal).toEqual(['middle', 'bottom', 'last']);
  });

  it('keeps the most mocking titles to the last place alone', () => {
    const mocking: readonly TitleId[] = [
      'lastPlace',
      'shipwreck',
      'gameOver',
      'flop',
      'missionImpossible',
      'talentOnHoliday',
      'artOfDefeat',
      'rulesProblem',
      'nothingToSee',
      'lostForWords',
      'noTitleAtThisLevel',
      'nothingLeftToDo',
      'letsNotTalkAboutIt',
      'noComment',
      'textbookCase',
      'outOfCategory',
      'noJudging',
      'peculiarPerformance',
    ];

    for (const id of mocking) expect(TITLE_PLACES[id]).toEqual(['last']);
  });

  it('gives the lighter generic titles the band of their tone', () => {
    expect(TITLE_PLACES.couldDoBetter).toEqual(['middle']);
    expect(TITLE_PLACES.keepHope).toEqual(['bottom']);
    expect(TITLE_PLACES.phewNotLast).toEqual(['podium', 'middle', 'bottom']);
  });

  it('keeps the catastrophic performances out of the winner and the podium', () => {
    for (const id of ['allThatForThis', 'zeroPoints', 'bigDive', 'lostFromSight'] as const) {
      expect(TITLE_PLACES[id]).not.toContain('winner');
      expect(TITLE_PLACES[id]).not.toContain('podium');
    }
  });

  it('lists as place titles the generic ones only, each of the common grade', () => {
    const place = TITLES.filter(({ kind }) => kind === 'place');

    expect(place.map(({ id }) => id)).toEqual(
      expect.arrayContaining(['champion', 'silver', 'bronze', 'sharedCrown', 'middle', 'woodenSpoon', 'lastPlace'])
    );
    expect(place.map(({ id }) => id)).not.toContain('chocolateMedal');
    expect(place.every(({ rarity }) => rarity === 'common')).toBe(true);
  });

  it('has places for every title of the catalogue', () => {
    expect(TITLES.filter(({ id }) => TITLE_PLACES[id].length === 0)).toEqual([]);
  });
});
