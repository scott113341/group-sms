// Every character that can be sent in a GSM-7 encoded text. A single character outside of this set causes the whole
// message to be sent as UCS-2, which fits less than half as many characters in each segment.
// The last line is the extension table, whose characters count as two.
const GSM7_CHARACTERS = new Set(
  "@£$¥èéùìòÇ\nØø\rÅåΔ_ΦΓΛΩΠΨΣΘΞÆæßÉ" +
    " !\"#¤%&'()*+,-./0123456789:;<=>?" +
    "¡ABCDEFGHIJKLMNOPQRSTUVWXYZÄÖÑÜ§" +
    "¿abcdefghijklmnopqrstuvwxyzäöñüà" +
    "\f^{}\\[~]|€",
);

// Replacements for common characters that Unicode normalization doesn't reduce to GSM-7 characters
const REPLACEMENTS: Record<string, string> = {
  "\t": " ",
  "`": "'",
  "‘": "'",
  "’": "'",
  "‚": "'",
  "‛": "'",
  "′": "'",
  "“": '"',
  "”": '"',
  "„": '"',
  "‟": '"',
  "«": '"',
  "»": '"',
  "‐": "-",
  "‒": "-",
  "–": "-",
  "—": "-",
  "―": "-",
  "−": "-",
  "⁄": "/",
  "•": "*",
  "·": "*",
  "→": "->",
  "←": "<-",
  "°": " deg",
  ł: "l",
  Ł: "L",
  đ: "d",
  Đ: "D",
  ð: "d",
  Ð: "D",
  þ: "th",
  Þ: "Th",
  œ: "oe",
  Œ: "OE",
  ı: "i",
};

const segmenter = new Intl.Segmenter("en", { granularity: "grapheme" });

// Converts text to only contain GSM-7 characters. Uses the closest equivalent where there is one (ł -> l), and
// otherwise "?". Works on graphemes, so that an emoji made up of multiple code points becomes a single "?".
export function toGsm7(text: string): string {
  // Keep mixed numbers readable: 1½ -> 1 1/2, instead of 11/2
  const separated = text.normalize("NFC").replace(/(\d)(?=[¼½¾⅐-⅞])/g, "$1 ");

  return Array.from(segmenter.segment(separated), ({ segment }) =>
    convertGrapheme(segment),
  ).join("");
}

function convertGrapheme(grapheme: string): string {
  if (isGsm7(grapheme)) return grapheme;

  // Remove accents and invisible characters, such as zero-width spaces
  const visible = grapheme.normalize("NFKD").replace(/[\p{M}\p{Cf}]/gu, "");
  if (visible === "") return "";

  const converted = Array.from(visible, (c) => REPLACEMENTS[c] ?? c).join("");
  return isGsm7(converted) ? converted : "?";
}

function isGsm7(text: string): boolean {
  return Array.from(text).every((c) => GSM7_CHARACTERS.has(c));
}
