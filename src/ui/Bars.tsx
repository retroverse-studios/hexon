import type { Line } from '../core/ask';

const NAMES = ['First', 'Second', 'Third', 'Fourth', 'Fifth', 'Top'];
const WHAT: Record<Line, string> = { 6: 'broken, and changing', 7: 'solid', 8: 'broken', 9: 'solid, and changing' };

/** The six lines, the top one first on the page. Lines that change are red. `turned` shows them after the change. */
export function Bars({ lines, turned = false }: { lines: readonly Line[]; turned?: boolean }) {
  const label = lines.map((l, i) => `${NAMES[i]} line ${WHAT[l]}`).join(', ') || 'No lines yet';
  return (
    <div className="bars" role="img" aria-label={label}>
      {[5, 4, 3, 2, 1, 0].map((i) => {
        const l = lines[i];
        if (!l) return <i key={i} className="none" />;
        const solid = turned ? l === 6 || l === 7 : l === 7 || l === 9;
        return <i key={i} className={(solid ? 'solid' : 'broken') + (l === 6 || l === 9 ? ' moving' : '')} />;
      })}
    </div>
  );
}
