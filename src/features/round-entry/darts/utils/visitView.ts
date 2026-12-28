import type { Dart } from '@/domain/game/types';
import type { DartsGoal, Visit } from '@/domain/rulesets/darts/darts';
import { checkouts, DARTS_PER_VISIT, dartPoints, dartsPoints, firstScoringDart, isIn, setupShots } from '@/domain/rulesets/darts/darts';
import type { DartsChange } from '@/features/round-entry/darts/utils/dartInput';
import { dartLabel, dartName } from '@/features/round-entry/darts/utils/dartLabels';
import type { Dict } from '@/i18n';
import { itemAt } from '@/lib/list';

/** One of the visit's three darts: thrown, the one to throw, or one after it. */
export interface DartSlot {
  readonly state: 'thrown' | 'current' | 'next';
  /** « T20 » once thrown, « 2e » before. */
  readonly text: string;
  /** Its points once thrown, 0 before the opening double, « à côté » for a miss, « fléchette » before. */
  readonly detail: string;
  readonly a11y: string;
}

/** What the visit so far comes to: what is left with the ways to finish or to set one up, a bust, or a finish. */
export interface VisitStatus {
  readonly tone: 'info' | 'danger' | 'success';
  readonly text: string;
  /** The panel as a screen reader reads it: what is left, with commas where the text has « · », then the ways offered. */
  readonly label: string;
  /** « Un double pour commencer à compter » under double in, else « Recalculé après la 1re » once a dart is in and a way is offered. */
  readonly note: string | undefined;
  /** Above the ways when they set a finish up rather than finish: « Pour laisser un bon double ». */
  readonly routesTitle: string | undefined;
  /** « T19 · D12 », or « 1 → 40 » to set up, the first being the one to aim for. */
  readonly routes: readonly string[];
}

/** The visit as it is being entered: whose it is, the score before it, the darts in, and what they did. */
export interface VisitInProgress {
  readonly name: string;
  readonly remaining: number;
  readonly darts: readonly Dart[];
  readonly visit: Visit;
  /** Whether another dart can go in: the visit has not busted, finished or used its darts, and the game goes on. */
  readonly isOpen: boolean;
}

/** What the visit is played to, and whether the ways to finish or to set one up are offered. */
export interface VisitRules extends DartsGoal {
  readonly hasHelp: boolean;
}

/** What a screen reader hears as the visit goes, and what makes it up. */
export interface AnnouncementParts {
  readonly title: string;
  readonly slots: readonly DartSlot[];
  readonly status: VisitStatus;
  readonly lastChange: DartsChange;
  /** Whether validating this visit ends the game on its visit limit. */
  readonly isLastTurn: boolean;
}

/** What is left and the darts still to throw, which the ways offered are worked out from. */
interface Reach {
  readonly left: number;
  readonly dartsLeft: number;
}

/** The ways offered from what is left, how to show them and how a screen reader says them. */
interface Routes extends Pick<VisitStatus, 'routesTitle' | 'routes'> {
  readonly routesA11y: string;
}

const NO_ROUTES: Routes = { routesTitle: undefined, routes: [], routesA11y: '' };

/** The visit's three darts, the first not thrown being the current one while the visit is open. */
export function slotsOf(tr: Dict, goal: DartsGoal, { remaining, darts, isOpen }: VisitInProgress): DartSlot[] {
  const scoring = firstScoringDart(remaining, darts, goal);
  return Array.from({ length: DARTS_PER_VISIT }, (_, i) => {
    const k = i + 1;
    const dart = darts[i];
    if (dart) {
      const points = i < scoring ? 0 : dartPoints(dart);
      const detail = dart.sector === 0 ? tr.darts.missed : String(points);
      return { state: 'thrown', text: dartLabel(tr, dart), detail, a11y: tr.darts.thrownA11y(k, dartName(tr, dart), points) };
    }
    const isCurrent = isOpen && i === darts.length;
    return {
      state: isCurrent ? 'current' : 'next',
      text: tr.darts.nth(k),
      detail: tr.darts.dart,
      a11y: isCurrent ? tr.darts.slotA11y(k) : tr.darts.slotNextA11y(k),
    };
  });
}

