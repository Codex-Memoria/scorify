import { getCatalogGame } from '@/catalog/entries';
import { preferenceValue, SEND_USAGE } from '@/domain/preferences';
import { isFinished } from '@/domain/game/lifecycle';
import type { Game } from '@/domain/game/types';
import { endUsageOf, gameUsageOf, roundsBandOf } from '@/domain/telemetry/gameUsage';
import type { GameName, UsageEvent } from '@/domain/telemetry/usageEvent';
import { usagePayloadOf } from '@/domain/telemetry/usageEvent';
import type { TelemetryTransport } from '@/services/ports';
import type { TrialLedgerStore } from '@/services/tour/trialLedger';
import type { AppStore } from '@/store/store';
import type { TelemetrySetup } from './telemetrySetup';

/**
 * Sends what the app is used for, once the user agreed (decision 0048); an event the server does not take is lost.
 * The tour's trial game counts for nothing.
 */
export interface UsageReporter {
  /** Tells of an event, unless the user did not agree to it. */
  report(event: UsageEvent): void;
  /** Tells that a game was created, has just ended or plays on after its end, given the game saved and what it was before. */
  reportGame(game: Game, before: Game | undefined): void;
  /** Tells that a game was deleted before its end; a finished one says nothing more. */
  reportDeletion(game: Game): void;
  /** Tells that a game's result was handed to the share sheet. */
  reportShare(game: Game): void;
}

/** What the usage reporter is built from. */
export interface UsageReporterDeps {
  readonly telemetrySetup: Pick<TelemetrySetup, 'url' | 'siteId' | 'platform'>;
  readonly ledger: Pick<TrialLedgerStore, 'read'>;
  readonly store: AppStore;
  readonly transport: TelemetryTransport;
  readonly newId: () => string;
}

/** Builds the usage reporter. */
export function createUsageReporter({ telemetrySetup, ledger, store, transport, newId }: UsageReporterDeps): UsageReporter {
  /** Links the events of one launch, and is never stored: nothing links two launches (decision 0048). */
  let launchId: string | undefined;

  const isAllowed = (): boolean => preferenceValue(SEND_USAGE, store.getState().preferences[SEND_USAGE.key]) === 'on';

  const report = (event: UsageEvent): void => {
    const { url, siteId, platform } = telemetrySetup;
    if (url === null || !isAllowed()) return;
    launchId ??= newId();
    void transport.post(`${url}/usage`, usagePayloadOf(event, { siteId, platform, launchId }));
  };

  /** Whether nothing is to be told of `game`: read before the event is made, which goes through every game. */
  const isSilent = (game: Game): boolean => !isAllowed() || ledger.read()?.gameId === game.id;

  return {
    report,
    reportGame: (game, before) => {
      const name = gameEventOf(game, before);
      if (name === undefined || isSilent(game)) return;
      if (name === 'game_reopened') {
        report({ name, game: gameNameOf(game) });
        return;
      }
      const usage = gameUsageOf(game, store.getState().games, getCatalogGame(game.catalogId)?.rules);
      if (isFinished(game)) report({ name: 'game_finished', game: gameNameOf(game), ...usage, ...endUsageOf(game) });
      else report({ name: 'game_created', game: gameNameOf(game), ...usage });
    },
    reportDeletion: (game) => {
      if (isFinished(game) || isSilent(game)) return;
      report({ name: 'game_deleted', game: gameNameOf(game), rounds: roundsBandOf(game) });
    },
    reportShare: (game) => {
      if (!isSilent(game)) report({ name: 'result_shared', game: gameNameOf(game) });
    },
  };
}

/** The game as an event names it, through the catalogue: the id a restored backup holds can be any text. */
function gameNameOf({ catalogId, templateId }: Game): GameName {
  return getCatalogGame(catalogId)?.id ?? (templateId === null ? 'quick' : 'custom');
}

/** What happened to a game between `before` and `game` that is worth telling, if anything. */
function gameEventOf(game: Game, before: Game | undefined): 'game_created' | 'game_finished' | 'game_reopened' | undefined {
  if (!before) return 'game_created';
  if (isFinished(game) === isFinished(before)) return undefined;

  return isFinished(game) ? 'game_finished' : 'game_reopened';
}
