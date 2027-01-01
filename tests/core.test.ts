import { describe, expect, it } from 'vitest';
import cases from './cases.json';
import { below, coins, dice, divide, ODDS, part, STALKS, stalks, type Line, type Roll } from '../src/core/ask';
import { link, read, unlink } from '../src/core/reading';
import words from '../src/core/words.json';
import { loadLegge, parse as parseLegge } from '../src/core/legge';
import { load, opening } from '../src/core/long';
import { mood, MOODS, parse as parseVoice, voiced, VOICES, type Voice } from '../src/core/voices';

/** Every way the stalks can part, followed to the end, with how likely each is. */
function exact(where: (n: number) => number[]) {
  const odds: Record<number, number> = { 6: 0, 7: 0, 8: 0, 9: 0 };
  const go = (n: number, turn: number, p: number) => {
    if (turn === 3) { odds[n / 4]! += p; return; }
    const spots = where(n);
    for (const s of spots) go(divide(n, s).remain, turn + 1, p / spots.length);
  };
  go(STALKS, 0, 1);
  return odds;
}
/** Everywhere part() can land, found by giving it every roll that matters. */
const landings = (n: number, at?: number) => Array.from({ length: at === undefined ? Math.floor((n - 8) / 4) * 4 : 4 }, (_, i) => part(n, at, () => i));

describe('the stalks', () => {
  it('have the old odds exactly', () => {
    const odds = exact((n) => landings(n));
    for (const l of [6, 7, 8, 9] as Line[]) expect(odds[l]).toBeCloseTo(ODDS.stalks[l] / 16, 12);
  });
  it('have the same odds wherever somebody parts them', () => {
    for (let at = 0; at <= 1.0001; at += 0.01) {
      const odds = exact((n) => landings(n, at));
      for (const l of [6, 7, 8, 9] as Line[]) expect(odds[l]).toBeCloseTo(ODDS.stalks[l] / 16, 12);
    }
  });
  it('lose five or nine the first time, and four or eight after that', () => {
    for (let i = 0; i < 2000; i++) {
      const { divisions: [a, b, c], line } = stalks([0, 1, undefined]);
      expect([5, 9]).toContain(a!.aside);
      expect([4, 8]).toContain(b!.aside);
      expect([4, 8]).toContain(c!.aside);
      expect(49 - a!.aside - b!.aside - c!.aside).toBe(line * 4);
    }
  });
});

describe('the coins', () => {
  it('have every way they can fall, and the right odds', () => {
    const seen: Record<number, number> = { 6: 0, 7: 0, 8: 0, 9: 0 };
    for (let n = 0; n < 8; n++) {
      let i = 0;
      seen[coins(() => (n >> i++) & 1).line]! += 1;
    }
    for (const l of [6, 7, 8, 9] as Line[]) expect(seen[l]).toBe(ODDS.coins[l] / 2);
  });
  it('fall evenly with the browser\'s own dice', () => {
    const n = 80_000;
    const seen: Record<number, number> = { 6: 0, 7: 0, 8: 0, 9: 0 };
    for (let i = 0; i < n; i++) seen[coins().line]! += 1;
    for (const l of [6, 7, 8, 9] as Line[]) expect(Math.abs(seen[l]! / n - ODDS.coins[l] / 16)).toBeLessThan(0.01);
  });
  it('throws away a roll that would favour the low numbers', () => {
    const rolls = [2 ** 32 - 1, 7];
    const roll: Roll = () => rolls.shift()!;
    expect(below(3, roll)).toBe(1);
    expect(dice()).toBeLessThan(2 ** 32);
  });
});

describe('a reading', () => {
  it('has 64 figures, all different, with words for everything', () => {
    expect(new Set(words.figures.map((f) => f.lines)).size).toBe(64);
    for (const f of words.figures) for (const v of Object.values(f.says)) {
      expect(v.lines).toHaveLength(6);
      for (const t of [v.now, v.next, ...v.lines]) expect(t.length).toBeGreaterThan(5);
    }
  });
  it('is the same as the cartridge\'s, 600 times', () => {
    for (const c of cases) {
      const back = unlink('#' + c.code)!;
      const r = read(back.lines), own = mood(back.voice);
      expect(own).toBe(back.voice);
      expect(link(back.lines, back.voice)).toBe(c.code);
      const same = (ours: string, theirs: unknown) => expect(ours.toUpperCase()).toBe(theirs);
      expect(r.now.number).toBe(c.number);
      same(r.now.name, c.name);
      same(r.now.says[own].now, c.now);
      expect(r.changing.map((i) => [i + 1, r.now.says[own].lines[i]!.toUpperCase()])).toEqual(c.lines);
      expect(r.next && [r.next.number, r.next.name.toUpperCase(), r.next.says[own].next.toUpperCase()]).toEqual(c.then);
    }
  });
  it('refuses a link that nobody could throw', () => {
    for (const bad of ['', '#', '#777777', '#7777774', '#5777771', '#77777771']) expect(unlink(bad)).toBeNull();
  });
});