/** What the visit comes to, with up to three ways to finish, or to leave a good double, once the thrower is in and if helped. */
export function statusOf(tr: Dict, rules: VisitRules, { name, remaining, darts, visit }: VisitInProgress): VisitStatus {
  const plain = (tone: VisitStatus['tone'], text: string): VisitStatus => ({
    tone,
    text,
    label: text,
    note: undefined,
    routesTitle: undefined,
    routes: [],
  });
  if (visit.finished) return plain('success', tr.darts.finish(name));
  if (visit.bust) return plain('danger', tr.darts.bust(remaining));
  const left = remaining - visit.points;
  const dartsLeft = DARTS_PER_VISIT - darts.length;
  if (dartsLeft === 0) return plain('info', tr.darts.done(left));
  // Under double in, nothing counts before the opening double, and no way is offered.
  if (!isIn(left, rules)) {
    return {
      ...plain('info', tr.darts.left(left, dartsLeft)),
      label: `${tr.darts.leftA11y(left, dartsLeft)}. ${tr.darts.openOn}`,
      note: tr.darts.openOn,
    };
  }
  // No way offered with the help off.
  const routes = rules.hasHelp ? routesOf(tr, rules, { left, dartsLeft }) : NO_ROUTES;
  return {
    tone: 'info',
    text: tr.darts.left(left, dartsLeft),
    label: [tr.darts.leftA11y(left, dartsLeft), routes.routesA11y].filter(Boolean).join('. '),
    note: darts.length > 0 && routes.routes.length > 0 ? tr.darts.after(darts.length) : undefined,
    routesTitle: routes.routesTitle,
    routes: routes.routes,
  };
}

/** The ways to finish from what is left, else the ways to leave a double. */
function routesOf(tr: Dict, goal: DartsGoal, { left, dartsLeft }: Reach): Routes {
  const finishes = checkouts(left, dartsLeft, goal.exit);
  if (finishes.length > 0) {
    return {
      routesTitle: undefined,
      routes: finishes.map((route) => labelsOf(tr, route)),
      routesA11y: tr.darts.checkoutsA11y(finishes.map((route) => namesOf(tr, route))),
    };
  }
  const setups = setupShots(left, dartsLeft, goal.exit);
  if (setups.length === 0) return NO_ROUTES;
  const leaveOf = (route: readonly Dart[]): number => left - dartsPoints(route);
  return {
    routesTitle: tr.darts.setupTitle,
    routes: setups.map((route) => tr.darts.setupChip(labelsOf(tr, route), leaveOf(route))),
    routesA11y: tr.darts.setupA11y(setups.map((route) => tr.darts.setupRouteA11y(namesOf(tr, route), leaveOf(route)))),
  };
}

function labelsOf(tr: Dict, route: readonly Dart[]): string {
  return route.map((dart) => dartLabel(tr, dart)).join(' · ');
}

function namesOf(tr: Dict, route: readonly Dart[]): string {
  return route.map((dart) => dartName(tr, dart)).join(', ');
}

/** The dart just in or taken out, or whose visit it is when it begins or comes back (then whether it ends the game), then the panel. */
export function announcementOf(tr: Dict, parts: AnnouncementParts): string {
  const lead = leadOf(tr, parts);
  const isBeginning = parts.lastChange !== 'added' && parts.lastChange !== 'removed';
  // Said first with the visit as it begins, the banner's own announcement being cut off by it on iOS; the sentence ends with its stop.
  if (parts.isLastTurn && isBeginning) return `${lead}. ${tr.roundWords.round.lastRound} ${parts.status.label}`;
  return [lead, parts.status.label].join('. ');
}

function leadOf(tr: Dict, { title, slots, lastChange }: AnnouncementParts): string {
  if (lastChange === 'removed') return tr.darts.removed;
  if (lastChange !== 'added') return title;
  const thrown = slots.filter((slot) => slot.state === 'thrown');
  return itemAt(thrown, thrown.length - 1, 'Dart just added').a11y;
}
