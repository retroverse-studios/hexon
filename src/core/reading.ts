import words from './words.json';
import type { Line } from './ask';
import { mood, MOODS, voiced, type Voice } from './voices';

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

/** The link the cartridge's QR code carries: six lines, and whose words. The voices that the cartridge has not got are named after it. */
export const link = (lines: readonly Line[], voice: Voice) => lines.join('') + (MOODS.indexOf(mood(voice)) + 1) + (mood(voice) === voice ? '' : '-' + voice);
export function unlink(text: string): { lines: Line[]; voice: Voice } | null {
  const m = /^#?([6-9]{6})([1-3])(?:-([a-z]+))?$/.exec(text), voice = m && (m[3] ?? MOODS[Number(m[2]) - 1]!);
  if (!m || !voiced(voice)) return null;
  const lines = [...m[1]!].map(Number) as Line[];
  return link(lines, voice) === text.replace('#', '') ? { lines, voice } : null;
}
