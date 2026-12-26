/** James Legge's own words, from The Yî King, 1882: his name for the figure, the figure, and its lines from the bottom up. */
export type Legge = { name: string; whole: string; lines: string[] };

/** Straight quotes in the file, printers' quotes on the page. */
const quotes = (t: string) => t.replace(/(^|[\s(])'/g, '$1‘').replace(/'/g, '’');

/** Figures 1 and 2 have a seventh line in the book, for when all six change. */
export function parse(text: string): Legge[] {
  return text.trim().split(/^# /m).slice(1).map((part, k) => {
    const [head, whole, ...lines] = part.trim().split('\n');
    const [, number, name] = /^(\d+) (.+)$/.exec(head ?? '') ?? [];
    if (Number(number) !== k + 1 || !name || !whole || lines.length !== (k < 2 ? 7 : 6) || lines.some((l, i) => !l.startsWith(`${i + 1} `))) {
      throw new Error(`Legge's figure ${k + 1} is not written the right way`);
    }
    return { name, whole: quotes(whole), lines: lines.map((l) => quotes(l.slice(2))) };
  });
}

export const loadLegge = () => import('../../words/legge.txt?raw').then((f) => parse(f.default));
