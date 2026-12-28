import { isPlayedWith } from '@/catalog/expansions';
import type { CatalogExpansion, CatalogGame } from '@/catalog/types';
import type { ReminderEntry, ReminderFact } from '@/catalog/scoring/types';
import type { SheetLineKey } from '@/domain/game/sheetLines';
import type { SheetLine } from '@/domain/game/types';
import type { Dict } from '@/i18n';
import type { Locale } from '@/lib/format';

/** What earns points, in the language, and how many. */
export interface ReminderRowFact {
  readonly when: string;
  readonly points: string;
}

/** The sheet being counted: its lines, and how many seats share the game. */
export interface CountedSheet {
  readonly lines: readonly SheetLine[];
  readonly seatCount: number;
}

/** An entry of the reminder in the language; its scale is apart, laid across where there is room for its steps. */
export interface ReminderRow {
  readonly key: string;
  readonly lines: readonly SheetLineKey[];
  readonly name: string;
  /** Whether its points come off the total. */
  readonly subtracts: boolean;
  readonly scale: { readonly unit: string; readonly steps: readonly ReminderRowFact[] } | undefined;
  readonly facts: readonly ReminderRowFact[];
  readonly note: string | undefined;
}

/** The scoring reminder of `game` for the `sheet` being counted, with those of the expansions it is played with. */
export function reminderRows(tr: Dict, locale: Locale, game: CatalogGame, sheet: CountedSheet): ReminderRow[] {
  return reminderEntries(game, sheet.lines).map((entry) => rowOf(tr, locale, entry, sheet));
}

/** The entries that hold for a sheet of `lines`, in its order: the game's own, then those of each expansion it is played with. */
function reminderEntries({ expansions = [], scoringReminder = [] }: CatalogGame, lines: readonly SheetLine[]): readonly ReminderEntry[] {
  const played = expansions.filter((expansion) => isPlayedWith(lines, expansion));
  if (played.length === 0) return scoringReminder;
  const placeOf = new Map(lines.map(({ id }, place) => [id, place]));
  const firstPlace = (entry: ReminderEntry): number => Math.min(...entry.lines.map((id) => placeOf.get(id) ?? lines.length));

  return [...played.reduce(withExpansionEntries, scoringReminder)].sort((a, b) => firstPlace(a) - firstPlace(b));
}

/** `entries` with those of `expansion`, which stand for the ones on the same lines and on the lines it leaves out. */
function withExpansionEntries(
  entries: readonly ReminderEntry[],
  { replaces = [], scoringReminder = [] }: CatalogExpansion
): readonly ReminderEntry[] {
  const superseded = new Set<string>([...scoringReminder.flatMap(({ lines }) => lines), ...replaces.map(({ id }) => id)]);

  return [...entries.filter(({ lines }) => !lines.some((id) => superseded.has(id))), ...scoringReminder];
}

/** What one of a line's things is worth, by line id: « 6 points par carte ». Only the lines whose count could be typed for their points. */
export function lineRates(tr: Dict, locale: Locale, game: CatalogGame | undefined): ReadonlyMap<string, string> {
  const rates = (game?.scoringReminder ?? []).filter(({ isRate }) => isRate);

  return new Map(
    rates.flatMap(({ lines, facts = [] }) => {
      const [fact] = facts;
      if (!fact) return [];
      const when = fact.when[locale];
      const rate = tr.finalScore.rate(fact.points, `${when.charAt(0).toLocaleLowerCase(locale)}${when.slice(1)}`);

      return lines.map((line) => [line, rate] as const);
    })
  );
}

/** The steps of a row's scale as facts of their own: « Hauteur 3 », 7. */
export function scaleFacts({ scale }: Pick<ReminderRow, 'scale'>): ReminderRowFact[] {
  return scale ? scale.steps.map(({ when, points }) => ({ when: `${scale.unit} ${when}`, points })) : [];
}

function rowOf(tr: Dict, locale: Locale, { lines, side, scale, facts = [], note }: ReminderEntry, sheet: CountedSheet): ReminderRow {
  const name = lines.map((line) => tr.sheetLines[line]).join(', ');

  return {
    key: `${lines.join('-')}-${side?.en ?? ''}`,
    lines,
    name: side ? `${name}, ${side[locale]}` : name,
    subtracts: sheet.lines.some(({ id, subtracts }) => subtracts && id === lines[0]),
    scale: scale && {
      unit: scale.unit[locale],
      steps: scale.points.map((points, i) => ({ when: tr.format.score(i + 1), points: tr.format.score(points) })),
    },
    facts: facts
      .filter((fact) => isForSeats(fact, sheet.seatCount))
      .map(({ when, points }) => ({ when: when[locale], points: tr.format.score(points) })),
    note: note?.[locale],
  };
}

function isForSeats({ players }: ReminderFact, seatCount: number): boolean {
  return !players || (seatCount >= players.min && seatCount <= (players.max ?? Infinity));
}
