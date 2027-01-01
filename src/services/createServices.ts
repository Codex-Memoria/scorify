import type { Preference } from '@/domain/preferences';
import { HAPTICS, KEY_HAPTICS, preferenceValue } from '@/domain/preferences';
import type { AppStore } from '@/store/store';
import type { AppService } from './app/createAppService';
import { createAppService } from './app/createAppService';
import type { BackupService } from './backup/createBackupService';
import { createBackupService } from './backup/createBackupService';
import type { Device } from './device';
import { gatedHaptics } from './haptics/gatedHaptics';
import type { ErrorsService } from './errors/createErrorsService';
import { createErrorsService } from './errors/createErrorsService';
import type { ErasureService } from './erasure/createErasureService';
import { createErasureService } from './erasure/createErasureService';
import type { FeedbackService, FeedbackSetup } from './feedback/createFeedbackService';
import { createFeedbackService } from './feedback/createFeedbackService';
import type { GamesService } from './games/createGamesService';
import { createGamesService } from './games/createGamesService';
import type { FinishOrderDraftsService } from './drafts/createFinishOrderDraftsService';
import { createFinishOrderDraftsService } from './drafts/createFinishOrderDraftsService';
import type { MatchDraftsService } from './drafts/createMatchDraftsService';
import { createMatchDraftsService } from './drafts/createMatchDraftsService';
import type { PlayersService } from './players/createPlayersService';
import { createPlayersService } from './players/createPlayersService';
import type { PreferencesService } from './preferences/createPreferencesService';
import { createPreferencesService } from './preferences/createPreferencesService';
import type {
  AppDatabase,
  BackupFiles,
  DemoDataSource,
  ErrorLog,
  ExternalLinks,
  FeedbackChannels,
  GameDrafts,
  Haptics,
  KeySound,
  ImageSharing,
  AppLifecycle,
  KeyValueStorage,
  ScreenWake,
  TelemetryTransport,
} from './ports';
import type { QuickRulesService } from './quickRules/createQuickRulesService';
import { createQuickRulesService } from './quickRules/createQuickRulesService';
import type { PointDraftsService } from './drafts/createPointDraftsService';
import { createPointDraftsService } from './drafts/createPointDraftsService';
import type { RoundDraftsService } from './drafts/createRoundDraftsService';
import { createRoundDraftsService } from './drafts/createRoundDraftsService';
import type { SheetDraftsService } from './drafts/createSheetDraftsService';
import { createSheetDraftsService } from './drafts/createSheetDraftsService';
import type { TemplatesService } from './templates/createTemplatesService';
import { createTemplatesService } from './templates/createTemplatesService';
import { createErrorReporter } from './telemetry/createErrorReporter';
import type { TelemetryService } from './telemetry/createTelemetryService';
import { createTelemetryService } from './telemetry/createTelemetryService';
import type { UsageReporter } from './telemetry/createUsageReporter';
import { createUsageReporter } from './telemetry/createUsageReporter';
import type { TelemetrySetup } from './telemetry/telemetrySetup';
import type { TourService } from './tour/createTourService';
import { createTourService } from './tour/createTourService';
import { createTrialLedgerStore } from './tour/trialLedger';

/** Every use case the views call, one service per domain, and the phone's capabilities beside them (decision 0008). */
export interface Services {
  readonly device: Device;
  readonly app: AppService;
  readonly players: PlayersService;
  readonly templates: TemplatesService;
  readonly games: GamesService;
  readonly backup: BackupService;
  readonly erasure: ErasureService;
  readonly errors: ErrorsService;
  readonly feedback: FeedbackService;
  readonly preferences: PreferencesService;
  readonly quickRules: QuickRulesService;
  readonly telemetry: TelemetryService;
  /** What the screens tell of their use themselves; the other services tell of the rest. */
  readonly usage: Pick<UsageReporter, 'report' | 'reportShare'>;
  readonly tour: TourService;
  readonly matchDrafts: MatchDraftsService;
  readonly roundDrafts: RoundDraftsService;
  readonly sheetDrafts: SheetDraftsService;
  readonly finishOrderDrafts: FinishOrderDraftsService;
  readonly pointDrafts: PointDraftsService;
}

