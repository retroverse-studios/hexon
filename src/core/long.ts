import type { Voice } from './reading';

/** The longer readings, written for this page. The cartridge's short ones are in words.json. */
export type Long = { now: string; next: string; lines: string[] };

/** Straight quotes in the files, printers' quotes on the page. */
const quotes = (t: string) => t.replace(/(^|[\s(])"/g, '$1“').replace(/"/g, '”').replace(/'/g, '’');

/** A file is 64 parts: a number, how things are, what it turns into, and a line for each of the six lines, lowest first. */
export function parse(text: string): Long[] {
  return text.trim().split(/^# /m).slice(1).map((part, k) => {
    const [number, now, next, ...lines] = part.trim().split('\n');
    if (Number(number) !== k + 1 || !now || !next?.startsWith('> ') || lines.length !== 6 || lines.some((l, i) => !l.startsWith(`${i + 1} `))) {
      throw new Error(`figure ${k + 1} is not written the right way`);
    }
    return { now: quotes(now), next: quotes(next.slice(2)), lines: lines.map((l) => quotes(l.slice(2))) };
  });
}

/** The first sentence, which is set large, and the rest. */
export function opening(text: string): [string, string] {
  const m = /^.*?[.!?]”?(?=\s|$)/.exec(text);
  return m ? [m[0], text.slice(m[0].length).trim()] : [text, ''];
}

const files: Record<Voice, () => Promise<{ default: string }>> = {
  warm: () => import('../../words/warm.txt?raw'),
  funny: () => import('../../words/funny.txt?raw'),
  serious: () => import('../../words/serious.txt?raw'),
};
export const load = (voice: Voice) => files[voice]().then((f) => parse(f.default));
