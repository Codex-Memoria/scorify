import type { Preference } from '@/domain/preferences';
import { CONSENT_QUESTION, SEND_ERRORS, SEND_USAGE } from '@/domain/preferences';
import type { Seniority } from '@/domain/telemetry/usageEvent';
import { seniorityOf } from '@/domain/telemetry/usageEvent';
import type { PreferencesService } from '@/services/preferences/createPreferencesService';
import type { AppStore } from '@/store/store';
import type { ErrorReporter } from './createErrorReporter';
import type { UsageReporter } from './createUsageReporter';
import type { TelemetrySetup } from './telemetrySetup';

/** What the user may agree to send: the technical errors, or the usage statistics. */
export type TelemetryPurpose = 'errors' | 'usage';

/** What the user agrees to send, each purpose on its own (decision 0048). */
export interface TelemetryService {
  /** Whether there is a server to send to; until then neither the question nor the switches show. */
  isOffered(): boolean;
  /** Takes the answer to the question for every purpose; the question is never asked again, and the home says the answer was noted. */
  answer(isAccepted: boolean): void;
  /** Allows or stops one purpose from the settings, which also answers the question. */
  allow(purpose: TelemetryPurpose, isAllowed: boolean): void;
  /** Tells that the app was opened, once its data is in the store, which says how long the user has had it. */
  reportOpening(): void;
  /** Takes down the home's note that the answer was taken. */
  closeNote(): void;
}

/** What the telemetry service is built from. */
export interface TelemetryServiceDeps {
  readonly telemetrySetup: Pick<TelemetrySetup, 'url'>;
  readonly preferences: Pick<PreferencesService, 'set'>;
  readonly errorReporter: Pick<ErrorReporter, 'forget'>;
  readonly usage: Pick<UsageReporter, 'report'>;
  readonly store: AppStore;
  readonly nowMs: () => number;
  /** The version shown to people. */
  readonly version: string;
}

const PREFERENCE_OF: Readonly<Record<TelemetryPurpose, Preference<'on' | 'off'>>> = { errors: SEND_ERRORS, usage: SEND_USAGE };

/** Builds the telemetry service, which keeps the user's consent with the other preferences. */
export function createTelemetryService({
  telemetrySetup,
  preferences,
  errorReporter,
  usage,
  store,
  nowMs,
  version,
}: TelemetryServiceDeps): TelemetryService {
  const seniority = (): Seniority => seniorityOf(store.getState(), nowMs());

  const keepAnswer = (purpose: TelemetryPurpose, isAllowed: boolean): void => {
    preferences.set(PREFERENCE_OF[purpose].key, isAllowed ? 'on' : 'off');
    preferences.set(CONSENT_QUESTION.key, 'done');
    if (purpose === 'errors' && !isAllowed) errorReporter.forget();
  };

  return {
    isOffered: () => telemetrySetup.url !== null,
    allow: (purpose, isAllowed) => {
      keepAnswer(purpose, isAllowed);
      if (purpose === 'usage' && isAllowed) usage.report({ name: 'usage_allowed', seniority: seniority(), from: 'settings' });
    },
    answer: (isAccepted) => {
      keepAnswer('errors', isAccepted);
      keepAnswer('usage', isAccepted);
      if (isAccepted) usage.report({ name: 'usage_allowed', seniority: seniority(), from: 'question' });
      store.getState().setConsentNoted(true);
    },
    reportOpening: () => usage.report({ name: 'app_open', seniority: seniority(), version }),
    closeNote: () => store.getState().setConsentNoted(false),
  };
}
