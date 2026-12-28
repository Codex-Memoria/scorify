import { decodeTrialLedger } from '@/domain/decode/decodeTrialLedger';
import type { TrialLedger } from '@/domain/tour/trialLedger';
import type { ErrorsService } from '@/services/errors/createErrorsService';
import type { KeyValueStorage } from '@/services/ports';
import { readStoredRecord } from '@/services/readStoredRecord';

/** The note the tour keeps of the trial game's records, which outlives the app being killed. */
export interface TrialLedgerStore {
  /** The ledger kept; a damaged one is logged and dropped, as nothing in it can be deleted. */
  read(): TrialLedger | undefined;
  /** Keeps the ledger, replacing the one before. */
  write(ledger: Readonly<TrialLedger>): void;
  /** Forgets the ledger, once the records it names are gone. */
  clear(): void;
}

/** What the ledger is kept with. */
export interface TrialLedgerStoreDeps {
  readonly storage: KeyValueStorage;
  readonly errors: Pick<ErrorsService, 'record'>;
}

/** Where the ledger is stored. */
const LEDGER_KEY = 'tourTrial';

/** Builds the ledger over the settings storage. */
export function createTrialLedgerStore({ storage, errors }: TrialLedgerStoreDeps): TrialLedgerStore {
  return {
    read: () => readStoredRecord({ storage, errors }, LEDGER_KEY, 'Trial ledger', decodeTrialLedger),
    write: (ledger) => storage.set(LEDGER_KEY, JSON.stringify(ledger)),
    clear: () => storage.remove(LEDGER_KEY),
  };
}
