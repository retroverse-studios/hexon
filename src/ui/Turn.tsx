import { useState } from 'react';
import { FIGURES, type Figure } from '../core/reading';

const NTH = ['First', 'Second', 'Third', 'Fourth', 'Fifth', 'Top'];
const file = (f: Figure) => `./art/ink/${String(f.number).padStart(2, '0')}.webp`;
const of = (lines: string) => FIGURES.find((f) => f.lines === lines)!;

/** Six lines to press. Each press turns one over, and the landscape goes with it. */
export function Turn() {
  const [f, setF] = useState(() => of('011101'));       // the cooking pot
  const [seen, setSeen] = useState(f);                  // the last landscape that has arrived
  const press = (i: number) => setF(of([...f.lines].map((l, k) => (k === i ? String(1 - Number(l)) : l)).join('')));
  return (
    <section className="turn">
      <h2>Press a line</h2>
      <p className="lead">Turn one line over and it is another figure, in another place. In a reading, chance decides which lines turn.</p>
      <div className="works">
        <div className="lines" role="group" aria-label="The six lines, the top one first">
          {[5, 4, 3, 2, 1, 0].map((i) => {
            const solid = f.lines[i] === '1';
            return <button key={i} onClick={() => press(i)} aria-label={`${NTH[i]} line, ${solid ? 'solid' : 'broken'}. Turn it over`}><i className={solid ? 'solid' : 'broken'} /></button>;
          })}
        </div>
        <div className="place">
          <img src={file(seen)} width="1160" height="792" alt="" loading="lazy" />
          {f !== seen && <img key={f.number} className="over" src={file(f)} width="1160" height="792" alt="" onLoad={(e) => { e.currentTarget.classList.add('on'); setTimeout(() => setSeen(f), 650); }} />}
        </div>
        <div className="what" role="status">
          <h3><span>{f.number}. {f.name}</span> <span className="hanzi" lang="zh-Hant">{f.hanzi}</span></h3>
          <p className="small">{f.above} above, {f.below.toLowerCase()} below</p>
        </div>
        <dl>
          {(['warm', 'funny', 'serious'] as const).map((v) => <div key={v}><dt>{v[0]!.toUpperCase() + v.slice(1)}</dt><dd>{f.says[v].now}</dd></div>)}
        </dl>
        <p className="more-about"><a href={`#figure-${f.number}`}>More about {f.name}</a></p>
      </div>
    </section>
  );
}
