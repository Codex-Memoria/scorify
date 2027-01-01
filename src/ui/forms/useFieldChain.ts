import type { RefCallback } from 'react';
import { useRef } from 'react';

/** What a chain reaches a field by. */
export interface FocusableField {
  readonly focus: () => void;
  readonly blur: () => void;
}

/** What one field of a chain takes: the input it is reached by, and what its return key says and does. */
export interface ChainedField {
  readonly ref: RefCallback<FocusableField>;
  readonly returnKeyType: 'next' | 'done';
  readonly submitBehavior: 'submit';
  readonly onSubmitEditing: () => void;
}

/**
 * The return key of fields typed one after the other, in the order of `keys`: « next » moves the focus to the following
 * field, the last one's « done » closes the keyboard. Every field keeps `submit`: the default blurs first and the keyboard flickers.
 */
export function useFieldChain(keys: readonly string[]): ReadonlyMap<string, ChainedField> {
  const inputs = useRef(new Map<string, FocusableField>());
  return new Map(
    keys.map((key, index) => {
      const nextKey = keys[index + 1];
      const field: ChainedField = {
        ref: (input) => {
          if (!input) return undefined;
          inputs.current.set(key, input);
          return () => {
            inputs.current.delete(key);
          };
        },
        returnKeyType: nextKey === undefined ? 'done' : 'next',
        submitBehavior: 'submit',
        onSubmitEditing: () => {
          if (nextKey === undefined) inputs.current.get(key)?.blur();
          else inputs.current.get(nextKey)?.focus();
        },
      };
      return [key, field];
    })
  );
}
