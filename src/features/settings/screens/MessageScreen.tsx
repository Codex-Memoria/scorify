import React from 'react';
import { MESSAGE_MAX_LENGTH } from '@/domain/feedback/teamMessage';
import { PageHero } from '@/features/settings/components/PageHero';
import { useMessageScreen } from '@/features/settings/hooks/useMessageScreen';
import { useT } from '@/i18n';
import { Button } from '@/ui/buttons/Button';
import { TextLink } from '@/ui/buttons/TextLink';
import { NoticeBanner } from '@/ui/feedback/NoticeBanner';
import { TextField } from '@/ui/forms/TextField';
import { Column } from '@/ui/layout/Column';
import { Footer } from '@/ui/layout/Footer';
import { Row } from '@/ui/layout/Row';
import { Screen } from '@/ui/layout/Screen';
import { Body } from '@/ui/typography/Body';

interface MessageFieldProps {
  readonly label: string;
  readonly text: string;
  readonly isLocked: boolean;
  readonly onWrite: (text: string) => void;
}

/** A message to the team: what to write, what goes with it, and the mail for whoever wants an answer. */
export default function MessageScreen(): React.JSX.Element {
  const { message: tr } = useT();
  const { kind, title, text, write, carriesBuild, canSend, isSending, send, mail, notice, back } = useMessageScreen();
  const footer = (
    <Footer>
      <Button label={isSending ? tr.sending : tr.send} disabled={!canSend || isSending} onPress={send} style={{ flex: 1 }} />
    </Footer>
  );

  return (
    <Screen scroll avoidKeyboard padding="xl" gap="lg" paddingBottom="xxxl" header={<PageHero title={title} onBack={back} />} footer={footer}>
      {notice ? <NoticeBanner {...notice} /> : null}
      <MessageField label={tr.prompts[kind]} text={text} isLocked={isSending} onWrite={write} />
      <Body size="small" muted tone="page">
        {carriesBuild ? `${tr.privacy} ${tr.withBuild}` : tr.privacy}
      </Body>
      {mail ? (
        <Row>
          <TextLink label={tr.mail} onPress={mail} tone="page" size="callout" weight="semi" />
        </Row>
      ) : null}
    </Screen>
  );
}

/** The text of the message under what it is asked for, with the room left in it. */
function MessageField({ label, text, isLocked, onWrite }: MessageFieldProps): React.JSX.Element {
  const tr = useT();

  return (
    <Column gap="sm">
      <Body size="callout" weight="semi" tone="page" aria-hidden>
        {label}
      </Body>
      <TextField
        variant="message"
        label={label}
        hint={tr.common.maxCharacters(MESSAGE_MAX_LENGTH)}
        value={text}
        onChangeText={onWrite}
        maxLength={MESSAGE_MAX_LENGTH}
        editable={!isLocked}
      />
      <Body size="footnote" muted tone="page" aria-hidden style={{ alignSelf: 'flex-end' }}>
        {`${tr.format.score(text.length)} / ${tr.format.score(MESSAGE_MAX_LENGTH)}`}
      </Body>
    </Column>
  );
}
