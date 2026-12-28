import { useEffect, useState } from 'react';
import { useRouter } from 'expo-router';
import { findAdded, getCatalogGame } from '@/catalog/entries';
import { guideText } from '@/catalog/guides';
import { toTemplateId } from '@/domain/game/ids';
import { useAction } from '@/hooks/useAction';
import { useSendFeedback } from '@/hooks/useSendFeedback';
import { useServices } from '@/hooks/useServices';
import { useI18n } from '@/i18n';
import type { NoticeContent } from '@/ui/feedback/NoticeBanner';
import { useTemplate, useTemplates } from '@/store/selectors';
import type { GameGuide } from '@/features/library/utils/gameGuide';
import { catalogueGuide, madeGameGuide } from '@/features/library/utils/gameGuide';
import { useRouteParam } from '@/hooks/useRouteParam';

/** The guide of the game in the route, and what its buttons do. */
export interface GameGuideScreenState {
  /** Undefined when the route names a game the catalogue does not have, or a game made by hand that was deleted. */
  readonly guide: GameGuide | undefined;
  /** Opened from a running game: the guide only shows the rules, with no way to play or to change them. */
  readonly rulesOnly: boolean;
  /** Opens the new game screen with the game; a catalogue game's template is created when that game starts. */
  readonly play: () => void;
  /** Opens the editor on the game's template, or on a catalogue game's default rules while it has none. */
  readonly editRules: () => void;
  readonly openUrl: (url: string) => void;
  /** Mails the team about the catalogue game shown; undefined without a game or an address. */
  readonly sendFeedback: (() => void) | undefined;
  /** The team's address, once no mail app took the message. */
  readonly feedbackNotice: NoticeContent | undefined;
  readonly close: () => void;
}

/**
 * The game of the route, a catalogue game by its `catalogId` or a game made by hand by its `templateId`,
 * with its text in the language and its rules (decisions 0007, 0021).
 */
export function useGameGuideScreen(): GameGuideScreenState {
  const { tr, locale } = useI18n();
  const router = useRouter();
  const rulesOnly = useRouteParam('rulesOnly') === '1';
  const templateId = useRouteParam('templateId');
  const madeGame = useTemplate(templateId === undefined ? undefined : toTemplateId(templateId));
  const game = getCatalogGame(useRouteParam('catalogId'));
  const templates = useTemplates();
  const { device, feedback, usage } = useServices();
  const [feedbackNotice, setFeedbackNotice] = useState<NoticeContent | undefined>();
  const send = useSendFeedback((address) =>
    setFeedbackNotice({ kind: 'info', title: tr.feedback.noMailTitle, message: tr.feedback.noMailBody(address) })
  );
  const [openUrl] = useAction((url: string) => device.links.open(url));
  const [sendFeedback] = useAction(async () => {
    if (!game) return;
    setFeedbackNotice(undefined);
    const subject = tr.guide.feedbackSubject(guideText(game, locale).name);
    await send({ kind: 'game', subject, intro: tr.guide.feedbackBody, game: game.id });
  });
  const guideOf = game?.id;
  useEffect(() => {
    if (guideOf !== undefined) usage.report({ name: 'guide_opened', game: guideOf, from: rulesOnly ? 'game' : 'library' });
  }, [usage, guideOf, rulesOnly]);
  const template = madeGame ?? (game && findAdded(game, templates));
  const toPlay = madeGame ? { templateId: madeGame.id } : game && { catalogId: game.id };
  const toEdit = template ? { id: template.id } : game && { id: 'new', catalogId: game.id };
  return {
    guide: madeGame ? madeGameGuide(madeGame, tr) : game && catalogueGuide(game, tr, locale),
    rulesOnly,
    play: () => {
      if (!toPlay) return;
      if (game) usage.report({ name: 'guide_played', game: game.id });
      router.replace({ pathname: '/game/new', params: toPlay });
    },
    editRules: () => {
      if (toEdit) router.push({ pathname: '/games/[id]', params: toEdit });
    },
    openUrl,
    sendFeedback: game && feedback.supportEmail() !== null ? () => sendFeedback() : undefined,
    feedbackNotice,
    close: () => router.back(),
  };
}
