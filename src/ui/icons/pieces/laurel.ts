import type { PieceShape } from '@/ui/icons/pieces/piece';
import { drawn, filled } from '@/ui/icons/pieces/piece';

/* The laurel wreath several games frame their points with. */

/** How far round each branch of a laurel its leaves grow, from its foot, in degrees. */
const LEAF_ANGLES = [22, 52, 82, 112, 140] as const;

/** How far a leaf leans away from its branch, in degrees. */
const LEAF_LEAN = 32;

/** The point at `distance` from (x, y) towards `degrees`, 0 being down and 90 to the right. */
function towards(x: number, y: number, degrees: number, distance: number): readonly [number, number] {
  const angle = (degrees * Math.PI) / 180;

  return [x + Math.sin(angle) * distance, y + Math.cos(angle) * distance];
}

/** A leaf growing from (x, y) towards `degrees`, 0 being down and 90 to the right, pointed at both ends. */
export function leaf(x: number, y: number, degrees: number, length: number): string {
  const tip = towards(x, y, degrees, length);
  const bulge = length * 0.62;

  return `M${x} ${y}Q${towards(x, y, degrees - 32, bulge).join(' ')} ${tip.join(' ')}Q${towards(x, y, degrees + 32, bulge).join(' ')} ${x} ${y}Z`;
}

/** A laurel wreath of `radius` centred on (x, y), open at the top: two branches of leaves in pairs. */
export function laurel(color: string, x: number, y: number, radius: number): PieceShape[] {
  const branches = ([1, -1] as const).map((side) => {
    const foot = towards(x, y, 0, radius);
    const end = towards(x, y, side * 140, radius);
    const leaves = LEAF_ANGLES.flatMap((degrees) => {
      const [stemX, stemY] = towards(x, y, side * degrees, radius);
      const along = side * (degrees + 90);

      return [leaf(stemX, stemY, along - side * LEAF_LEAN, radius * 0.66), leaf(stemX, stemY, along + side * LEAF_LEAN, radius * 0.56)];
    });

    return { leaves, stem: `M${foot.join(' ')}A${radius} ${radius} 0 0 ${side === 1 ? 0 : 1} ${end.join(' ')}` };
  });

  return [drawn(color, radius * 0.13, ...branches.map(({ stem }) => stem)), filled(color, ...branches.flatMap(({ leaves }) => leaves))];
}
