import { decodeQuickRules } from '@/domain/decode/decodeRules';
import { applicableRules } from '@/domain/game/applicableRules';
import type { Rules } from '@/domain/game/types';
import type { ErrorsService } from '@/services/errors/createErrorsService';
import type { KeyValueStorage } from '@/services/ports';
import { readStoredRecord } from '@/services/readStoredRecord';

/** The rules every quick game starts from, once the user chose their own (decision 0044). */
export interface QuickRulesService {
  /** The rules chosen, undefined until some are; damaged ones are logged and dropped. */
  load(): Rules | undefined;
  /** Makes `rules` those the next quick games start from. */
  save(rules: Readonly<Rules>): void;
}

/** What the quick rules service is built from. */
export interface QuickRulesServiceDeps {
  readonly storage: KeyValueStorage;
  readonly errors: Pick<ErrorsService, 'record'>;
}

const QUICK_RULES_KEY = 'quickRules';

/** Builds the quick rules service over the settings storage: a quick game has no saved game to keep its rules in. */
export function createQuickRulesService({ storage, errors }: QuickRulesServiceDeps): QuickRulesService {
  return {
    load: () => readStoredRecord({ storage, errors }, QUICK_RULES_KEY, 'Quick game rules', decodeQuickRules),
    save: (rules) => storage.set(QUICK_RULES_KEY, JSON.stringify(applicableRules(rules))),
  };
}
