import { useEffect, useRef, useState } from 'react';
import { ODDS, type Line } from '../core/ask';
import { placeOf } from '../core/figures';
import { opening } from '../core/long';
import { FIGURES, link, read, unlink, type Figure, type Voice } from '../core/reading';
import { put, read as shelf, type Saved } from '../core/shelf';
import { Bars } from './Bars';
import { Coins } from './Coins';
import { Figures } from './Figures';
import { Keep } from './Keep';
import { Old } from './Old';
import { Own } from './Own';
import { Paper } from './Paper';
import { day, Shelf } from './Shelf';
import { Stalks } from './Stalks';
import { useLong } from './useLong';

type Way = 'coins' | 'stalks' | 'own';
const NTH = ['First', 'Second', 'Third', 'Fourth', 'Fifth', 'Top'];
const CARTRIDGE = 'https://hexon-2600.retroverse.studio/';
const CODE = 'https://github.com/retroverse-studios/hexon';
const picture = (f: Figure) => `./art/ink/${String(f.number).padStart(2, '0')}.webp`;

const TITLE = document.title;
type Draft = { id: string | null; asked: string; note: string };
/** A browser may refuse to say what it has stored. */
const stored = (): Saved[] => { try { return shelf(localStorage); } catch { return []; } };

export function App() {
  const [way, setWay] = useState<Way | null>(null);
  const [question, ask] = useState('');
  const [lines, setLines] = useState<Line[]>([]);
  const [voice, setVoice] = useState<Voice>('warm');
  const [reading, setReading] = useState(false);
  const [place, setPlace] = useState(() => placeOf(location.hash));
  const [list, setList] = useState(stored);
  const [kept, setKept] = useState<Saved | null>(null);
  const [note, setNote] = useState('');
  const [said, say] = useState('');
  const [leaving, setLeaving] = useState(false);
  const top = useRef<HTMLHeadingElement>(null);

  const clear = () => { setLines([]); setWay(null); setReading(false); ask(''); setKept(null); setNote(''); say(''); setLeaving(false); };
  // A link with a reading in it, from the cartridge's QR code or from a friend, or one that was saved here.
  useEffect(() => {
    const open = () => {
      const to = placeOf(location.hash);
      setPlace(to);
      if (to) { clear(); return; }
      const got = unlink(location.hash);
      if (!got) { if (!location.hash) clear(); return; }
      const had = history.state as Draft | null, code = link(got.lines, got.voice);
      lay(got.lines, got.voice, stored().find((r) => (had ? r.id === had.id : r.code === code)) ?? null);
      if (had) { ask(had.asked); setNote(had.note); }
    };
    open();
    addEventListener('popstate', open);
    return () => removeEventListener('popstate', open);
  }, []);
  useEffect(() => { if (reading) history.replaceState(history.state, '', '#' + link(lines, voice)); }, [reading, lines, voice]);
  // What is written but not saved outlives a reload. The browser keeps it with this page of its history. Not at every key: some browsers count.
  useEffect(() => {
    if (!reading) return;
    const t = setTimeout(() => history.replaceState({ id: kept?.id ?? null, asked: question, note } satisfies Draft, ''), 300);
    return () => clearTimeout(t);
  }, [reading, kept, question, note]);
  useEffect(() => { if (place) return; if (way || reading) top.current?.focus(); scrollTo(0, 0); }, [way, reading, place]);
  useEffect(() => { document.title = typeof place === 'number' ? `${FIGURES[place - 1]!.name}: HEXON` : place ? 'The 64 figures: HEXON' : reading ? `${read(lines).now.name}: HEXON` : TITLE; }, [place, reading, lines]);

  const lay = (l: Line[], v: Voice, mine: Saved | null) => {
    clear();
    setLines(l); setVoice(v); setKept(mine); ask(mine?.asked ?? ''); setNote(mine?.note ?? ''); setReading(true);
  };
  const leave = () => { history[place ? 'pushState' : 'replaceState'](null, '', location.pathname); setPlace(null); clear(); };
  // Going on to another question, or to the front, does not drop a note without asking.
  const loose = note.trim() !== (kept?.note ?? '') || (kept !== null && question.trim() !== kept.asked);
  const again = () => { if (reading && loose) setLeaving(true); else leave(); };
  const save = () => {
    try {
      const one = put(localStorage, { id: kept?.id ?? null, code: link(lines, voice), asked: question, note });
      setKept(one); ask(one.asked); setNote(one.note); setList(stored()); setLeaving(false);
      say('Saved in this browser.');
    } catch { setLeaving(false); say('This browser will not store anything for this page, so it cannot be saved. You can still print it, or copy the link.'); }
  };
  const show = (l: Line[]) => { setLines(l); setReading(true); };

  return (
    <>
      <header className="bar">
        <button className="brand" onClick={again}>HEXON</button>
        <a href="#figures" aria-current={place === 'all' ? 'page' : undefined}>The 64 figures</a>
        {!way && !reading && !place && list.length > 0 && <button className="plain" onClick={() => document.getElementById('readings')?.scrollIntoView()}>Your readings ({list.length})</button>}
        <a href={CARTRIDGE}>The Atari version</a>
      </header>
      <main>
        {place ? <Figures place={place} voice={voice} setVoice={setVoice} />
          : reading ? <Reading key={lines.join('')} head={top} lines={lines} voice={voice} setVoice={setVoice} question={question} again={again}>
            <Keep question={question} ask={(q) => { ask(q); say(''); setLeaving(false); }} note={note} write={(n) => { setNote(n); say(''); setLeaving(false); }}
              saved={kept !== null} changed={loose || kept?.code !== link(lines, voice)} said={said} leaving={leaving} save={save} leave={leave} />
          </Reading>
          : way ? (
            <section className="build">
              <h1 ref={top} tabIndex={-1}>{question || 'Keep your question in mind'}</h1>
              {way === 'own' ? <Own onDone={show} /> : (
                <div className="table">
                  <div className="so-far"><Bars lines={lines} /><p>{lines.length === 6 ? 'Six lines. The figure is finished.' : `${lines.length} of 6 lines, from the bottom`}</p></div>
                  {lines.length === 6
                    ? <div className="way"><button className="go big" onClick={() => setReading(true)}>See the figure</button></div>
                    : way === 'coins' ? <Coins count={lines.length} onLine={(l) => setLines((had) => [...had, l])} />
                      : <Stalks onLine={(l) => setLines((had) => [...had, l])} />}
                </div>
              )}
              <p><button className="plain" onClick={again}>Start again</button></p>
            </section>
          ) : (
            <>
              <Front question={question} ask={ask} choose={setWay} />
              <Shelf list={list} onList={setList} onOpen={(r) => { const got = unlink(r.code)!; history.pushState(null, '', '#' + r.code); lay(got.lines, got.voice, r); }} />
            </>
          )}
      </main>
      <footer>
        <p>It is for fun. The coins and the stalks are fair, and there is no scientific evidence that they tell you anything. Nothing here predicts anything.</p>
        <p>The I Ching is a very old Chinese book, and people still use it. The words here are our own. The serious ones were checked against James Legge’s translation of 1882, line by line, and his own words open under each reading. <a href={CODE + '#earlier-work'}>Other people’s programs came first</a>.</p>
        <p>HEXON is made by <a href="https://2600.retroverse.studio/">RetroVerse Studios</a> with the help of generative AI models, the paintings included. <a href={CODE + '/blob/main/AI-USE.md'}>How AI was used</a>.</p>
      </footer>
      {reading && !place && <Paper lines={lines} voice={voice} asked={question} note={note} when={day(kept?.saved ?? new Date().toISOString())} />}
    </>
  );
}