/** The store and the adapters the services run on: the phone's in the app, fakes in tests. */
export interface ServicesDeps {
  readonly store: AppStore;
  readonly db: AppDatabase;
  readonly errorLog: ErrorLog;
  /** The current time, in milliseconds since the epoch. */
  readonly nowMs: () => number;
  /** Chance for the draws the user sees, a number in [0, 1). */
  readonly random: () => number;
  readonly newId: () => string;
  readonly demoData: DemoDataSource;
  readonly screen: ScreenWake;
  readonly haptics: Haptics;
  readonly keySound: KeySound;
  readonly lifecycle: AppLifecycle;
  readonly links: ExternalLinks;
  readonly sharing: ImageSharing;
  readonly backupFiles: BackupFiles;
  readonly feedback: FeedbackChannels;
  /** Where people write to the team and to the store: product settings, not the phone's. */
  readonly feedbackSetup: FeedbackSetup;
  /** Where what the user agrees to send goes: a product setting, not the phone's. */
  readonly telemetrySetup: TelemetrySetup;
  readonly transport: TelemetryTransport;
  readonly storage: KeyValueStorage;
  /** The version shown to people. */
  readonly version: string;
}

/** Builds every service over the same store and adapters, each service given the others it needs. */
export function createServices(deps: ServicesDeps): Services {
  const errors = createErrorsService(deps);
  const errorReporter = createErrorReporter({ ...deps, errors });
  const ledger = createTrialLedgerStore({ storage: deps.storage, errors });
  const usage = createUsageReporter({ ...deps, ledger });
  const players = createPlayersService(deps);
  const templates = createTemplatesService(deps);
  const preferences = createPreferencesService(deps);
  const telemetry = createTelemetryService({ ...deps, preferences, errorReporter, usage });
  const matchDrafts = createMatchDraftsService({ ...deps, errors });
  const finishOrderDrafts = createFinishOrderDraftsService({ ...deps, errors });
  const pointDrafts = createPointDraftsService({ ...deps, errors });
  const roundDrafts = createRoundDraftsService({ ...deps, errors });
  const sheetDrafts = createSheetDraftsService({ ...deps, errors });
  const drafts: GameDrafts = {
    clear: (gameId) => {
      matchDrafts.clear(gameId);
      roundDrafts.clear(gameId);
      sheetDrafts.clear(gameId);
      finishOrderDrafts.clear(gameId);
      pointDrafts.clear(gameId);
    },
  };
  const games = createGamesService({ ...deps, drafts, players, templates, usage });
  const tour = createTourService({ ...deps, players, games, errors, ledger });
  const { nowMs, random, keySound, screen, lifecycle, links, sharing, version } = deps;
  const isOn = (preference: Preference<'on' | 'off'>): boolean =>
    preferenceValue(preference, deps.store.getState().preferences[preference.key]) === 'on';
  const haptics = gatedHaptics(deps.haptics, (kind) => isOn(HAPTICS) && (kind !== 'key' || isOn(KEY_HAPTICS)));
  return {
    device: { nowMs, random, haptics, keySound, screen, lifecycle, links, sharing, version },
    app: createAppService({ ...deps, preferences, errorReporter, telemetry, tour }),
    players,
    templates,
    games,
    backup: createBackupService({ ...deps, drafts, errors, usage }),
    erasure: createErasureService({ ...deps, drafts, errors, errorReporter }),
    errors,
    feedback: createFeedbackService({ ...deps, preferences }),
    preferences,
    quickRules: createQuickRulesService({ ...deps, errors }),
    telemetry,
    usage,
    tour,
    matchDrafts,
    roundDrafts,
    sheetDrafts,
    finishOrderDrafts,
    pointDrafts,
  };
}
