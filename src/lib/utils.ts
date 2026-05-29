/** Stima i minuti di lettura da un conteggio di parole (200 wpm). */
export function getReadingTime(wordCount: number): number {
  return Math.max(1, Math.ceil(wordCount / 200))
}

/** Rimuove tag HTML ed entità HTML, restituendo testo puro. */
export function stripHtml(html: string): string {
  return html
    .replace(/<[^>]*>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, ' ')
    .trim()
}
