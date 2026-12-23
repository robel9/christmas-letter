/** Length as a person counts it: one emoji or Ethiopic letter is one character. */
export const countChars = (s: string) => Array.from(s).length;

export const clampChars = (s: string, max: number) => {
  const chars = Array.from(s);
  return chars.length > max ? chars.slice(0, max).join("") : s;
};

const ETHIOPIC = /[\u1200-\u139f\u2d80-\u2ddf\uab00-\uab2f]/;
export const hasEthiopic = (s: string) => ETHIOPIC.test(s);

/** Language tag for a piece of user text, so screen readers pick the right voice. */
export const textLang = (s: string): "am" | "en" => (hasEthiopic(s) ? "am" : "en");

/** Splits into characters as people see them; never breaks an accent or emoji apart. */
export function graphemes(s: string): string[] {
  if (typeof Intl !== "undefined" && "Segmenter" in Intl) {
    return Array.from(new Intl.Segmenter(undefined, { granularity: "grapheme" }).segment(s), (x) => x.segment);
  }
  return Array.from(s);
}

export const firstLetter = (s: string) => (graphemes(s.trim())[0] ?? "").toLocaleUpperCase();

/**
 * Words and the spaces between them, in order. The Ethiopic wordspace (፡) and
 * full stop (።) stay attached to the word before them, as they are written.
 */
export const tokenize = (line: string): string[] => line.match(/\s+|[^\s፡።]+[፡።]*|[፡።]+/g) ?? [];
