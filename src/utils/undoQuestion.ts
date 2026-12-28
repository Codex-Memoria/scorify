import type { RoundWords } from '@/i18n/roundWords';

/** The words of the confirmation asked before the last round goes. */
export interface UndoQuestionText {
  readonly title: string;
  readonly body: string;
  readonly confirm: string;
}

/** The game's own question: « Annuler le dernier tour ? », in the words of its rounds, `played` of them in. */
export function roundUndoQuestion(words: Readonly<Pick<RoundWords, 'undoTitle' | 'undoBody' | 'undoConfirm'>>, played: number): UndoQuestionText {
  return { title: words.undoTitle, body: words.undoBody(played), confirm: words.undoConfirm };
}
