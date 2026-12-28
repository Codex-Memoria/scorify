/** The colour family of a verdict, which the sheet's hook decides and the theme draws. */
export type DealVerdictTone = 'plain' | 'muted' | 'success' | 'danger';

/** What a deal comes to, and how it reads: plain, still to complete, made, or refused. */
export interface DealVerdictView {
  readonly text: string;
  readonly tone: DealVerdictTone;
}
