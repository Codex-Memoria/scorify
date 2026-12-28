import { useState } from 'react';
import { carriesBuild } from '@/domain/feedback/feedbackMail';
import { MESSAGE_MAX_LENGTH } from '@/domain/feedback/teamMessage';
import { useGoBack } from '@/features/settings/hooks/useGoBack';
import type { MessageRequest } from '@/features/settings/utils/messageRequest';
import { messageRequestOf } from '@/features/settings/utils/messageRequest';
import { useAction } from '@/hooks/useAction';
import { useMailTeam } from '@/hooks/useMailTeam';
import { useRouteParam } from '@/hooks/useRouteParam';
import { useServices } from '@/hooks/useServices';
import { useI18n } from '@/i18n';
import { useTheme } from '@/theme/ThemeProvider';
import type { NoticeContent } from '@/ui/feedback/NoticeBanner';

/** The message being written, and what became of the last one. */
export interface MessageScreenModel extends Pick<MessageRequest, 'kind' | 'title'> {
  readonly text: string;
  readonly write: (text: string) => void;
  /** Whether the build and the look of the app go with it, which the page says. */
  readonly carriesBuild: boolean;
  readonly canSend: boolean;
  readonly isSending: boolean;
  /** Sends it; the text stays when the server did not take it. */
  readonly send: () => void;
  /** Opens the mail app on the same text, for whoever wants an answer; undefined without an address. */
  readonly mail: (() => void) | undefined;
  readonly notice: NoticeContent | undefined;
  readonly back: () => void;
}

/** The message page of the route: its `kind`, the `game` it is about, and the `text` it opens on. */
export function useMessageScreen(): MessageScreenModel {
  const { tr, locale } = useI18n();
  const { id: theme } = useTheme();
  const { feedback } = useServices();
  const back = useGoBack();
  const { kind, game, title, subject } = messageRequestOf({ kind: useRouteParam('kind'), game: useRouteParam('game') }, { tr, locale });
  const opening = useRouteParam('text') ?? '';
  const [text, setText] = useState(opening.slice(0, MESSAGE_MAX_LENGTH));
  const [notice, setNotice] = useState<NoticeContent | undefined>();
  const mailTeam = useMailTeam((address) => setNotice({ kind: 'info', title: tr.feedback.noMailTitle, message: tr.feedback.noMailBody(address) }));
  const [send, isSending] = useAction(async () => {
    setNotice(undefined);
    const delivery = await feedback.sendMessage({ kind, text, theme, locale, game });
    if (delivery === 'notTaken') {
      setNotice({ kind: 'warning', message: tr.message.notSent });
      return;
    }
    setText('');
    setNotice({ kind: 'success', title: tr.message.sentTitle, message: tr.message.sent });
  });
  const [mail] = useAction(() => mailTeam({ kind, subject, intro: text, ...(game === undefined ? {} : { game }) }));

  return {
    kind,
    title,
    text,
    write: setText,
    carriesBuild: carriesBuild(kind),
    canSend: text.trim() !== '',
    isSending,
    send,
    mail: feedback.supportEmail() === null ? undefined : () => mail(),
    notice,
    back,
  };
}
