import { useState } from 'react';
import { ODDS } from '../core/ask';
import { HALVES, withHalves } from '../core/figures';
import type { Saved } from '../core/shelf';
import { Turn } from './Turn';

export type Way = 'coins' | 'stalks' | 'own';
const CARTRIDGE = 'https://hexon-2600.retroverse.studio/';
const WHAT: Record<string, string> = {
  Heaven: 'strong, and always going', Lake: 'open and glad', Fire: 'bright, and it clings', Thunder: 'the jolt that starts things',
  Wind: 'gentle, and gets in everywhere', Water: 'deep, and it finds a way', Mountain: 'still', Earth: 'wide, and carries everything',
};

/** The front page: the question first, then how it works and where it comes from. */
export function Front({ question, ask, choose, list, shelf }: {
  question: string; ask: (q: string) => void; choose: (w: Way) => void; list: readonly Saved[]; shelf: React.ReactNode;
}) {
  // Where the shelf goes is settled when the page opens. If it moved when the last reading was deleted, Undo would go with it.
  const [had] = useState(list.length > 0);
  return (
    <div className="front">
      <section className="hero">
        <img className="view" src="./art/front.webp" width="1700" height="720" fetchPriority="high" alt="An ink landscape: thunderclouds over a mountain, a waterfall running down to a still lake, a small red fire, pines bent by the wind, and ploughed fields" />
        <div className="ask">
          <h1>Think of a question</h1>
          <p className="lead">Make a figure of six lines, by chance. It is one of 64, and each has a landscape and something to say. Then some of the lines change.</p>
          <label className="asked">Your question, if you want to write it down
            <input value={question} maxLength={140} autoComplete="off" onChange={(e) => ask(e.target.value)} />
          </label>
          <p className="small">Your question stays in this browser. The answer is for fun, and predicts nothing.</p>
          <div className="ways">
            <button className="go" onClick={() => choose('coins')}>Throw three coins</button>
            <button className="go" onClick={() => choose('stalks')}>Part the yarrow stalks</button>
            <button className="plain" onClick={() => choose('own')}>I threw my own</button>
          </div>
        </div>
      </section>

      {had && shelf}

      <Turn />

      <section>
        <h2>Two halves, eight of each</h2>
        <p className="lead">The top three lines are one half and the bottom three are the other. There are eight halves, and each is something in the world. These are the eight figures that have the same half twice.</p>
        <ul className="eight">
          {HALVES.map((h) => {
            const f = withHalves(h.name, h.name)[0]!;
            return (
              <li key={h.name}><a href={`#figure-${f.number}`}>
                <img src={`./art/small/${String(f.number).padStart(2, '0')}.webp`} width="360" height="246" alt="" loading="lazy" />
                <b><span aria-hidden="true">{h.sign}</span> {h.name} <span className="hanzi" lang="zh-Hant" aria-hidden="true">{h.hanzi}</span></b>
                <span className="small">{WHAT[h.name]}</span>
              </a></li>
            );
          })}
        </ul>
        <p>Mix them, and you have the other 56. Fire over the earth is <a href="#figure-35">The rising sun</a>. Fire under the earth is <a href="#figure-36">Hidden light</a>. <a href="#figures">See all 64 figures</a>.</p>
      </section>

      <section className="pair">
        <div>
          <h2>Coins, or stalks</h2>
          <p>Three coins take a minute. They have been in wide use for more than a thousand years.</p>
          <p>The stalks are older. You part 49 of them, count them off in fours, and do it again, three times for every line. HEXON does the counting. You choose where to part them.</p>
          <p>They do not have the same odds. With the stalks, a solid line is three times as likely to change as a broken one.</p>
        </div>
        <table>
          <caption>Out of sixteen lines, on average</caption>
          <thead><tr><th scope="col">The line</th><th scope="col">Coins</th><th scope="col">Stalks</th></tr></thead>
          <tbody>
            {([[6, 'Broken, changing'], [7, 'Solid'], [8, 'Broken'], [9, 'Solid, changing']] as const).map(([l, name]) => (
              <tr key={l}><th scope="row">{name}</th><td>{ODDS.coins[l]}</td><td>{ODDS.stalks[l]}</td></tr>
            ))}
          </tbody>
        </table>
      </section>

      <section className="volume">
        <a href="./hexon-book.pdf"><img src="./art/book.webp" width="1400" height="495" alt="The book open at figure 50, The cooking pot: the painting on the left, and its name, lines and reading on the right" loading="lazy" /></a>
        <div>
          <h2>A book of it, to keep</h2>
          <p className="lead">All 64 landscapes, each facing its words, with how to throw coins and count the stalks. You can print it and do this at a kitchen table with no screen at all.</p>
          <p><a href="./hexon-book.pdf">Get the book</a>, free, as a PDF. It is 140 pages of A4 on its side, and 14 MB.</p>
        </div>
      </section>

      <section className="book">
        <h2>A very old book</h2>
        <div>
          <p>The I Ching (say “ee ching”) is the Book of Changes. It is Chinese, and its oldest part was put together somewhere between 3,000 and 2,300 years ago. People still use it.</p>
          <p>It says more about the shape of the moment you are in than about what will happen on Tuesday. Anything pushed as far as it goes tips over into its opposite, the way the days start to get shorter after the longest one. That is why lines change.</p>
          <p>Around 1700 Joachim Bouvet, a French priest in China, sent a chart of all 64 figures to Gottfried Leibniz, who had been working out how to count with only 0 and 1. Leibniz saw his own numbers in it. Computers count that way now, and a figure is six of their bits.</p>
          <p>The words here are our own, and you can choose who tells them, from a pirate captain to somebody serious. James Legge’s translation of 1882 opens under every figure, so you can see what the book itself says.</p>
        </div>
      </section>

      <section className="pair atari">
        <div>
          <h2>It began on an Atari 2600</h2>
          <p>There is a small HEXON on a games console from 1977. It has the same 64 figures, and it builds each landscape from a sky and a ground. When a reading ends it draws a QR code, and that brings the reading here.</p>
          <p><a href={CARTRIDGE}>Play the Atari version</a></p>
        </div>
        <figure>
          <img src="./art/atari.png" width="640" height="340" alt="The Atari screen: a yellow sun in a red sky over green trees, six yellow lines, and the words fire above, wind below" loading="lazy" />
          <figcaption className="small">The cooking pot on the Atari.</figcaption>
        </figure>
      </section>

      <section>
        <h2>What this is</h2>
        <p className="lead"><strong>It is for fun.</strong> There is no scientific evidence that the I Ching can tell you about yourself or your future. Nothing here predicts anything, and none of it is advice.</p>
        <p className="lead">The coins and the stalks are fair, and nobody chooses the lines for you. The meanings belong to a very old book, and it can still be a good way to stop and think.</p>
      </section>

      <section>
        <h2>Your question stays with you</h2>
        <p className="lead">There is no account and nothing to pay. You can save a reading in this browser with a note, print it on one sheet, or copy a link to it. The link has the six lines in it, and never your question or your note.</p>
      </section>

      {!had && shelf}
    </div>
  );
}
