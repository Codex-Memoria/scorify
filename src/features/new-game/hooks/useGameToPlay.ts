import { useState } from 'react';
import { catalogDraft, catalogGameOf, findAdded, getCatalogGame } from '@/catalog/entries';
import { toGameId, toTemplateId } from '@/domain/game/ids';
import { isPlayedAmong } from '@/domain/game/playedGameKey';
import { QUICK_RULES } from '@/domain/game/scoring';
import type { Game, NewSeat, Rules } from '@/domain/game/types';
import type { GameToPlay, PlayedRecords } from '@/features/new-game/utils/gameToPlay';
import { gameToPlayOf } from '@/features/new-game/utils/gameToPlay';
import { useRouteParam } from '@/hooks/useRouteParam';
import { useServices } from '@/hooks/useServices';
import { useI18n } from '@/i18n';
import { useLiveGame, useLiveGames, usePlayers, useTemplate, useTemplates } from '@/store/selectors';

/** The game to play, and starting it. */
export interface StartableGame extends GameToPlay {
  /** Starts it with these rules and seats; a catalogue game gets its template here, with its first game. */
  readonly start: (rules: Rules, participants: readonly NewSeat[]) => Promise<Game>;
  /** Makes these rules those its next games start from; a catalogue game gets its template here. */
  readonly keepRules: (rules: Rules) => Promise<void>;
}

/** The game the route names, by its `templateId`, its `catalogId` or the game it plays again (`rematch`); a quick game when it names none. */
export function useGameToPlay(): StartableGame {
  const { tr, locale } = useI18n();
  const { games, templates, quickRules } = useServices();
  const players = usePlayers();
  const records = usePlayedRecords();
  const { template, entry, rematch } = records;
  const current = gameToPlayOf(records, { tr, locale, players });
  // Kept from the opening: starting the game may change them, while its setup is still on screen.
  const [defaults] = useState(current.defaults);
  const toPlay = { ...current, defaults };

  return {
    ...toPlay,
    keepRules: async (rules) => {
      if (toPlay.isQuick) {
        quickRules.save(rules);
        return;
      }
      const identity = template ?? (entry && catalogDraft(entry, locale));
      // Without the game's name, which the user may have typed: the message can be sent (decision 0048).
      if (!identity) throw new Error('No saved game to keep the rules in');
      const { name, catalogId } = identity;
      await templates.save({ ...rules, name, id: template?.id, ...(catalogId === undefined ? {} : { catalogId }) });
    },
    start: (rules, participants) => {
      if (rematch) return games.rematch(rematch.id, { locale, rules, participants });
      const input = { name: toPlay.gameName, rules, participants };
      if (entry && !template) return games.startFromCatalog(entry, locale, input);

      return games.start({ templateId: template?.id ?? null, ...input });
    },
  };
}

/** The records the route names, and the rules of a quick game as they were when the screen opened. */
function usePlayedRecords(): PlayedRecords {
  const services = useServices();
  const [quickRules] = useState(() => services.quickRules.load() ?? QUICK_RULES);
  const rematchParam = useRouteParam('rematch');
  const templateParam = useRouteParam('templateId');
  const catalogParam = useRouteParam('catalogId');
  const rematch = useLiveGame(rematchParam === undefined ? undefined : toGameId(rematchParam));
  const named = useTemplate(rematch?.templateId ?? (templateParam === undefined ? undefined : toTemplateId(templateParam)));
  const templates = useTemplates();
  const games = useLiveGames();
  const routeEntry = getCatalogGame(rematch ? rematch.catalogId : catalogParam);
  const template = named ?? (routeEntry && findAdded(routeEntry, templates));
  const entry = template ? catalogGameOf(template) : routeEntry;
  if (rematch || (!template && !entry)) return { template, entry, rematch, isPlayed: false, quickRules };
  const played = { templateId: template?.id ?? null, ...(entry ? { catalogId: entry.id } : {}), name: template?.name ?? '' };

  return { template, entry, rematch, isPlayed: isPlayedAmong(games, played), quickRules };
}
