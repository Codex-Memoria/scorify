import { useState } from 'react';
import { useRouter } from 'expo-router';
import { getCatalogGame } from '@/catalog/entries';
import { ownRulesOf } from '@/catalog/ownRules';
import type { EndOpening } from '@/domain/game/rulesAmendment';
import { amendedRules, amendmentIssue, endOnAmendment, rulesOpeningOf } from '@/domain/game/rulesAmendment';
import type { Game } from '@/domain/game/types';
import { endingNotice } from '@/features/play/utils/endingNotice';
import { useAction } from '@/hooks/useAction';
import { useParticipantName } from '@/hooks/useParticipantName';
import { useServices } from '@/hooks/useServices';
import { useT } from '@/i18n';
import { sameData } from '@/lib/equal';
import { useTemplate } from '@/store/selectors';
import type { NoticeContent } from '@/ui/feedback/NoticeBanner';
import type { ExpansionEdit } from '@/utils/expansionEdit';
import { expansionEditsOf } from '@/utils/expansionEdit';
import { lineUpIssueText } from '@/utils/lineUpIssueText';
import type { RulesEdit } from '@/utils/rulesEdit';
import { rulesEditOf } from '@/utils/rulesEdit';

/** The rules of a running game being changed, what saving them does, and leaving them as they were. */
export interface GameRulesModel {
  readonly edit: RulesEdit;
  readonly expansions: readonly ExpansionEdit[];
  /** Which ends alone can still change, once a round is played. */
  readonly end: EndOpening | undefined;
  /** Says that saving ends the game. */
  readonly ending: NoticeContent | undefined;
  readonly saveLabel: string;
  /** What keeps the seats from playing under these rules. */
  readonly saveReason: string | undefined;
  readonly isSaving: boolean;
  readonly save: () => void;
  readonly close: () => void;
}

/** The rules of `game` as a draft, saved at once or left (decision 0044). */
export function useGameRules(game: Readonly<Game>): GameRulesModel {
  const tr = useT();
  const router = useRouter();
  const name = useParticipantName();
  const { games, device } = useServices();
  const template = useTemplate(game.templateId);
  const entry = getCatalogGame(game.catalogId);
  // Kept from the opening: the save that ends the game closes its rules while the sheet still slides away.
  const [opening] = useState(() => rulesOpeningOf(game));
  const [rules, setRules] = useState(game.rulesSnapshot);
  const ending = endingNotice(tr, game, endOnAmendment(game, rules), name);
  const issue = amendmentIssue(game, rules);
  const close = (): void => router.back();
  const [save, isSaving] = useAction(
    async () => {
      if (!sameData(amendedRules(game, rules), game.rulesSnapshot)) {
        const saved = await games.changeRules(game.id, rules);
        if (saved.status === 'finished') device.haptics.success();
      }
      close();
    },
    { fallback: tr.errors.saveFailed }
  );

  return {
    edit: rulesEditOf(rules, ownRulesOf(template, entry) ?? game.rulesSnapshot, game.templateId !== null, setRules),
    expansions: opening.kind === 'all' ? expansionEditsOf(rules, entry?.expansions ?? [], setRules) : [],
    end: opening.kind === 'end' ? opening : undefined,
    ending,
    saveLabel: ending ? tr.gameRules.saveAndEnd : tr.common.save,
    saveReason: lineUpIssueText(tr, issue, rules),
    isSaving,
    save,
    close,
  };
}
