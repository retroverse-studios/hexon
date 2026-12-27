import { FIGURES, type Figure } from './reading';

/** The eight halves: three lines each, the lowest first, with the sign and the character they have in Chinese. */
export const HALVES = [
  { name: 'Heaven', lines: '111', sign: '☰', hanzi: '乾' }, { name: 'Lake', lines: '110', sign: '☱', hanzi: '兌' },
  { name: 'Fire', lines: '101', sign: '☲', hanzi: '離' }, { name: 'Thunder', lines: '100', sign: '☳', hanzi: '震' },
  { name: 'Wind', lines: '011', sign: '☴', hanzi: '巽' }, { name: 'Water', lines: '010', sign: '☵', hanzi: '坎' },
  { name: 'Mountain', lines: '001', sign: '☶', hanzi: '艮' }, { name: 'Earth', lines: '000', sign: '☷', hanzi: '坤' },
] as const;
export const half = (name: string) => HALVES.find((h) => h.name === name)!;

/** The figures with these halves. An empty one means any. */
export const withHalves = (above: string, below: string): Figure[] =>
  FIGURES.filter((f) => (!above || f.above === above) && (!below || f.below === below));

/** Where a link goes: all of them, one of them, or null when it is something else. */
export function placeOf(hash: string): 'all' | number | null {
  if (hash === '#figures') return 'all';
  const n = Number(/^#figure-([1-9]\d?)$/.exec(hash)?.[1]);
  return n >= 1 && n <= 64 ? n : null;
}
