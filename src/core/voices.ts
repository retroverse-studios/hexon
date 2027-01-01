/** Whose words. The first three came from the cartridge, and have a whole reading each. The other ten are the same as in the other Fortune Machines. */
export const MOODS = ['warm', 'funny', 'serious'] as const;
export type Mood = (typeof MOODS)[number];
export const VOICES = {
  warm: { label: 'Warm', by: '' },
  funny: { label: 'Funny', by: '' },
  serious: { label: 'Serious', by: '' },
  pirate: { label: 'Pirate captain', by: 'Told by a pirate captain.' },
  bard: { label: 'Shakespearean player', by: 'Told by a Shakespearean player.' },
  bubble: { label: 'Bubblegum bestie', by: 'Told by a bubblegum bestie.' },
  professor: { label: 'Emeritus professor', by: 'Told by an emeritus professor.' },
  politician: { label: 'Campaigning politician', by: 'Told by a campaigning politician.' },
  noir: { label: 'Noir detective', by: 'Told by a noir detective.' },
  grandma: { label: 'Loving grandmother', by: 'Told by a loving grandmother.' },
  sportscaster: { label: 'Sports commentator', by: 'Told by a sports commentator.' },
  robot: { label: 'Extremely literal robot', by: 'Told by an extremely literal robot.' },
  dj: { label: 'Late-night cosmic DJ', by: 'Told by a late-night cosmic DJ.' },
};
export type Voice = keyof typeof VOICES;
export const voiced = (v: unknown): v is Voice => typeof v === 'string' && Object.hasOwn(VOICES, v);
/** The mood a voice has its longer words from. The ten open with a line of their own, and go on in the serious words, which are the ones that were checked against the old book. */
export const mood = (v: Voice): Mood => MOODS.find((m) => m === v) ?? 'serious';

/** A voice's file is 64 lines: the number, how things are, and what it turns into. */
export function parse(text: string): { now: string; next: string }[] {
  return text.trim().split('\n').map((line, k) => {
    const m = /^(\d+): (.+) \| (.+)$/.exec(line);
    if (!m || Number(m[1]) !== k + 1) throw new Error(`line ${k + 1} is not written the right way`);
    return { now: m[2]!, next: m[3]! };
  });
}