function Front({ question, ask, choose }: { question: string; ask: (q: string) => void; choose: (w: Way) => void }) {
  return (
    <section className="front">
      <img className="wide" src="./art/ink/38.webp" width="1160" height="792" alt="An ink landscape: a red sun like a fire over a still lake, with one small boat" />
      <div>
        <h1>Think of a question</h1>
        <p className="lead">Build a figure of six lines, one at a time. There are <a href="#figures">64 figures</a>, and each has a landscape. Some lines change, and turn it into another.</p>
        <label className="asked">Your question, if you want to write it down
          <input value={question} maxLength={140} autoComplete="off" onChange={(e) => ask(e.target.value)} />
        </label>
        <p className="small">It stays in this browser. Nothing is sent anywhere.</p>
        <div className="ways">
          <button className="go" onClick={() => choose('coins')}>Throw three coins</button>
          <button className="go" onClick={() => choose('stalks')}>Part the yarrow stalks</button>
          <button className="plain" onClick={() => choose('own')}>I threw my own</button>
        </div>
        <details>
          <summary>What is the difference?</summary>
          <p>Coins take a minute. The stalks are the older way, with eighteen partings, and take a good deal longer. They also have different odds. Out of sixteen lines, on average:</p>
          <table>
            <thead><tr><th scope="col">The line</th><th scope="col">Coins</th><th scope="col">Stalks</th></tr></thead>
            <tbody>
              {([[6, 'Broken, changing'], [7, 'Solid'], [8, 'Broken'], [9, 'Solid, changing']] as const).map(([l, name]) => (
                <tr key={l}><th scope="row">{name}</th><td>{ODDS.coins[l]}</td><td>{ODDS.stalks[l]}</td></tr>
              ))}
            </tbody>
          </table>
        </details>
      </div>
    </section>
  );
}

