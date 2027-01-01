import { useEffect, useState } from 'react';
import { load, type Long } from '../core/long';
import type { Figure } from '../core/reading';
import { mood, type Voice } from '../core/voices';

/**
 * The long words come in a file of their own for each voice. If one cannot be
 * fetched, the cartridge's short words stand in. Nothing until one or the other is here.
 */
export function useLong(voice: Voice): ((f: Figure) => Long) | null {
  const [long, set] = useState<{ voice: Voice; all: Long[] | null } | null>(null);
  useEffect(() => {
    let on = true;
    load(voice).then((all) => on && set({ voice, all }), () => on && set({ voice, all: null }));
    return () => { on = false; };
  }, [voice]);
  return long && ((f) => long.all?.[f.number - 1] ?? f.says[mood(long.voice)]);
}
