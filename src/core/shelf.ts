/**
 * The saved readings. They are kept in this browser's own storage and nowhere
 * else. One is the code in its link, the question and a note: the words are looked
 * up again each time. A file of them has the words written out too, so that it
 * can be read without this page. The Atari cartridge's page makes the same kind
 * of file, so its readings can be loaded here, and these there.
 */
import type { Long } from './long';
import { link, read as figures, unlink } from './reading';
import { mood, voiced, type Voice } from './voices';

export interface Saved { id: string; code: string; asked: string; note: string; saved: string }
export type Box = Pick<Storage, 'getItem' | 'setItem'>;
export const KEY = 'hexon-readings', ASKED = 140, NOTE = 4000;

const text = (v: unknown, most: number) => (typeof v === 'string' ? v.trim().slice(0, most) : '');
/** Anything might be in a file, or in the storage: keep only what is a reading. */
function clean(v: unknown): Saved | null {
  const r = v as Record<string, unknown> | null;
  if (!r || typeof r !== 'object' || typeof r['id'] !== 'string' || !r['id'] || typeof r['code'] !== 'string' || !/^\d{7}(-[a-z]+)?$/.test(r['code']) || !unlink(r['code'])) return null;
  // In a file, a voice that the cartridge has not got is beside the code, so that the cartridge's page can read the code.
  const told = voiced(r['teller']) && /^\d{7}$/.test(r['code']) ? link(unlink(r['code'])!.lines, r['teller']) : r['code'];
  const at = typeof r['saved'] === 'string' ? Date.parse(r['saved']) : NaN;
  return { id: r['id'].slice(0, 40), code: told, asked: text(r['asked'], ASKED), note: text(r['note'], NOTE), saved: new Date(isNaN(at) ? Date.now() : at).toISOString() };
}

/** The newest first. */
export function read(box: Box): Saved[] {
  try {
    const list: unknown = JSON.parse(box.getItem(KEY) ?? '[]');
    return Array.isArray(list) ? list.map(clean).filter((r) => r !== null) : [];
  } catch { return []; }
}
const write = (box: Box, list: Saved[]) => { box.setItem(KEY, JSON.stringify(list)); return list; };

/** Save one. With an id it takes the place of the one there. It throws if the browser will not store it. */
export function put(box: Box, r: Pick<Saved, 'code' | 'asked' | 'note'> & { id: string | null }): Saved {
  const list = read(box), at = list.findIndex((o) => o.id === r.id);
  const one: Saved = {
    id: r.id ?? Date.now().toString(36) + Math.random().toString(36).slice(2, 8),
    code: r.code, asked: text(r.asked, ASKED), note: text(r.note, NOTE), saved: list[at]?.saved ?? new Date().toISOString(),
  };
  if (at < 0) list.unshift(one); else list[at] = one;
  write(box, list);
  return one;
}
export const take = (box: Box, id: string) => write(box, read(box).filter((r) => r.id !== id));
/** Put one back that was deleted, where it was. */
export function back(box: Box, r: Saved, at: number) {
  const list = read(box);
  list.splice(at, 0, r);
  return write(box, list);
}

/** What a reading comes to, in a few words. */
export function inside(code: string): string {
  const { now, next } = figures(unlink(code)!.lines);
  return now.name + (next ? `, turning into ${next.name[0]!.toLowerCase()}${next.name.slice(1)}` : '');
}

/** The file. Where the long words could not be fetched, it has the cartridge's short ones. */
export function pack(list: Saved[], long: Partial<Record<Voice, Long[]>>): string {
  const reports = list.map((r) => {
    const { lines, voice } = unlink(r.code)!, { now, next, changing } = figures(lines);
    const of = (f: typeof now): Long => long[voice]?.[f.number - 1] ?? f.says[mood(voice)];
    return {
      ...r, code: r.code.slice(0, 7), ...(mood(voice) !== voice && { teller: voice }),
      report: {
        words: voice,
        now: { figure: `${now.number}. ${now.name}`, says: of(now).now },
        ...(next && { changing: changing.map((i) => ({ line: i + 1, says: of(now).lines[i] })), next: { figure: `${next.number}. ${next.name}`, says: of(next).next } }),
      },
    };
  });
  return JSON.stringify({ kind: KEY, version: 1, made: new Date().toISOString(), reports }, null, 1);
}
/** Add the readings in a file. Those already here are left as they are. */
export function merge(box: Box, file: string) {
  const reports = (JSON.parse(file) as { reports?: unknown } | null)?.reports;
  if (!Array.isArray(reports)) throw new Error('not a file of readings');
  const list = read(box), have = new Set(list.map((r) => r.id)), n = { added: 0, had: 0, bad: 0 };
  for (const v of reports) {
    const r = clean(v);
    if (!r) n.bad++;
    else if (have.has(r.id)) n.had++;
    else { list.push(r); have.add(r.id); n.added++; }
  }
  write(box, list.sort((a, b) => (a.saved < b.saved ? 1 : a.saved > b.saved ? -1 : 0)));
  return n;
}
