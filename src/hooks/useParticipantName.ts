import type { NameOf } from '@/domain/game/participants';
import { useT } from '@/i18n';
import { useParticipantNamer } from '@/store/selectors';

/** A seat's display name, in the current language for a deleted player. */
export function useParticipantName(): NameOf {
  return useParticipantNamer(useT().common.deletedPlayer);
}
