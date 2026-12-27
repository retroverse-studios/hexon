import { describe, expect, it } from 'vitest';
import { half, HALVES, placeOf, withHalves } from '../src/core/figures';
import { FIGURES } from '../src/core/reading';

describe('the 64 figures', () => {
  it('are made of the halves they say, and each pair of halves makes one', () => {
    for (const f of FIGURES) expect(half(f.below).lines + half(f.above).lines, f.name).toBe(f.lines);
    for (const a of HALVES) for (const b of HALVES) expect(withHalves(a.name, b.name)).toHaveLength(1);
    expect(withHalves('', '')).toHaveLength(64);
    expect(withHalves('Fire', '')).toHaveLength(8);
  });
  it('have a Chinese name each, one character for each syllable', () => {
    expect(new Set(FIGURES.map((f) => f.hanzi)).size).toBe(64);
    for (const f of FIGURES) expect(f.hanzi, f.name).toMatch(new RegExp(`^\\p{Script=Han}{${f.chinese.split(' ').length}}$`, 'u'));
  });
  it('that are a half twice over have its name', () => {
    for (const h of HALVES) expect(withHalves(h.name, h.name)[0]!.hanzi).toBe(h.hanzi);
  });
  it('have links, and nothing else has', () => {
    expect([placeOf('#figures'), placeOf('#figure-1'), placeOf('#figure-64')]).toEqual(['all', 1, 64]);
    for (const t of ['', '#', '#figure-0', '#figure-65', '#figure-07', '#figure-1x', '#8777672', '#figure-']) expect(placeOf(t), t).toBeNull();
  });
});
