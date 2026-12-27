import { describe, expect, it } from '@jest/globals';
import { readFileSync } from 'fs';
import { join } from 'path';
import ts from 'typescript';

/** Parameters that carry a name typed by the user: a player, a team or a game. */
const NAME_PARAMS = new Set(['name', 'names', 'who', 'team', 'winner', 'loser', 'taker', 'partner', 'game', 'players', 'side', 'a', 'b', 'rival']);

/**
 * The prepositions of each language: a typed name cannot be declined (Polish), so it goes in
 * apposition (« Citerne · Camille ») or is the subject. An entry ending in ’ is elided (« d’ »).
 * Spanish and Italian are left out, their « a » before a person being a marker, not a case ending.
 */
const PREPOSITIONS = {
  fr: 'à au aux de du des d’ pour avec contre derrière devant chez par sur sous entre sans vers après avant dans selon face envers depuis pendant près en',
  en: 'to for from with against behind before after by on under between without towards at of in over',
  de: 'von vom zu zur zum für mit gegen hinter vor bei beim nach auf unter zwischen ohne aus an am in um durch bis seit über',
  nl: 'aan van voor met tegen achter bij door op onder tussen zonder naar na uit in om over tot',
  pl: 'dla do od z ze u po na w we o przy za przez bez przeciw przeciwko nad pod między przed wobec',
  pt: 'a ao à de do da dos das d’ para com contra atrás por pelo pela sobre sob entre sem após em no na até desde',
} as const satisfies Record<string, string>;
type Locale = keyof typeof PREPOSITIONS;

/**
 * Accessible names read only by screen readers, where the name after the preposition is accepted;
 * Polish, the only language that declines it, gets no exemption.
 */
const ACCEPTED_ACCESSIBLE_NAMES = new Set(['round.minus', 'round.plus', 'round.scoreA11y']);

/** The dotted path of the dictionary keys around `node`: « round.minus ». */
function keyPathOf(node: ts.Node): string {
  const keys: string[] = [];
  for (let up = node; !ts.isSourceFile(up); up = up.parent) {
    if (ts.isPropertyAssignment(up) && ts.isIdentifier(up.name)) keys.unshift(up.name.text);
  }
  return keys.join('.');
}

/** A preposition closing the text that comes right before an interpolation. */
function endsWithPrepositionOf(locale: Locale): RegExp {
  const words = PREPOSITIONS[locale].split(' ').map((word) => (word.endsWith('’') ? word : `${word}(?:[ \\u00a0\\u202f]?:)?[ \\u00a0\\u202f]`));
  return new RegExp(`(?<![\\p{L}])(?:${words.join('|')})$`, 'iu');
}

/** Names of the parameters of `node` and of the functions around it that may hold a typed name; a number does not. */
function nameParamsAround(node: ts.Node): Set<string> {
  const names = new Set<string>();
  for (let up = node; !ts.isSourceFile(up); up = up.parent) {
    if (!ts.isArrowFunction(up)) continue;
    for (const param of up.parameters) {
      const text = ts.isIdentifier(param.name) ? param.name.text : '';
      if (NAME_PARAMS.has(text) && (param.type === undefined || param.type.kind === ts.SyntaxKind.StringKeyword)) names.add(text);
    }
  }
  return names;
}

/** Whether `expression` reads one of the parameters `names`, as in `${name || 'ce jeu'}`. */
function readsName(expression: ts.Node, names: ReadonlySet<string>): boolean {
  if (ts.isIdentifier(expression)) return names.has(expression.text);
  return ts.forEachChild(expression, (child) => readsName(child, names) || undefined) ?? false;
}

/** The templates of `code` that write a typed name right after a preposition of `locale`: « Retirer 5 à ${name} ». */
function nameAfterPreposition(locale: Locale, code: string): string[] {
  const source = ts.createSourceFile('texts.ts', code, ts.ScriptTarget.Latest, true);
  const afterPreposition = endsWithPrepositionOf(locale);
  const offenders: string[] = [];
  const walk = (node: ts.Node): void => {
    if (ts.isTemplateExpression(node) && !(locale !== 'pl' && ACCEPTED_ACCESSIBLE_NAMES.has(keyPathOf(node)))) {
      const names = nameParamsAround(node);
      let before = node.head.text;
      for (const span of node.templateSpans) {
        if (readsName(span.expression, names) && afterPreposition.test(before)) offenders.push(node.getText(source));
        before = span.literal.text;
      }
    }
    ts.forEachChild(node, walk);
  };
  walk(source);
  return offenders;
}

describe('dictionary texts', () => {
  it.each(Object.keys(PREPOSITIONS) as Locale[])('in %s never write a typed name right after a preposition', (locale) => {
    expect(nameAfterPreposition(locale, readFileSync(join(__dirname, '..', `${locale}.ts`), 'utf8'))).toEqual([]);
  });
});

describe('the typed name detector', () => {
  it('flags a name after a preposition, elided or not, and spares fixed words and names before the verb', () => {
    const code = [
      'const a = (name: string) => `Retirer 5 à ${name}`;',
      'const b = (who: string, km: number) => `Remettre à zéro de ${who} ${km}`;',
      'const c = (who: string) => `Corriger la volée d’${who}`;',
      'const d = (box: string) => `Points pour ${box}`;',
      'const e = (name: string) => `${name} gagne à ${1} points`;',
      'const f = (team: string) => `Capot ${team} à la fin`;',
      'const g = (count: number, who: number) => `Remettre à ${who}`;',
    ].join('\n');
    expect(nameAfterPreposition('fr', code)).toEqual(['`Retirer 5 à ${name}`', '`Remettre à zéro de ${who} ${km}`', '`Corriger la volée d’${who}`']);
  });

  it('flags an untyped parameter, as the other languages leave it to the dictionary type', () => {
    expect(nameAfterPreposition('en', 'const a = (step, name) => `Give ${step} to ${name}`;')).toEqual(['`Give ${step} to ${name}`']);
  });

  it('flags a name inside an expression, with a fallback for the empty name', () => {
    expect(nameAfterPreposition('fr', "const a = (name: string) => `Jouer à ${name || 'ce jeu'}`;")).toEqual(["`Jouer à ${name || 'ce jeu'}`"]);
  });

  it('spares the accepted accessible names outside Polish only, and no other key', () => {
    const accepted = 'const d = { round: { minus: (step: string, name: string) => `Retirer ${step} à ${name}` } };';
    const other = 'const d = { round: { gridA11y: (name: string) => `Retirer à ${name}` } };';
    expect(nameAfterPreposition('fr', accepted)).toEqual([]);
    expect(nameAfterPreposition('pl', accepted.replace('Retirer', 'Odejmij').replace('à', 'od'))).toHaveLength(1);
    expect(nameAfterPreposition('fr', other)).toHaveLength(1);
  });

  it('flags the rival of a title like any other typed name', () => {
    const code = [
      'const a = (name: string, value: number, rival: string) => `${name} devant ${rival}`;',
      'const b = (name: string, value: number, rival: string) => `${name} devance ${rival}`;',
    ].join('\n');

    expect(nameAfterPreposition('fr', code)).toEqual(['`${name} devant ${rival}`']);
  });

  it('spares a possessive, which has no preposition', () => {
    expect(nameAfterPreposition('en', 'const a = (who: string) => `${who}’s turn`;')).toEqual([]);
  });
});
