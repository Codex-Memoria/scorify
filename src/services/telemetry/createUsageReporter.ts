import { getCatalogGame } from '@/catalog/entries';
import { preferenceValue, SEND_USAGE } from '@/domain/preferences';
import { isFinished } from '@/domain/game/lifecycle';
import type { Game } from '@/domain/game/types';
import type { UsageEvent } from '@/domain/telemetry/usageEvent';
import { usagePayloadOf } from '@/domain/telemetry/usageEvent';
import type { TelemetryTransport } from '@/services/ports';
import type { TrialLedgerStore } from '@/services/tour/trialLedger';
import type { AppStore } from '@/store/store';
import type { TelemetrySetup } from './telemetrySetup';

/** Sends what the app is used for, once the user agreed (decision 0048); an event the server does not take is lost. */
export interface UsageReporter {
  /** Tells of an event, unless the user did not agree to it. */
  report(event: UsageEvent): void;
  /** Tells that a game was created or has just ended, given the game saved and what it was before; the tour's trial game counts for nothing. */
  reportGame(game: Game, before: Game | undefined): void;
}

/** What the usage reporter is built from. */
export interface UsageReporterDeps {
  readonly telemetrySetup: Pick<TelemetrySetup, 'url'>;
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
    if (telemetrySetup.url === null || !isAllowed()) return;
    launchId ??= newId();
    void transport.post(`${telemetrySetup.url}/usage`, usagePayloadOf(event, launchId));
  };

  return {
    report,
    reportGame: (game, before) => {
      const name = gameEventOf(game, before);
      if (name === undefined || !isAllowed() || ledger.read()?.gameId === game.id) return;
      // Through the catalogue: the id a restored backup holds can be any text.
      report({ name, game: getCatalogGame(game.catalogId)?.id ?? 'custom' });
    },
  };
}

/** What happened to a game between `before` and `game` that is worth telling, if anything. */
function gameEventOf(game: Game, before: Game | undefined): 'game_created' | 'game_finished' | undefined {
  if (!before) return 'game_created';

  return isFinished(game) && !isFinished(before) ? 'game_finished' : undefined;
}
