/** "CA" for Camille, "LÉ" for Léa, "JM" for Jean-Marc. */
export function initials(name: string): string {
  const parts = name
    .trim()
    .split(/[\s-]+/)
    .filter(Boolean);
  const [first, second] = parts;
  if (first !== undefined && second !== undefined) return (first.charAt(0) + second.charAt(0)).toUpperCase();
  return name.trim().slice(0, 2).toUpperCase();
}
