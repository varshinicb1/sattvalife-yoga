/**
 * Breaks one long block of copy into short paragraphs at sentence ends. The
 * words are untouched, so it works for copy edited in the admin app too.
 */
export function splitParagraphs(text: string, target = 240): string[] {
  const sentences = text.replace(/([.!?]["”’)]?)\s+(?=[A-Z“"])/g, '$1\n').split('\n')
  const out: string[] = []
  for (const sentence of sentences) {
    const last = out.at(-1)
    // A very short sentence never stands alone, even when it goes a little over
    if (last && (last.length + sentence.length <= target || sentence.length < 50)) out[out.length - 1] = `${last} ${sentence}`
    else out.push(sentence)
  }
  return out
}