describe('the longer readings', () => {
  for (const voice of ['warm', 'funny', 'serious'] as const) it(`are all there and all different, ${voice}`, async () => {
    const all = await load(voice);
    expect(all).toHaveLength(64);
    const every = all.flatMap((f) => [f.now, f.next, ...f.lines]);
    expect(new Set(every).size).toBe(64 * 8);
    for (const t of every) {
      expect(t).toMatch(/^[A-Z“].*[.!?]”?$/);
      expect(t).not.toMatch(/[—–"']|\s\s/);
      expect((t.match(/“/g) ?? []).length, t).toBe((t.match(/”/g) ?? []).length);
    }
    for (const f of all) {
      expect(f.now.length).toBeGreaterThan(150);
      const [first, rest] = opening(f.now);
      expect(first.length, first).toBeLessThan(110);
      expect(rest.length).toBeGreaterThan(80);
    }
  });
});

describe('the ten voices', () => {
  const ten = (Object.keys(VOICES) as Voice[]).filter((v) => mood(v) !== v), files = import.meta.glob<string>('../words/voices/*.txt', { query: '?raw', import: 'default', eager: true });
  it('have two lines of their own for every figure, and no two the same', () => {
    expect(ten).toHaveLength(10); expect(Object.keys(files)).toHaveLength(10);
    for (const v of ten) {
      const all = parseVoice(files[`../words/voices/${v}.txt`]!), every = all.flatMap((f) => [f.now, f.next]);
      expect(all).toHaveLength(64); expect(new Set(every).size, v).toBe(128);
      for (const t of every) { expect(t).toMatch(/^['A-Z].*[.!?"]$/); expect(t).not.toMatch(/[—–|]|\s\s/); expect(t.length, t).toBeLessThan(100); }
    }
  });
  it('open with it, and go on in the serious words', async () => {
    const serious = await load('serious');
    for (const v of ten) (await load(v)).forEach((f, i) => { const [first, rest] = opening(f.now); expect(first.length).toBeGreaterThan(9); expect(first).not.toMatch(/["']/); expect(rest).toBe(serious[i]!.now); expect(opening(f.next)[1]).toBe(serious[i]!.next); expect(f.lines).toEqual(serious[i]!.lines); });
  });
  it('have links of their own, and the cartridge’s are as they were', () => {
    MOODS.forEach((m, i) => expect(link([7, 7, 7, 7, 7, 9], m)).toBe(`777779${i + 1}`));
    for (const v of ten) { const t = link([6, 7, 8, 9, 7, 8], v); expect(t).toBe(`6789783-${v}`); expect(unlink('#' + t)).toEqual({ lines: [6, 7, 8, 9, 7, 8], voice: v }); }
    for (const bad of ['6789783-', '6789783-warm', '6789781-pirate', '6789783-toString', '6789783-nobody']) expect(unlink(bad), bad).toBeNull();
    for (const v of ['', 'toString', null, 3]) expect(voiced(v)).toBe(false);
  });
});

describe('the translation of 1882', () => {
  it('has every figure, and says of each line whether it is broken as the figure does', async () => {
    const all = await loadLegge();
    expect(all).toHaveLength(64);
    const nth = ['first', 'second', 'third', 'fourth', 'fifth', '(?:sixth|topmost)'];
    all.forEach((f, k) => {
      const lines = words.figures[k]!.lines;
      expect(f.lines).toHaveLength(k < 2 ? 7 : 6);
      for (let i = 0; i < 6; i++) {
        const said = new RegExp(`${nth[i]}(?: \\(or \\w+\\))? line, (un)?divided`, 'i').exec(f.lines[i]!);
        expect(said, `figure ${k + 1}, line ${i + 1}`).not.toBeNull();
        expect(!!said![1], `figure ${k + 1}, line ${i + 1}`).toBe(lines[i] === '1');
      }
    });
  });
  it('closes every bracket and quotation it opens', async () => {
    for (const f of await loadLegge()) for (const t of [f.whole, ...f.lines]) {
      const deep = [...t].reduce((d, c) => { const n = d + (c === '(' ? 1 : c === ')' ? -1 : 0); expect(n, t).toBeGreaterThanOrEqual(0); return n; }, 0);
      expect(deep, t).toBe(0);
      expect((t.match(/‘/g) ?? []).length, t).toBeLessThanOrEqual((t.match(/’/g) ?? []).length);
    }
  });
  it('is refused if a line is missing', () => { expect(() => parseLegge('# 1 Khien\nwords\n1 one\n2 two')).toThrow(); });
});
