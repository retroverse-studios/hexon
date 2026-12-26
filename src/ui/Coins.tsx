import { useEffect, useRef, useState } from 'react';
import { coins, type Line, type Throw } from '../core/ask';

const SAYS: Record<Line, string> = {
  6: 'Three tails make six: a broken line, about to change.',
  7: 'One head makes seven: a solid line.',
  8: 'Two heads make eight: a broken line.',
  9: 'Three heads make nine: a solid line, about to change.',
};
const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Hold to shake, let go to throw. The coins are thrown at the moment you let go. */
export function Coins({ count, onLine }: { count: number; onLine: (l: Line) => void }) {
  const [state, set] = useState<'rest' | 'shake' | 'fly'>('rest');
  const [last, setLast] = useState<Throw | null>(null);
  const timer = useRef(0);
  useEffect(() => () => clearTimeout(timer.current), []);
  const shake = () => state === 'rest' && set('shake');
  const throwThem = () => {
    if (state !== 'shake') return;
    const t = coins();
    setLast(t);
    set('fly');
    timer.current = window.setTimeout(() => { set('rest'); onLine(t.line); }, still() ? 60 : 900);
  };
  const heads = last?.heads ?? [true, true, true];
  return (
    <div className="way">
      <div className={`coins ${state}`} aria-hidden="true">
        {heads.map((h, i) => <Coin key={i} heads={h} />)}
      </div>
      <p className="said" role="status">
        {state === 'fly' ? '' : last ? SAYS[last.line] : 'Heads count three and tails count two.'}
      </p>
      <button className="go big" onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); shake(); }} onPointerUp={throwThem} onPointerCancel={() => state === 'shake' && set('rest')}
        onKeyDown={(e) => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); if (!e.repeat) shake(); } }}
        onKeyUp={(e) => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); throwThem(); } }}
        onBlur={() => state === 'shake' && set('rest')}
        onClick={(e) => { if (e.detail === 0 && state === 'rest') { set('shake'); timer.current = window.setTimeout(() => document.dispatchEvent(new Event('hexon-drop')), 300); } }}
        onContextMenu={(e) => e.preventDefault()}>
        {state === 'shake' ? 'Let go to throw' : count ? 'Hold to shake again' : 'Hold to shake the coins'}
      </button>
      <Drop when={state === 'shake'} then={throwThem} />
    </div>
  );
}

/** A screen reader's press has no down and up of its own, so the coins fall by themselves a moment later. */
function Drop({ when, then }: { when: boolean; then: () => void }) {
  useEffect(() => {
    if (!when) return;
    document.addEventListener('hexon-drop', then);
    return () => document.removeEventListener('hexon-drop', then);
  });
  return null;
}

function Coin({ heads }: { heads: boolean }) {
  return (
    <svg className="coin" viewBox="-50 -50 100 100">
      <path className="metal" fillRule="evenodd" d="M0-46A46 46 0 1 1 0 46A46 46 0 1 1 0-46ZM-12-12V12H12V-12Z" />
      <circle r="39" className="rim" /><rect x="-16" y="-16" width="32" height="32" className="rim" />
      {heads
        ? <g className="mark"><circle cy="-27" r="4.500" /><circle cy="27" r="4.500" /><circle cx="-27" r="4.500" /><circle cx="27" r="4.500" /></g>
        : <g className="mark"><rect x="-13" y="-30" width="26" height="5" /><rect x="-13" y="25" width="26" height="5" /></g>}
    </svg>
  );
}
