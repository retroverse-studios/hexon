import { describe, expect, it } from 'vitest';
import { load } from '../src/core/long';
import { back, inside, KEY, merge, NOTE, pack, put, read, take } from '../src/core/shelf';
import ATARI from './atari.json?raw';

const box = (start: Record<string, string> = {}) => ({ m: start, getItem(k: string) { return this.m[k] ?? null; }, setItem(k: string, v: string) { this.m[k] = v; } });
const ONE = '8777672', TWO = '7778883';
// atari.json was made by the Atari page's own site/report/shelf.js

describe('the shelf', () => {
  it('saves, changes, deletes and puts back', () => {
    const b = box(), a = put(b, { id: null, code: ONE, asked: ' Beans? ', note: '' }), c = put(b, { id: null, code: TWO, asked: '', note: 'x' });
    expect(read(b).map((r) => r.id)).toEqual([c.id, a.id]);
    const d = put(b, { ...a, code: '8777671', note: 'They came up.' });
    expect(read(b)[1]).toEqual({ ...a, code: '8777671', asked: 'Beans?', note: 'They came up.' });
    expect(d.saved).toBe(a.saved);
    take(b, c.id);
    expect(read(b)).toHaveLength(1);
    back(b, c, 0);
    expect(read(b)[0]).toEqual(c);
  });
  it('says what a reading comes to', () => {
    expect(inside(TWO)).not.toContain('turning');
    expect(inside(ONE)).toMatch(/^[A-Z].*, turning into [a-z]/);
  });
  it('takes the readings in a file from the Atari page, and nothing twice', () => {
    const b = box();
    expect(merge(b, ATARI)).toEqual({ added: 2, had: 0, bad: 0 });
    expect(merge(b, ATARI)).toEqual({ added: 0, had: 2, bad: 0 });
    expect(read(b).map(({ code, asked, note }) => [code, asked, note])).toEqual([['7777773', '', ''], ['8777672', 'Shall I plant the beans now?', '']]);
  });
  it('writes a file that can be read without the page, and takes it back', async () => {
    const b = box(), other = box();
    put(b, { id: null, code: ONE, asked: 'Beans?', note: 'A “note”\nof two lines' });
    put(b, { id: null, code: TWO, asked: '', note: '' });
    const funny = await load('funny'), file = pack(read(b), { funny });
    const [short, long] = JSON.parse(file).reports;
    expect(long.report.changing.map((l: { line: number }) => l.line)).toEqual([5]);
    expect(funny.some((f) => f.now === long.report.now.says)).toBe(true);
    expect(short.report.now.says.length).toBeGreaterThan(10); // serious was not fetched, so the cartridge's words
    expect(short.report.next).toBeUndefined();
    expect(merge(other, file)).toEqual({ added: 2, had: 0, bad: 0 });
    expect(read(other)).toEqual(read(b));
  });
  it('puts a voice that the cartridge has not got beside the code in a file, and takes it back', async () => {
    const b = box(), other = box(); put(b, { id: null, code: '8777673-pirate', asked: 'Beans?', note: '' });
    const file = pack(read(b), { pirate: await load('pirate') }), [r] = JSON.parse(file).reports;
    expect([r.code, r.teller]).toEqual(['8777673', 'pirate']); expect(r.report.now.says).toContain('\n');
    merge(other, file); expect(read(other)).toEqual(read(b)); expect(pack(read(b), {})).toContain('"says"');
  });
  it('leaves out what is not a reading', () => {
    const b = box(), ok = { id: 'y', code: ONE, asked: 5, note: 'n'.repeat(NOTE + 9), saved: 'never', extra: '<b>' };
    const reports = [ok, null, 7, {}, { id: 5, code: ONE }, { id: '', code: ONE }, { id: 'a', code: '#' + ONE }, { id: 'b', code: '1234561' }, { id: 'c', code: ONE + '\n' }, { id: 'd', code: '8777674' }];
    expect(merge(b, JSON.stringify({ reports }))).toEqual({ added: 1, had: 0, bad: 9 });
    const [r] = read(b);
    expect(Object.keys(r!)).toEqual(['id', 'code', 'asked', 'note', 'saved']);
    expect([r!.asked, r!.note.length, isNaN(Date.parse(r!.saved))]).toEqual(['', NOTE, false]);
    for (const t of ['not a file', '{}', '[]', 'null']) expect(() => merge(b, t)).toThrow();
    expect(read(b)).toHaveLength(1);
  });
  it('is empty when the storage cannot be read', () => {
    expect(read(box({ [KEY]: 'broken{' }))).toEqual([]);
    expect(read(box({ [KEY]: '{"a":1}' }))).toEqual([]);
  });
});
