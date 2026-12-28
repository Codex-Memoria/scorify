import type { GameTemplate, Rules } from './types';

/** A saved game's rules, without its identity. */
export function templateRules(t: GameTemplate): Rules {
  const { id: _id, name: _name, createdAt: _createdAt, catalogId: _catalogId, ...rules } = t;
  return rules;
}
