import { useState } from 'react';
import { loadLegge, type Legge } from '../core/legge';

const BOOK = 'https://archive.org/details/iching00jame';

/** The 1882 translation of one figure, in a part that opens. The file is fetched the first time somebody opens it. */
export function Old({ number, changing }: { number: number; changing: number[] }) {
  const [all, setAll] = useState<Legge[] | 'lost' | null>(null);
  const open = (e: React.SyntheticEvent<HTMLDetailsElement>) => {
    if (e.currentTarget.open && !Array.isArray(all)) loadLegge().then(setAll, () => setAll('lost'));
  };
  const it = Array.isArray(all) ? all[number - 1] : null;
  return (
    <details className="old" onToggle={open}>
      <summary>Read this figure in the translation of 1882</summary>
      {all === 'lost' && <p role="status">It could not be fetched. Close this and open it to try again, or <a href={BOOK}>read the book at the Internet Archive</a>.</p>}
      {it && (
        <>
          <p className="small">These are James Legge’s words, from <cite>The Yî King</cite>. He calls this figure {it.name}, in the spelling of his day. The words in brackets are his too. He added them to make sense of a very short text.</p>
          <blockquote cite={BOOK}>
            <p>{it.whole}</p>
            <ol>
              {it.lines.map((l, i) => (
                <li key={i} className={changing.includes(i) || (i === 6 && changing.length === 6) ? 'mine' : undefined}>
                  {changing.includes(i) && <span>This line is changing</span>}
                  {i === 6 && <span>When all six lines change</span>}
                  {l}
                </li>
              ))}
            </ol>
          </blockquote>
          <p className="small">The book is about an ancient court, and the English is Victorian. Some of it is hard on women and servants. <a href={BOOK}>The whole book is at the Internet Archive</a>, with his notes.</p>
        </>
      )}
    </details>
  );
}
