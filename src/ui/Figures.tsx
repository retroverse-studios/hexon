import { useEffect, useRef, useState } from 'react';
import { half, HALVES, withHalves } from '../core/figures';
import { opening } from '../core/long';
import { FIGURES, type Figure, type Voice } from '../core/reading';
import { Bars } from './Bars';
import { Old } from './Old';
import { useLong } from './useLong';

const NTH = ['First', 'Second', 'Third', 'Fourth', 'Fifth', 'Top'];
const file = (f: Figure) => String(f.number).padStart(2, '0');
const still = (f: Figure) => [...f.lines].map((l) => (l === '1' ? 7 : 8) as 7 | 8);

/** All 64 to browse, or one of them. */
export function Figures({ place, voice, setVoice }: { place: 'all' | number; voice: Voice; setVoice: (v: Voice) => void }) {
  const [above, setAbove] = useState(''), [below, setBelow] = useState('');
  const last = useRef<number | null>(null), top = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    // Back from a figure: to where it is among the rest. Otherwise, to the top.
    const card = place === 'all' && last.current && document.getElementById(`card-${last.current}`);
    if (card) { card.scrollIntoView({ block: 'center', behavior: 'instant' }); card.focus({ preventScroll: true }); } else { scrollTo({ top: 0, behavior: 'instant' }); top.current?.focus({ preventScroll: true }); }
    last.current = place === 'all' ? null : place;
  }, [place]);
  if (place !== 'all') return <One f={FIGURES[place - 1]!} head={top} voice={voice} setVoice={setVoice} />;
  const some = withHalves(above, below);
  const pick = (label: string, value: string, set: (v: string) => void) => (
    <label>{label} <select value={value} onChange={(e) => set(e.target.value)}>
      <option value="">Any</option>
      {HALVES.map((h) => <option key={h.name} value={h.name}>{h.sign} {h.name}</option>)}
    </select></label>
  );
  return (
    <section className="figures">
      <h1 ref={top} tabIndex={-1}>The 64 figures</h1>
      <p className="lead">Each has two halves of three lines. There are eight halves, and each is something in the world: heaven, a lake, fire, thunder, wind, water, a mountain and the earth. Eight above and eight below make 64. They are all in <a href="./hexon-book.pdf">a book you can print</a>, too (PDF, 14 MB).</p>
      <div className="pickers">
        {pick('Above', above, setAbove)}
        {pick('Below', below, setBelow)}
        <span role="status">{some.length === 1 ? '1 figure' : `${some.length} figures`}</span>
      </div>
      <ol className="cards">
        {some.map((f) => (
          <li key={f.number}>
            <a id={`card-${f.number}`} href={`#figure-${f.number}`}>
              <img src={`./art/small/${file(f)}.webp`} width="360" height="246" alt="" loading="lazy" />
              <span className="hanzi" lang="zh-Hant" aria-hidden="true">{f.hanzi}</span>
              <b>{f.number}. {f.name}</b>
              <span className="small">{f.above} above, {f.below.toLowerCase()} below</span>
            </a>
          </li>
        ))}
      </ol>
    </section>
  );
}

function One({ f, head, voice, setVoice }: { f: Figure; head: React.RefObject<HTMLHeadingElement | null>; voice: Voice; setVoice: (v: Voice) => void }) {
  const said = useLong(voice)?.(f);
  const [first, rest] = said ? opening(said.now) : ['', ''];
  const before = FIGURES[(f.number + 62) % 64]!, after = FIGURES[f.number % 64]!;
  const part = (where: string, name: string) => {
    const h = half(name);
    return <p className="half"><span aria-hidden="true">{h.sign}</span> <span>{where}: {h.name.toLowerCase()} <span className="hanzi" lang="zh-Hant">{h.hanzi}</span></span></p>;
  };
  const turns = (
    <nav className="turns" aria-label="Figures">
      <a href={`#figure-${before.number}`} rel="prev"><span aria-hidden="true">← </span>{before.number}. {before.name}</a>
      <a href="#figures">All 64</a>
      <a href={`#figure-${after.number}`} rel="next">{after.number}. {after.name}<span aria-hidden="true"> →</span></a>
    </nav>
  );
  return (
    <article className="reading one">
      {turns}
      <div className="scroll" key={f.number}><img src={`./art/ink/${file(f)}.webp`} width="1160" height="792" alt={`Ink landscape for ${f.name}: ${f.above.toLowerCase()} above, ${f.below.toLowerCase()} below`} /></div>
      <div className="says" aria-busy={!said}>
        <Bars lines={still(f)} />
        <div>
          <p className="name"><span className="hanzi" lang="zh-Hant">{f.hanzi}</span> <span>{f.chinese}</span></p>
          <h1 ref={head} tabIndex={-1}>{f.number}. {f.name}</h1>
          <div className="halves">{part('Above', f.above)}{part('Below', f.below)}</div>
          <p className="words">{first}</p>
          {rest && <p className="more">{rest}</p>}
        </div>
      </div>
      <section className="moving">
        <h2>When something is turning into it</h2>
        <p>{said?.next}</p>
        <h2>When one of its lines is changing</h2>
        <ol>{NTH.map((n, i) => <li key={n}><span>{n} line, {f.lines[i] === '1' ? 'solid' : 'broken'}</span>{said?.lines[i]}</li>)}</ol>
      </section>
      <Old key={f.number} number={f.number} changing={[]} />
      <div className="after"><label>The words <select value={voice} onChange={(e) => setVoice(e.target.value as Voice)}><option>warm</option><option>funny</option><option>serious</option></select></label> <button className="plain" disabled={!said} onClick={() => print()}>Print it</button></div>
      {turns}
    </article>
  );
}
