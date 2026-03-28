/**
 * Convert a raw muscle name (e.g. "Hip Flexors", "HipFlexors", "Quads")
 * to its common.json translation key (e.g. "hipFlexors", "quads").
 *
 * The muscles object in common.json uses camelCase keys.
 * Raw muscle names from exercises.ts can be PascalCase ("HipFlexors")
 * or multi-word ("Hip Flexors").
 */
export function muscleKey(raw: string): string {
  // Remove spaces, then lowercase the first char
  const noSpaces = raw.replace(/\s+/g, '');
  return noSpaces.charAt(0).toLowerCase() + noSpaces.slice(1);
}
