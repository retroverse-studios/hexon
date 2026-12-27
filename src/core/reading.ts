import words from './words.json';
import type { Line } from './ask';

export type Voice = 'warm' | 'funny' | 'serious';
export type Figure = (typeof words.figures)[number];
export const FIGURES: readonly Figure[] = words.figures;

/** The figure these lines make now, and what it turns into. A solid line is a 1, and the lowest line comes first. */
const key = (lines: readonly Line[], after: boolean) =>
  lines.map((l) => (after ? l === 6 || l === 7 : l === 7 || l === 9) ? '1' : '0').join('');
const byLines = new Map(words.figures.map((f) => [f.lines, f]));

export type Reading = { now: Figure; next: Figure | null; changing: number[] };
export function read(lines: readonly Line[]): Reading {
  if (lines.length !== 6) throw new RangeError('a figure has six lines');
  const changing = lines.flatMap((l, i) => (l === 6 || l === 9 ? [i] : []));
  return { now: byLines.get(key(lines, false))!, next: changing.length ? byLines.get(key(lines, true))! : null, changing };
}

/** The link the cartridge's QR code carries: six lines, and whose words. */
const VOICES: Voice[] = ['warm', 'funny', 'serious'];
export const link = (lines: readonly Line[], voice: Voice) => lines.join('') + (VOICES.indexOf(voice) + 1);
export function unlink(text: string): { lines: Line[]; voice: Voice } | null {
  const m = /^#?([6-9]{6})([1-3])$/.exec(text);
  return m && { lines: [...m[1]!].map(Number) as Line[], voice: VOICES[Number(m[2]) - 1]! };
}
