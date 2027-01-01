# HEXON

![An ink landscape: thunderclouds over a mountain, a waterfall, a lake, a small red fire, bent pines and ploughed fields](public/art/card.jpg)

An I Ching table for the browser. Think of a question, throw three coins or part the yarrow stalks, and build a figure of six lines, one of 64. Some lines change, and turn it into another.

It grew out of [HEXON for the Atari 2600](https://hexon-2600.retroverse.studio/), which you can play now, and it is a sibling of [NUMERON](https://numeron.retroverse.studio/), [ASTRON](https://astron.retroverse.studio/) and [ARCANON](https://arcanon.retroverse.studio/).

**[Sit down at the table](https://hexon.retroverse.studio/)**

**Status, 2027-01-01:** the table is up. You can throw coins, part the stalks or enter your own throws, and read any of the 64 figures, each with a landscape in the look of ink and wash. Every figure and every changing line has a longer reading, in warm, funny or serious words. Ten more voices can tell it, from a pirate captain to a late-night DJ: each opens with a line of its own, and goes on in the serious words. James Legge's translation of 1882 opens under each one. You can keep a reading in your browser, with your question and a note. [All 64 figures](https://hexon.retroverse.studio/#figures) can be browsed, with their two halves and their names in Chinese. There is [a book of all 64](https://hexon.retroverse.studio/hexon-book.pdf) to print, with each painting facing its words. A reading prints on one sheet of paper, with both landscapes, your question and your note. On the front page there are six lines to press, and the landscape changes with each one.

![The 64 landscapes, in the look of ink and wash with one red](art/ink.jpg)

[`BRIEF.md`](BRIEF.md) says what is planned and [`JOURNAL.md`](JOURNAL.md) tells how it goes.

A reading is private, unless you share it. What you save stays in your own browser, and no server gets it. You can save your readings to a file and load them again, and a file from the Atari version's page works here too.

The coins and the stalks are fair. The I Ching is a very old Chinese book that people still use, and its meaning belongs to that tradition. It is for fun: there is no scientific evidence that it tells anybody anything, and nothing here predicts anything.

## Two ways to ask

| The line | Three coins | Yarrow stalks |
| --- | --- | --- |
| 6, broken and changing | 2 in 16 | 1 in 16 |
| 7, solid and staying | 6 in 16 | 5 in 16 |
| 8, broken and staying | 6 in 16 | 7 in 16 |
| 9, solid and changing | 2 in 16 | 3 in 16 |

The stalks are the older way. You part 49 of them into two heaps, count the heaps off in fours, and do that three times for each line. Here you choose where they part, and the hand lands within two stalks of it, so the odds stay as they are in the table wherever you choose. The tests work that out exactly.

## To run it

You need [Node](https://nodejs.org/) 20 or later and [pnpm](https://pnpm.io/).

```sh
pnpm install
pnpm dev        # then open the address it prints
pnpm test
pnpm build
node tests/look.mjs OUT   # after a build: plays it in Chrome, and leaves pictures in the folder OUT
```

`src/core/` holds the rules, with nothing of the screen in them, `words/` holds the readings, and `src/ui/` is the table. `tools/words.py` brings the words over from the cartridge's own files, if `hexon-2600` is in the folder beside this one. `tools/paint.py` holds what each landscape shows, `art/picked.json` says which painting was chosen, and `tools/pack.py` trims them for the page. `tools/book.py` makes the book, and needs Chrome, Pillow and pypdf. The three looks on trial are in [`art/trials/`](art/trials/looks.jpg).

## Where the words come from

The readings are our own and they are not a translation. The long ones are in [`words/`](words/), one file for each voice, and the short ones are the cartridge's. The ten other voices are in [`words/voices/`](words/voices/), two lines for each figure. The serious ones were compared with James Legge's English translation, *The Yî King*, volume 16 of *The Sacred Books of the East*, Oxford, 1882. It is out of copyright, and you can [read it at the Internet Archive](https://archive.org/details/iching00jame).

His words for the 64 figures and their lines are in [`words/legge.txt`](words/legge.txt), without his notes. The Archive's scan has mistakes in it, so the text was cleaned up and compared with the scan word by word, and the places in doubt were settled from pictures of the pages. His alphabet had some special letters. Here his old-style *3* is a Z, and his italics are plain.

The names in Chinese characters are the traditional ones. They were compared with [Wikipedia's list of the figures](https://en.wikipedia.org/wiki/List_of_hexagrams_of_the_I_Ching).

## Earlier work

HEXON has none of these programs' code, words or pictures. They came first.

- [**Oracle of Changes**](https://github.com/limjiechao/project-2), by Lim Jiechao, where you click a gap between the stalks to part them. Parting them by hand is an idea from there.
- [**The I-Ching, the Oracle of Changes**](https://github.com/mikhael28/i-ching) (MIT), by Michael Litchev, which uses the stalks.
- [**i-ching**](https://github.com/jesshewitt/i-ching) (MIT), a small web app with three coins and a new translation from Richard Wilhelm's German.
- [**i-ching**](https://github.com/Velfi/i-ching) (MIT or Apache), a library in Rust, and a program for the command line.
- [**i-ching.el**](https://codeberg.org/zzkt/i-ching), for the Emacs editor, with coins and stalks.
- **ching**, the Unix program that comes with [NetBSD](https://man.netbsd.org/ching.6).
- **On home computers:** a program for the Apple in ["Predicting the future"](https://www.atarimagazines.com/creative/v9n3/188_Predicting_the_future.php), by Michael Crichton, in *Creative Computing*, March 1983; [**I Ching**](https://timexsinclair.com/computer_media/i-ching/index.html) for the Timex Sinclair 2068, by Thomas Simon; and [**Atar-I Ching**](https://www.atarimagazines.com/v8n4/atariching.php), by Patrick Harvey, in *Antic*, August 1989.

## Who made this, and how

HEXON is made with the help of generative AI models, under the direction of Michael Borck. [`AI-USE.md`](AI-USE.md) says which parts, and how the work is checked.

The code is under the MIT licence ([`LICENSE`](LICENSE)). The book, the readings, the pictures and the documents are under CC BY-NC-SA 4.0 ([`LICENSE-DOCS`](LICENSE-DOCS)). Legge's translation is out of copyright.

If you find a mistake, please [open an issue](https://github.com/retroverse-studios/hexon/issues) or send a pull request.
