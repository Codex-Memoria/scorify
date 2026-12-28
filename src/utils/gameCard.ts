import type { BoxFacts, CatalogCategory, CatalogGame } from '@/catalog/types';
import { CATALOG_CATEGORIES } from '@/catalog/types';
import type { Rules } from '@/domain/game/types';
import type { Dict } from '@/i18n';
import type { Theme } from '@/theme/theme.types';
import { playerColor } from '@/theme/themes';
import { withAlpha } from '@/theme/color';
import { initials } from '@/lib/initials';
import { INLINE_SEPARATOR, inlineList } from '@/utils/inlineList';
import type { GameBadge } from '@/utils/ruleLabels';
import { BADGE_TINT_ALPHA, templateBadge } from '@/utils/ruleLabels';

/** A fact of a game card, as written in its meta line and as read aloud. */
export interface GameFact {
  readonly text: string;
  readonly a11y: string;
}

/** Palette places a category's badge takes, spread so neighbouring categories never share a hue. */
const CATEGORY_STEP = 2;

/** The category a game card leads with, « Plateau » or « Cartes »; none for a game of one's own. */
export function gameCategoryLabel(tr: Dict, category: CatalogCategory | undefined): string | undefined {
  return category ? tr.catalog.categories[category] : undefined;
}

/** What a catalogue game's card leads with: its category, after « Nouveau » while the game is unconfirmed; none without a game. */
export function catalogLead(tr: Dict, game: Pick<CatalogGame, 'category' | 'unconfirmed'> | undefined): string | undefined {
  const category = gameCategoryLabel(tr, game?.category);

  return game?.unconfirmed ? `${tr.catalog.unconfirmed} · ${category}` : category;
}

/** « Cartes · 2–8 joueurs · 30 min · dès 8 ans »: the lead, which may wrap, then each fact, which never splits. */
export function gameCardLine(lead: string | undefined, facts: readonly GameFact[]): string {
  // A note such as « Fiche à compléter · règles génériques » carries a dot of its own: it too ends a line.
  const wrappable = lead?.replaceAll(' · ', INLINE_SEPARATOR);
  return [wrappable, inlineList(facts.map((fact) => fact.text))].filter(Boolean).join(INLINE_SEPARATOR);
}

/** The players the rules take, then the box's playing time and age when it gives them. */
export function gameFacts(tr: Dict, rules: Pick<Rules, 'minPlayers' | 'maxPlayers'>, box: BoxFacts | undefined): GameFact[] {
  const { minPlayers: min, maxPlayers: max } = rules;
  const players = min === max ? tr.common.players(min) : tr.catalog.playersRange(min, max);
  const facts: GameFact[] = [{ text: players, a11y: tr.catalog.playersA11y(min, max) }];
  const minutes = box?.playMinutes;
  if (minutes) facts.push({ text: tr.guide.minutes(minutes.min, minutes.max), a11y: tr.catalog.minutesA11y(minutes.min, minutes.max) });
  if (box?.minAge !== undefined) facts.push({ text: lowerFirst(tr.catalog.forAge(box.minAge)), a11y: tr.catalog.ageA11y(box.minAge) });
  return facts;
}

/** The age filter's option, « Dès 8 ans », in the middle of a line: « dès 8 ans ». */
function lowerFirst(text: string): string {
  return text.charAt(0).toLowerCase() + text.slice(1);
}

/** A badge tinted by the game's category, or by its own id for a game of one's own. */
export function gameBadge(th: Theme, game: Readonly<{ id: string; name: string; category: CatalogCategory | undefined }>): GameBadge {
  if (!game.category) return templateBadge(th, game);
  const color = playerColor(th, CATALOG_CATEGORIES.indexOf(game.category) * CATEGORY_STEP);
  return { bg: withAlpha(color.bg, BADGE_TINT_ALPHA), fg: th.colors.text, text: initials(game.name) };
}
