import type { BackupData } from '@/domain/backup/backup';
import type { PreferencesService } from '@/services/preferences/createPreferencesService';
import type { ErrorReporter } from '@/services/telemetry/createErrorReporter';
import type { TelemetryService } from '@/services/telemetry/createTelemetryService';
import type { TourService } from '@/services/tour/createTourService';
import { saveBackfilledTitles } from './saveBackfilledTitles';
import type { AppDatabase, DemoDataSource } from '@/services/ports';
import type { AppStore } from '@/store/store';

/** The app's start: its preferences and database read, the demo data written, the trial game of a killed tour deleted, and everything loaded into the store. */
export interface AppService {
  /** Opens the database and loads it into the store, once; a start that failed can be tried again. */
  start(): Promise<void>;
  /** Marks the records left out at start as shown to the user, so they are not announced again. */
  acknowledgeUnreadableRecords(): void;
}

/** What the app service is built from. */
export interface AppServiceDeps {
  readonly db: Pick<
    AppDatabase,
    'openDatabase' | 'getMeta' | 'loadPlayers' | 'loadTemplates' | 'loadGames' | 'skippedRecordCount' | 'runInTransaction'
  >;
  readonly store: AppStore;
  readonly nowMs: () => number;
  readonly demoData: DemoDataSource;
  readonly preferences: Pick<PreferencesService, 'load'>;
  readonly errorReporter: Pick<ErrorReporter, 'sendKept'>;
  readonly telemetry: Pick<TelemetryService, 'reportOpening'>;
  readonly tour: Pick<TourService, 'purgeLeftovers'>;
}

/** Builds the app service. */
export function createAppService({ db, store, nowMs, demoData, preferences, errorReporter, telemetry, tour }: AppServiceDeps): AppService {
  let started: Promise<void> | null = null;

  const writeDemoData = async (): Promise<void> => {
    if (!demoData || (await db.getMeta('seeded')) === '1') return;
    const seed = demoData(nowMs());
    await db.runInTransaction(async (tx) => {
      for (const p of seed.players) await tx.savePlayer(p);
      for (const t of seed.templates) await tx.saveTemplate(t);
      for (const g of seed.games) await tx.saveGame(g);
      await tx.setMeta('seeded', '1');
    });
  };

  const loadData = async (): Promise<BackupData> => {
    const [players, templates, loaded] = await Promise.all([db.loadPlayers(), db.loadTemplates(), db.loadGames()]);
    return { players, templates, games: await saveBackfilledTitles(db, loaded) };
  };

  const startOnce = async (): Promise<void> => {
    preferences.load();
    // Before the database: a start that fails there is an error worth sending, once the preferences say whether to.
    errorReporter.sendKept();
    await db.openDatabase();
    await writeDemoData();
    // Before the load: the store shows nothing of the trial game a killed tour left behind, and is ready without it.
    await tour.purgeLeftovers();
    store.getState().hydrate(await loadData());
    store.getState().setUnreadableRecords(db.skippedRecordCount());
    telemetry.reportOpening();
  };

  return {
    acknowledgeUnreadableRecords: () => store.getState().setUnreadableRecords(0),
    // Idempotent: React runs effects twice in development, and the demo data must not be written twice.
    start: () => {
      started ??= startOnce().catch((e: unknown) => {
        started = null;
        throw e;
      });
      return started;
    },
  };
}
