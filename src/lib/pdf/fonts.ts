import "server-only";
import path from "node:path";
import { Font } from "@react-pdf/renderer";

/*
 * PDF fonts — so names print exactly as customers type them:
 * English, Tamil, other scripts, symbols (★ ♥ ✓ © ™ ₹ …) and emojis.
 *
 * Noto Sans comes from the @fontsource packages (local files, no network). Each file covers
 * one script, so they are registered as separate families and listed as a fallback chain:
 * react-pdf uses the first family that has each character.
 * Emojis are drawn as Twemoji images (colour, same on every device).
 *
 * These files only exist on the server; next.config.ts → outputFileTracingIncludes ships them
 * with the PDF route on Vercel. (The website itself still uses the system font stack only.)
 */

const dir = (pkg: string) => path.join(process.cwd(), "node_modules", "@fontsource", pkg, "files");

type Face = { family: string; pkg: string; file: string; bold: boolean };

const FACES: Face[] = [
  { family: "SK-Latin", pkg: "noto-sans", file: "noto-sans-latin", bold: true },
  { family: "SK-LatinExt", pkg: "noto-sans", file: "noto-sans-latin-ext", bold: true },
  { family: "SK-Tamil", pkg: "noto-sans-tamil", file: "noto-sans-tamil-tamil", bold: true },
  { family: "SK-Devanagari", pkg: "noto-sans", file: "noto-sans-devanagari", bold: true },
  { family: "SK-Greek", pkg: "noto-sans", file: "noto-sans-greek", bold: true },
  { family: "SK-Cyrillic", pkg: "noto-sans", file: "noto-sans-cyrillic", bold: true },
  { family: "SK-Symbols", pkg: "noto-sans-symbols", file: "noto-sans-symbols-symbols", bold: true },
  { family: "SK-Symbols2", pkg: "noto-sans-symbols-2", file: "noto-sans-symbols-2-symbols", bold: false },
  { family: "SK-Math", pkg: "noto-sans-symbols-2", file: "noto-sans-symbols-2-math", bold: false },
];

/** Use as `fontFamily` everywhere in the PDF. Bold = `fontWeight: 700`. */
export const PDF_FONT = FACES.map((f) => f.family);

let registered = false;

export function registerPdfFonts() {
  if (registered) return;
  registered = true;

  for (const f of FACES) {
    Font.register({
      family: f.family,
      fonts: [
        { src: path.join(dir(f.pkg), `${f.file}-400-normal.woff`), fontWeight: 400 },
        ...(f.bold ? [{ src: path.join(dir(f.pkg), `${f.file}-700-normal.woff`), fontWeight: 700 }] : []),
      ],
    });
  }

  // Colour emoji images (Twemoji, maintained fork) — fetched once per emoji and cached.
  Font.registerEmojiSource({ format: "png", url: "https://cdn.jsdelivr.net/gh/jdecked/twemoji@15.1.0/assets/72x72/" });

  // Never split names or words with hyphens across lines.
  Font.registerHyphenationCallback((word) => [word]);
}
