import type { TestInstance } from 'test-renderer';
import { SCORIFY_SYMBOL } from '@/ui/brand/symbolGeometry';
import { hostChildren } from './hostElements';
import { required } from './required';

/** The fill of each shape of a drawn Scorify symbol by shape id, as the ARGB number react-native-svg hands to the native side. */
export function symbolFills(svg: TestInstance): ReadonlyMap<string, number> {
  const shapes = hostChildren(required(hostChildren(svg)[0], 'the symbol group'));
  const ids = [...SCORIFY_SYMBOL.paths, ...SCORIFY_SYMBOL.circles].map((shape) => shape.id);

  return new Map(ids.map((id, i) => [id, (required(shapes[i], `the shape ${id}`).props.fill as { payload: number }).payload]));
}
