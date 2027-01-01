/** A key of the app's own number keys: a digit, the language's decimal sign, the change of sign, or erasing. */
export type NumberKey = '0' | '1' | '2' | '3' | '4' | '5' | '6' | '7' | '8' | '9' | DecimalKey | 'sign' | 'erase';

/** The decimal signs the languages write. */
export type DecimalKey = ',' | '.';

/**
 * What the next digit replaces in a field, and erasing clears: the whole number it was reached with, that number but the sign just given it, or nothing once
 * typing has begun.
 */
export type Replaced = 'number' | 'digits' | 'nothing';

/** Either minus: the hyphen a keyboard types, or the sign the scores are written with. */
const MINUS = /^[-−]/;
/** A zero alone, signed or not, which a digit takes the place of. */
const LONE_ZERO = /^([-−]?)0$/;

/** What a number field holds once `key` is pressed, always at its end: these keys move no cursor. */
export function textAfterKey(text: string, key: NumberKey, replaced: Replaced): string {
  if (key === 'sign') return withOtherSign(text);
  if (key === 'erase') return replaced === 'number' ? '' : text.slice(0, -1);
  const kept = keptOf(text, replaced);
  if (key === ',' || key === '.') return /[,.]/.test(kept) ? kept : `${kept}${key}`;

  return `${kept.replace(LONE_ZERO, '$1')}${key}`;
}

/** What the digit after `key` replaces: giving a number its sign does not begin another one. */
export function replacedAfterKey(key: NumberKey, replaced: Replaced): Replaced {
  return key === 'sign' && replaced !== 'nothing' ? 'digits' : 'nothing';
}

function keptOf(text: string, replaced: Replaced): string {
  if (replaced === 'nothing') return text;

  return replaced === 'digits' ? (MINUS.exec(text)?.[0] ?? '') : '';
}

/** A lone zero gives way to the minus, as an empty field does, so that « ± » then « 4 » reads −4. */
function withOtherSign(text: string): string {
  if (MINUS.test(text)) return text.slice(1);

  return text === '0' ? '-' : `-${text}`;
}
