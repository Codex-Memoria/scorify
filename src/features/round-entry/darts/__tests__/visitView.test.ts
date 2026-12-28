import { describe, expect, it } from '@jest/globals';
import type { Dart } from '@/domain/game/types';
import { dartsGoal, MISS, playVisit } from '@/domain/rulesets/darts/darts';
import type { VisitInProgress } from '@/features/round-entry/darts/utils/visitView';
import { announcementOf, slotsOf, statusOf } from '@/features/round-entry/darts/utils/visitView';
import fr from '@/i18n/fr';

const GOAL = { ...dartsGoal({ targetScore: 101 }), hasHelp: true };
const T20: Dart = { sector: 20, ring: 'triple' };

function visit(remaining: number, darts: readonly Dart[], isOpen = true): VisitInProgress {
  return { name: 'Ana', remaining, darts, visit: playVisit(remaining, darts, GOAL), isOpen };
}

describe('slotsOf', () => {
  it('shows the darts thrown, then the one to throw, then the ones after it', () => {
    expect(slotsOf(fr, GOAL, visit(101, [T20, MISS])).map((s) => [s.state, s.text, s.detail])).toEqual([
      ['thrown', 'T20', '60'],
      ['thrown', '0', 'à côté'],
      ['current', '3e', 'fléchette'],
    ]);
  });

  it('has no dart to throw once the visit is over', () => {
    expect(slotsOf(fr, GOAL, visit(101, [T20], false)).map((s) => [s.state, s.a11y])).toEqual([
      ['thrown', '1re fléchette\u00a0: Triple 20, 60 points'],
      ['next', '2e fléchette'],
      ['next', '3e fléchette'],
    ]);
  });
});

describe('statusOf', () => {
  it('says what is left and the ways to finish, recalculated after a dart, with commas for a screen reader', () => {
    const status = statusOf(fr, GOAL, visit(101, [T20]));

    expect(status).toMatchObject({ tone: 'info', text: 'Reste 41 · 2 fléchettes', note: 'Recalculé après la 1re' });
    expect(status.label).toMatch(/^Reste 41, 2 fléchettes\. Pour finir/);
    expect(status.routes[0]).toBe('1 · D20');
  });

  it('offers the darts that leave a good double when none finishes', () => {
    const status = statusOf(fr, GOAL, visit(101, [T20, MISS]));

    expect(status).toMatchObject({ routesTitle: 'Pour laisser un bon double', routes: ['1 → 40', '9 → 32', '17 → 24'] });
    expect(status.label).toMatch(/^Reste 41, 1 fléchette\. Pour laisser un bon double : Simple 1, laisse 40 ; /);
  });

  it('says the bust, the finish, and a visit whose three darts are in', () => {
    expect(statusOf(fr, GOAL, visit(41, [T20]))).toMatchObject({ tone: 'danger', routes: [] });
    expect(statusOf(fr, GOAL, visit(40, [{ sector: 20, ring: 'double' }]))).toMatchObject({ tone: 'success', text: 'Ana finit à 0 et gagne !' });
    expect(statusOf(fr, GOAL, visit(101, [MISS, MISS, MISS])).text).toBe('Reste 101 : valide la volée');
  });

  it('reads each bull as one dart inside a route', () => {
    expect(statusOf(fr, GOAL, visit(57, [MISS])).label).toContain('Bull extérieur 25, Double 16');
  });

  it('offers no way to finish or to set one up with the help off, saying only what is left', () => {
    expect(statusOf(fr, { ...GOAL, hasHelp: false }, visit(101, [T20]))).toMatchObject({
      routes: [],
      routesTitle: undefined,
      label: 'Reste 41, 2 fléchettes',
      note: undefined,
    });
    expect(statusOf(fr, { ...GOAL, hasHelp: false }, visit(101, [T20, MISS]))).toMatchObject({ routes: [], label: 'Reste 41, 1 fléchette' });
  });

  it('suggests nothing beyond what three darts score', () => {
    expect(statusOf(fr, { ...dartsGoal({}), hasHelp: true }, visit(501, []))).toMatchObject({
      routes: [],
      label: 'Reste 501, 3 fléchettes',
      note: undefined,
    });
  });
});

describe('under double in', () => {
  const DOUBLE_IN = { ...GOAL, entry: 'double' } as const;
  const D5: Dart = { sector: 5, ring: 'double' };
  const opening = (darts: readonly Dart[]): VisitInProgress => ({ ...visit(101, darts), visit: playVisit(101, darts, DOUBLE_IN) });

  it('scores 0 for the darts before the opening double', () => {
    expect(slotsOf(fr, DOUBLE_IN, opening([T20, D5])).map((s) => [s.detail, s.a11y])).toEqual([
      ['0', '1re fléchette\u00a0: Triple 20, 0 point'],
      ['10', '2e fléchette\u00a0: Double 5, 10 points'],
      ['fléchette', '3e fléchette, à lancer'],
    ]);
  });

  it('asks for a double to start scoring, with no way offered, until the opening double', () => {
    expect(statusOf(fr, DOUBLE_IN, opening([T20]))).toMatchObject({
      text: 'Reste 101 · 2 fléchettes',
      label: 'Reste 101, 2 fléchettes. Un double pour commencer à compter',
      note: 'Un double pour commencer à compter',
      routes: [],
    });
    expect(statusOf(fr, DOUBLE_IN, opening([T20, D5]))).toMatchObject({ text: 'Reste 91 · 1 fléchette', note: 'Recalculé après la 2e' });
  });
});

describe('announcementOf', () => {
  const going = visit(101, [T20]);
  const parts = {
    title: 'Volée · Ana',
    slots: slotsOf(fr, GOAL, going),
    status: statusOf(fr, GOAL, going),
    lastChange: 'added',
    isLastTurn: false,
  } as const;

  it('says the dart just in, then what is left and the ways to finish', () => {
    expect(announcementOf(fr, parts)).toMatch(/^1re fléchette\u00a0: Triple 20, 60 points\. Reste 41, 2 fléchettes\. Pour finir/);
  });

  it('says whose visit it is before the first dart and when it comes back, and a dart taken out', () => {
    const fresh = visit(101, []);

    expect(announcementOf(fr, { ...parts, slots: slotsOf(fr, GOAL, fresh), status: statusOf(fr, GOAL, fresh), lastChange: undefined })).toMatch(
      /^Volée · Ana\. Reste 101, 3 fléchettes/
    );
    expect(announcementOf(fr, { ...parts, lastChange: 'loaded' })).toMatch(/^Volée · Ana\. Reste 41/);
    expect(announcementOf(fr, { ...parts, lastChange: 'removed' })).toMatch(/^Fléchette retirée\. Reste 41/);
  });

  it('says validating the visit ends the game when it is played on the last turn', () => {
    expect(announcementOf(fr, { ...parts, lastChange: undefined, isLastTurn: true })).toMatch(
      /^Volée · Ana\. Dernier tour\u00a0: la partie se termine à la validation\. Reste 41/
    );
  });
});
