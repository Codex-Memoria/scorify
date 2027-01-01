import type { PreferenceKey } from '@/domain/preferences';
import { SCORE_KEYS, TOUR_OFFERED } from '@/domain/preferences';
import type { Services } from '@/services/createServices';
import { createServices } from '@/services/createServices';
import type { DemoDataSource } from '@/services/ports';
import type { TelemetrySetup } from '@/services/telemetry/telemetrySetup';
import type { AppStore } from '@/store/store';
import { createAppStore } from '@/store/store';
import type {
  MemoryBackupFiles,
  MemoryErrorLog,
  MemoryFeedback,
  MemoryHaptics,
  MemoryKeySound,
  MemoryLifecycle,
  MemoryLinks,
  MemoryScreenWake,
  MemorySharing,
  MemoryStorage,
  MemoryTelemetry,
} from './fakes';
import {
  createMemoryBackupFiles,
  createMemoryErrorLog,
  createMemoryFeedback,
  createMemoryHaptics,
  createMemoryKeySound,
  createMemoryLifecycle,
  createMemoryLinks,
  createMemoryScreenWake,
  createMemorySharing,
  createMemoryStorage,
  createMemoryTelemetry,
} from './fakes';
import type { MemoryDatabase } from './memoryDatabase';
import { createMemoryDatabase } from './memoryDatabase';

/** The in-memory fakes a test app runs on, which a test arranges and reads. */
export interface TestPorts {
  readonly db: MemoryDatabase;
  readonly errorLog: MemoryErrorLog;
  readonly screen: MemoryScreenWake;
  readonly haptics: MemoryHaptics;
  readonly keySound: MemoryKeySound;
  readonly lifecycle: MemoryLifecycle;
  readonly links: MemoryLinks;
  readonly sharing: MemorySharing;
  readonly backupFiles: MemoryBackupFiles;
  readonly feedback: MemoryFeedback;
  /** Where mail to the team goes and where reviews are written; a test app starts with neither, a test sets them. */
  readonly feedbackSetup: { supportEmail: string | null; reviewPage: string | null };
  /** Where what the user agrees to send goes; a test app starts with no server, a test sets one. */
  readonly telemetrySetup: TelemetrySetup & { url: string | null };
  readonly transport: MemoryTelemetry;
  readonly storage: MemoryStorage;
}

/** A real store and real services over in-memory fakes. */
export interface TestApp extends TestPorts {
  readonly store: AppStore;
  readonly services: Services;
  /** The time the services read, in milliseconds; a test moves it by hand. */
  readonly clock: { nowMs: number };
  /** The chance the services draw, a number in [0, 1); a test sets it by hand. */
  readonly chance: { value: number };
  /** The phone's languages, most preferred first. */
  readonly phoneLanguages: readonly string[];
}

/** The day test apps start on: 21 September 2026 at noon, in the test runner's time zone. */
const TEST_DAY_MS = new Date(2026, 8, 21, 12).getTime();

/** How a test app starts. */
export interface TestAppOptions {
  /** What the database's meta table holds; by default, demo data already written. */
  readonly meta?: Record<string, string>;
  /** The clock's start; by default a fixed day, so dates read the same on every run. */
  readonly nowMs?: number;
  /** The demo data a first launch writes; none by default. */
  readonly demoData?: DemoDataSource;
  /** Whether the guided tour was already offered, which keeps its question off every screen; true by default. */
  readonly tourOffered?: boolean;
  /** The phone's languages, most preferred first; French by default. */
  readonly phoneLanguages?: readonly string[];
}

/** A test app whose store is empty and not ready: `services.app.start()` loads it, as on a phone. */
export function createTestApp({
  meta,
  nowMs = TEST_DAY_MS,
  demoData = null,
  phoneLanguages = ['fr'],
  tourOffered = true,
}: TestAppOptions = {}): TestApp {
  const store = createAppStore();
  const ports: TestPorts = {
    db: createMemoryDatabase(meta),
    errorLog: createMemoryErrorLog(),
    screen: createMemoryScreenWake(),
    haptics: createMemoryHaptics(),
    keySound: createMemoryKeySound(),
    lifecycle: createMemoryLifecycle(),
    links: createMemoryLinks(),
    sharing: createMemorySharing(),
    backupFiles: createMemoryBackupFiles(),
    feedback: createMemoryFeedback(),
    feedbackSetup: { supportEmail: null, reviewPage: null },
    telemetrySetup: {
      url: null,
      siteId: '3',
      build: { version: '1.0.0-test', update: 'embedded', system: 'android 36' },
      platform: 'android',
    },
    transport: createMemoryTelemetry(),
    storage: createMemoryStorage(),
  };
  // A screen test never starts the app, which is what loads the stored preferences into the store.
  const prefer = (key: PreferenceKey, value: string): void => {
    ports.storage.set(key, value);
    store.getState().setPreference(key, value);
  };
  if (tourOffered) prefer(TOUR_OFFERED.key, 'done');
  // The sheets' tests type a whole score at once in a text field, which the app's own pad has not.
  prefer(SCORE_KEYS.key, 'phone');
  const clock = { nowMs };
  const chance = { value: 0.5 };
  const services = createServices({
    ...ports,
    store,
    nowMs: () => clock.nowMs,
    random: () => chance.value,
    newId: ports.db.newId,
    demoData,
    version: '1.0.0-test',
  });

  return { ...ports, store, services, clock, chance, phoneLanguages };
}

let current: TestApp | undefined;

/** Replaces the app screens render with by a new one, ready and empty; called before each screen test. */
export function resetApp(options?: TestAppOptions): TestApp {
  current = createTestApp(options);
  current.store.getState().hydrate({ players: [], templates: [], games: [] });

  return current;
}

/** Replaces the app screens render with by one that has not started: its store is empty and not ready, as a phone at launch. */
export function resetAppBeforeStart(options?: TestAppOptions): TestApp {
  current = createTestApp(options);

  return current;
}

/** The app screens render with (src/test/render.tsx), built ready and empty on first use. */
export function testApp(): TestApp {
  return current ?? resetApp();
}
