import type { ReportOrigin } from '@/domain/telemetry/errorReport';
import { rybbitBodyOf } from '@/domain/telemetry/rybbitBody';
import type { FeedbackKind } from './feedbackMail';
import { carriesBuild } from './feedbackMail';

/** A message to the team, written in the app. */
export interface TeamMessage {
  readonly kind: FeedbackKind;
  readonly text: string;
  readonly theme: string;
  readonly locale: string;
  /** The catalogue id of the game a message is about. */
  readonly game?: string | undefined;
}

/** The longest message: with what goes with it, it fits the 2,048 characters the server takes even when each is escaped once. */
export const MESSAGE_MAX_LENGTH = 800;

/** Half of a character written on two, as an emoji cut in the middle: the server would lose the whole message for it. */
const HALF_CHARACTER = /[\uD800-\uDFFF]/gu;

/**
 * The body that sends `message` under `messageId`, which nothing else carries: it is linked neither to the usage nor to another
 * message, and can be erased alone. A report on a bug or a game carries the build, as its mail does.
 */
export function teamMessageBodyOf({ kind, text, game, theme, locale }: TeamMessage, { siteId, build }: ReportOrigin, messageId: string): string {
  const properties = { kind, message: text.replace(HALF_CHARACTER, '').trim(), game, ...(carriesBuild(kind) && { ...build, theme, locale }) };

  return rybbitBodyOf({ type: 'custom_event', siteId, name: 'message', senderId: messageId, properties });
}
