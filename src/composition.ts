import { Platform } from 'react-native';
import { REVIEW_PAGES } from '@/domain/feedback/reviewPages';
import { SUPPORT_EMAIL } from '@/domain/feedback/supportEmail';
import { rybbitSiteOf } from '@/domain/telemetry/rybbitSite';
import { TELEMETRY_URL } from '@/domain/telemetry/telemetryUrl';
import { createBackupFiles } from '@/platform/backupFile';
import { createDatabase } from '@/platform/database';
import { displayVersion } from '@/platform/appVersion';
import { createErrorLog } from '@/platform/errorLog';
import { externalLinks } from '@/platform/externalLinks';
import { createHaptics } from '@/platform/haptics';
import { createKeySound } from '@/platform/keySound';
import { createFeedbackChannels } from '@/platform/feedback';
import { createKvStorage } from '@/platform/kvStorage';
import { installedBuild, updateChannel } from '@/platform/buildInfo';
import { createTelemetryTransport } from '@/platform/telemetryTransport';
import { createScreenWake } from '@/platform/screenWake';
import { createResultSharing } from '@/platform/shareResult';
import { onForeground } from '@/platform/foreground';
import { createSystemLocale } from '@/platform/systemLocale';
import type { Services } from '@/services/createServices';
import { createServices } from '@/services/createServices';
import type { AppStore } from '@/store/store';
import { createAppStore } from '@/store/store';
import { newId } from '@/lib/newId';
import type { LocaleStore } from '@/i18n/localeStore';
import { createLocaleStore, storedLocaleSetting } from '@/i18n/localeStore';
import type { ThemePreference } from '@/theme/themePreference';
import { storedThemePreference } from '@/theme/themePreference';

/**
 * The composition root (decision 0008): the only module that sees every layer. It wires the phone's
 * adapters, the store and the services once, when the root layout first imports it.
 */

const errorLog = createErrorLog();
// Before anything else runs, so an error while building the app is already in the log.
errorLog.install();

const storage = createKvStorage(errorLog);

/** The app's single store. */
export const store: AppStore = createAppStore();

/** The app's services over the phone's database, files, error log and screen. */
export const services: Services = createServices({
  store,
  // Migration steps after `SCHEMA`; empty until the first schema change.
  db: createDatabase(errorLog, []),
  errorLog,
  nowMs: Date.now,
  random: Math.random,
  newId,
  // Metro folds `__DEV__` before it collects requires, so a production bundle leaves the module out; a static import cannot.
  // oxlint-disable-next-line typescript/no-require-imports
  demoData: __DEV__ ? (require('@/services/app/seedData') as typeof import('@/services/app/seedData')).seedData : null,
  screen: createScreenWake(errorLog),
  haptics: createHaptics(errorLog),
  keySound: createKeySound(errorLog),
  lifecycle: { onForeground },
  links: externalLinks,
  sharing: createResultSharing(),
  backupFiles: createBackupFiles(errorLog),
  feedback: createFeedbackChannels(errorLog),
  feedbackSetup: {
    supportEmail: SUPPORT_EMAIL,
    reviewPage: Platform.select({ ...REVIEW_PAGES, default: null }),
  },
  telemetrySetup: {
    url: TELEMETRY_URL,
    siteId: rybbitSiteOf(updateChannel()),
    build: installedBuild(),
    platform: Platform.select({ ios: 'ios', default: 'android' }),
  },
  transport: createTelemetryTransport({ version: displayVersion() }),
  storage,
  version: displayVersion(),
});

/** The theme the user chose, kept with the other settings. */
export const themePreference: ThemePreference = storedThemePreference(storage);

/** The language the user chose, or the phone's, kept with the other settings. */
export const localeStore: LocaleStore = createLocaleStore({
  ...createSystemLocale(errorLog),
  ...storedLocaleSetting(storage),
});
