import { useState } from 'react';
import type { Line } from '../core/ask';

const NTH = ['First, the bottom line', 'Second', 'Third', 'Fourth', 'Fifth', 'Sixth, the top line'];

/** Coins or stalks thrown somewhere else. */
export function Own({ onDone }: { onDone: (l: Line[]) => void }) {
  const [lines, set] = useState<Line[]>([7, 7, 7, 7, 7, 7]);
  return (
    <form className="own" onSubmit={(e) => { e.preventDefault(); onDone(lines); }}>
      <p>The first throw is the bottom line. With coins, count three for heads and two for tails.</p>
      {NTH.map((name, i) => (
        <label key={name}><span>{name}</span>
          <select value={lines[i]} onChange={(e) => set(lines.map((l, k) => (k === i ? (Number(e.target.value) as Line) : l)))}>
            <option value="6">6: three tails</option><option value="7">7: one head, two tails</option>
            <option value="8">8: two heads, one tail</option><option value="9">9: three heads</option>
          </select>
        </label>
      ))}
      <button className="go">Read them</button>
    </form>
  );
}