function Reading({ head, lines, voice, setVoice, question, again, children }: {
  head: React.RefObject<HTMLHeadingElement | null>; lines: Line[]; voice: Voice; setVoice: (v: Voice) => void; question: string; again: () => void; children: React.ReactNode;
}) {
  const { now, next, changing } = read(lines);
  const [turned, turn] = useState(false);
  const [copied, setCopied] = useState('');
  const after = useRef<HTMLHeadingElement>(null);
  useEffect(() => { if (turned) after.current?.focus({ preventScroll: true }); }, [turned]);
  const f = turned && next ? next : now;
  const said = useLong(voice);
  const [first, rest] = said ? opening(turned ? said(f).next : said(f).now) : ['', ''];
  const copy = () => navigator.clipboard.writeText(location.href).then(() => setCopied('Copied.'), () => setCopied('Copy the address at the top of the browser.'));
  return (
    <article className="reading">
      {question && <p className="question">{question}</p>}
      <div className="scroll">
        <img src={picture(now)} width="1160" height="792" alt={`Ink landscape for ${now.name}: ${now.above.toLowerCase()} above, ${now.below.toLowerCase()} below`} />
        {next && <img className={'over' + (turned ? ' on' : '')} src={picture(next)} width="1160" height="792" alt={turned ? `Ink landscape for ${next.name}: ${next.above.toLowerCase()} above, ${next.below.toLowerCase()} below` : ''} />}
      </div>
      <div className="says" aria-busy={!said}>
        <Bars lines={lines} turned={turned} />
        <div>
          <p className="small">{turned ? 'What it is turning into' : 'How things are'}</p>
          <h1 ref={turned ? after : head} tabIndex={-1}>{f.number}. {f.name}</h1>
          <p className="small">{f.chinese} <span lang="zh-Hant" className="hanzi">{f.hanzi}</span>. {f.above} above, {f.below.toLowerCase()} below.</p>
          <p className="words">{first}</p>
          {rest && <p className="more">{rest}</p>}
        </div>
      </div>
      {!turned && (next ? (
        <section className="moving">
          <h2>{changing.length === 1 ? 'One line is changing' : `${changing.length} lines are changing`}</h2>
          <ol>{changing.map((i) => <li key={i}><span>{NTH[i]} line</span>{said?.(now).lines[i]}</li>)}</ol>
          <button className="go" onClick={() => { turn(true); document.querySelector('.scroll')?.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); }}>Let {changing.length === 1 ? 'it' : 'them'} change</button>
        </section>
      ) : <p className="moving">No line is changing. This figure is the whole answer.</p>)}
      {turned && <p><button className="plain" onClick={() => turn(false)}>Back to the first figure</button></p>}
      <Old key={f.number} number={f.number} changing={turned ? [] : changing} />
      {children}
      <div className="after">
        <label>The words <select value={voice} onChange={(e) => setVoice(e.target.value as Voice)}><option>warm</option><option>funny</option><option>serious</option></select></label>
        <button className="plain" disabled={!said} onClick={() => print()}>Print it</button>
        <button className="plain" onClick={copy}>Copy a link to this</button>
        <button className="plain" onClick={again}>Ask something else</button>
        <span role="status">{copied}</span>
      </div>
      <p className="small">Private, unless you share it. The link holds your six lines and the choice of words, in a part that a browser does not send to any server. Your question and your note are not in it.</p>
    </article>
  );
}
