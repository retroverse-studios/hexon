import { useEffect, useRef, useState } from 'react';
import { divide, part, STALKS, type Division, type Line } from '../core/ask';

const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const NTH = ['first', 'second', 'third'];
const KIND: Record<Line, string> = { 6: 'a broken line, about to change', 7: 'a solid line', 8: 'a broken line', 9: 'a solid line, about to change' };
const FOURS: Record<Line, string> = { 6: 'six', 7: 'seven', 8: 'eight', 9: 'nine' };
/** Each stalk leans its own way, and keeps it. */
const LEAN = Array.from({ length: STALKS }, (_, i) => Math.sin(i * 12.9898) * 2.6);

/** Three partings make a line. You choose where, and the hand lands near it. */
export function Stalks({ onLine }: { onLine: (l: Line) => void }) {
  const [n, setN] = useState(STALKS);
  const [turn, setTurn] = useState(0);
  const [at, setAt] = useState(0.5);
  const [cut, setCut] = useState<Division | null>(null);
  const [said, say] = useState('Forty-nine stalks. A fiftieth is put away and not used.');
  const timer = useRef(0);
  const box = useRef<SVGSVGElement>(null);
  useEffect(() => () => clearTimeout(timer.current), []);

  const partThem = (where: number) => {
    if (cut) return;
    const d = divide(n, part(n, where));
    setCut(d);
    say(`${d.left} in the left hand and ${d.right} in the right. Counted off in fours, ${d.aside} go aside.`);
    timer.current = window.setTimeout(() => {
      setCut(null);
      if (turn < 2) {
        setN(d.remain); setTurn(turn + 1); setAt(0.5);
        return;
      }
      const line = (d.remain / 4) as Line;
      say(`${d.remain} are left, and that is ${FOURS[line]} fours: ${KIND[line]}.`);
      setN(STALKS); setTurn(0); setAt(0.5);
      onLine(line);
    }, still() ? 500 : 1700);
  };
  const spot = (x: number) => {
    const r = box.current!.getBoundingClientRect();
    const across = ((x - r.left) / r.width) * 520 - 10;                  // the drawing is 520 wide, with 10 to spare each side
    const room = (500 - n * 10) / 2;
    return Math.min(1, Math.max(0, (across - room) / (n * 10)));
  };

  const room = (500 - n * 10) / 2;
  // the few put aside are taken from the inside edge of each heap, and slide down
  const gone = (i: number) => cut && (i < cut.left ? i >= cut.left - ((cut.left % 4) || 4) : i < cut.left + cut.aside - ((cut.left % 4) || 4));
  return (
    <div className="way">
      <svg ref={box} className={'stalks' + (cut ? ' cut' : '')} viewBox="-10 0 520 190" role="img" aria-label={`${n} yarrow stalks`}
        onPointerMove={(e) => !cut && setAt(spot(e.clientX))} onPointerUp={(e) => partThem(spot(e.clientX))}>
        <rect x="-10" width="520" height="190" fill="transparent" />
        {Array.from({ length: n }, (_, i) => {
          const x = room + i * 10 + 5, side = cut ? (i < cut.left ? -12 : 12) : 0;
          return <path key={i} className={'stalk' + (gone(i) ? ' gone' : '')} d={`M${x + LEAN[i]!} 14L${x - LEAN[i]!} 160`} style={{ transform: `translate(${side}px,${gone(i) ? 20 : 0}px)` }} />;
        })}
        {!cut && <path className="here" d={`M${room + at * n * 10} 4V172`} />}
      </svg>
      <p className="said" role="status">{said}</p>
      <label className="pick"><span>Where to part them</span>
        <input type="range" min="0" max="100" value={Math.round(at * 100)} disabled={!!cut} onChange={(e) => setAt(Number(e.target.value) / 100)} />
      </label>
      <button className="go big" disabled={!!cut} onClick={() => partThem(at)}>Part them for the {NTH[turn]} time</button>
    </div>
  );
}
