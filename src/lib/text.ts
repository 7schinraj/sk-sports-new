/**
 * Title Case for names, keeping everything the customer typed:
 * emojis, symbols, Tamil and other scripts pass through untouched.
 *
 *   "bala KUMAR"      → "Bala Kumar"
 *   "k.s. ravi"       → "K.S. Ravi"
 *   "mary-jane o'neil"→ "Mary-Jane O'Neil"
 *   "ravi's 11"       → "Ravi's 11"
 *   "siva 🔥🏏"       → "Siva 🔥🏏"
 *   "தமிழ் tigers ★"  → "தமிழ் Tigers ★"
 *
 * Also drops invisible control characters and collapses repeated spaces.
 * (Zero-width joiners stay: emojis like 👨‍👩‍👧 need them.)
 */
export function toTitleCase(input: string): string {
  return (
    input
      // control characters (tabs, newlines, etc.) → space; keeps ZWJ/variation selectors
      .replace(/\p{Cc}/gu, " ")
      .replace(/\s+/g, " ")
      .trim()
      .toLocaleLowerCase("en-IN")
      // first letter of every word, and after - . / ( & + _ "
      .replace(/(^|[\s\-‐–./(&+_"“])(\p{Ll})/gu, (_, sep: string, ch: string) => sep + ch.toLocaleUpperCase("en-IN"))
      // O'Neil, D'Souza: one letter, apostrophe, then a name
      .replace(/(^|\s)(\p{Lu})(['’])(\p{Ll})/gu, (_, sp: string, a: string, ap: string, b: string) => sp + a + ap + b.toLocaleUpperCase("en-IN"))
  );
}
