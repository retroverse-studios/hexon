# How AI was used

HEXON is made with the help of generative AI models. This page says what they did, what I did, and how the work is checked. It covers the work up to 2026-12-26: a brief, the rules, and six trial paintings.

## What generative AI models did

- **The brief.** Wrote [`BRIEF.md`](BRIEF.md), from what I asked for and from the Atari cartridge.
- **The code.** Wrote the coins, the stalks, the readings and the tests.
- **The words.** Wrote the 1,536 short readings, for the cartridge first. They are used here as they are. The serious ones were compared with James Legge's translation of 1882.
- **The pictures.** An image model painted the trials in `art/trials/`, from descriptions that a language model wrote. They are in [`tools/paint.py`](tools/paint.py). One look is like ink on paper and one like a woodblock print, and no ink was used and no wood was cut.
- **The documents.** Wrote the README, the journal and this page, and looked up the earlier programs.

## What I did

I asked for a bigger web version of the cartridge with better artwork, and asked if the words should be the same. I found the copy of Legge's translation. I asked for the source of the text and the earlier programs to be acknowledged, and for both ways of asking, the coins and the stalks.

I am not an expert on the I Ching or on web pages.

## What AI did not make

- **The tools:** [React](https://react.dev/), [Vite](https://vite.dev/), [Vitest](https://vitest.dev/) and TypeScript. The lettering is Alegreya Sans, by Juan Pablo del Peral.
- **The I Ching.** It is thousands of years old and the work of many hands. So are the ways of asking it.
- **The translation.** James Legge's, of 1882.
- **The idea of parting the stalks by hand on a screen.** [The README](README.md#earlier-work) says where it came from, and lists other earlier programs.

## How the work is checked

- I check the work by using it. I do not review the code line by line; the automated checks below do that job. There is no page to use yet.
- `pnpm test` follows every way the stalks can part, to the end, and compares the odds with the old ones. It does that for 101 places where somebody might choose to part them. It checks the coins too, and compares 600 readings with the cartridge's own.

Mistakes may remain. If you find one, please [open an issue](https://github.com/retroverse-studios/hexon/issues) or send a pull request.

## The history

Commits made with a model carry a co-author line.
