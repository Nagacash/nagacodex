/** LinkedIn Posts API commentary via Social SDK escapes `*`, so use Unicode bold for **highlights**. */
function toUnicodeBoldSegment(segment: string): string {
  let out = '';
  for (const ch of segment) {
    const code = ch.codePointAt(0)!;
    if (code >= 0x41 && code <= 0x5a) {
      out += String.fromCodePoint(0x1d400 + (code - 0x41));
    } else if (code >= 0x61 && code <= 0x7a) {
      out += String.fromCodePoint(0x1d41a + (code - 0x61));
    } else if (code >= 0x30 && code <= 0x39) {
      out += String.fromCodePoint(0x1d7ce + (code - 0x30));
    } else {
      out += ch;
    }
  }
  return out;
}

/** Turn `**phrase**` into Unicode bold for LinkedIn feed appearance. */
export function formatLinkedInCommentary(text: string): string {
  return text.replace(/\*\*([^*\n]+)\*\*/g, (_, inner: string) => toUnicodeBoldSegment(inner));
}
