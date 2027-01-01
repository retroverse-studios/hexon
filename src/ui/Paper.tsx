import type { Line } from '../core/ask';
import { read, type Figure } from '../core/reading';
import { VOICES, type Voice } from '../core/voices';
import { Bars } from './Bars';
import { useLong } from './useLong';

const NTH = ['First', 'Second', 'Third', 'Fourth', 'Fifth', 'Top'];

/** A reading for the printer, with both figures side by side. It is not seen on the screen. */
export function Paper({ lines, voice, asked, note, when }: { lines: Line[]; voice: Voice; asked: string; note: string; when: string }) {
  const said = useLong(voice), { now, next, changing } = read(lines);
  const figure = (over: string, f: Figure, text: string | undefined, turned: boolean) => (
    <article>
      <img src={`./art/ink/${String(f.number).padStart(2, '0')}.webp`} width="1160" height="792" alt="" />
      <div className="sign"><Bars lines={lines} turned={turned} /><div><p>{over}</p><h2>{f.number}. {f.name}</h2><p>{f.chinese} <span className="hanzi" lang="zh-Hant">{f.hanzi}</span>. {f.above} above, {f.below.toLowerCase()} below.</p></div></div>
      <p>{text}</p>
    </article>
  );
  return (
    <section className="paper" aria-hidden="true">
      <h1>{asked.trim() || 'A reading'}</h1>
      <p>HEXON, {when}. {VOICES[voice].by}</p>
      <div className={next ? 'two' : 'alone'}>
        {figure('How things are', now, said?.(now).now, false)}
        {next && figure('What it is turning into', next, said?.(next).next, true)}
      </div>
      {next ? (
        <div className="lines">
          <h2>{changing.length === 1 ? 'The line that is changing' : 'The lines that are changing'}</h2>
          {changing.map((i) => <p key={i}><b>{NTH[i]}.</b> {said?.(now).lines[i]}</p>)}
        </div>
      ) : <p className="lines">No line is changing. This figure is the whole answer.</p>}
      {/* With no note there are lines to write one on, if they do not need a second sheet of paper. */}
      {note.trim() ? <div className="noted"><h2>Note</h2><p>{note.trim()}</p></div>
        : changing.length < 4 && <div className="noted"><h2>Note</h2><i /><i /><i /></div>}
      <p className="fun">hexon.retroverse.studio. The words are HEXON’s own and not a translation. It is for fun, and it predicts nothing.</p>
    </section>
  );
}
