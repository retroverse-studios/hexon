# How AI was used

HEXON is made with the help of generative AI models. This page says what they did, what I did, and how the work is checked. It covers the work up to 2027-01-01: a brief, the rules, the table, 64 paintings, the longer readings, Legge's text, saved readings, the 64 figures to browse, printing, the front page, the book and ten more voices.

## What generative AI models did

- **The brief.** Wrote [`BRIEF.md`](BRIEF.md), from what I asked for and from the Atari cartridge.
- **The code.** Wrote the coins, the stalks, the readings, the saved readings, the page and the tests.
- **The words.** Wrote the 1,536 readings on this page, about 47,000 words, in [`words/`](words/). The 1,536 short ones were written for the cartridge, and appear here only if the long ones cannot be fetched. The serious ones, long and short, were compared with James Legge's translation of 1882. It also wrote ten more voices, with two lines each for every figure. They open a reading, and the serious words follow.
- **Legge's text.** Cleaned up the scan of his book. The words are his.
- **The pictures.** An image model painted the 64 landscapes and the trials, from descriptions that a language model wrote. They are in [`tools/paint.py`](tools/paint.py). They look like ink and wash, and no ink was used. A language model looked at every painting and had 14 painted again.
- **The book.** Wrote its opening pages and the program that lays it out, and painted the cover. The paintings and readings in it are the ones on the page.
- **The documents.** Wrote the README, the journal and this page, and looked up the earlier programs.

## What I did

I asked for a bigger web version of the cartridge with better artwork, and asked if the words should be the same. I found the copy of Legge's translation. I asked for the source of the text and the earlier programs to be acknowledged, and for both ways of asking, the coins and the stalks. I chose the ink look from the three on trial. I asked for longer readings, and for the short ones to stay on the Atari. I asked for a book of the pictures and their meanings that people could download, and for the voices that NUMERON and ASTRON have.

I am not an expert on the I Ching or on web pages.

## What AI did not make

- **The tools:** [React](https://react.dev/), [Vite](https://vite.dev/), [Vitest](https://vitest.dev/) and TypeScript. The lettering is Alegreya and Alegreya Sans, by Juan Pablo del Peral.
- **The I Ching.** It is thousands of years old and the work of many hands. So are the ways of asking it.
- **The translation.** James Legge's, of 1882.
- **The idea of parting the stalks by hand on a screen.** [The README](README.md#earlier-work) says where it came from, and lists other earlier programs.

## How the work is checked

- I check the work by using it. I do not review the code line by line; the automated checks below do that job.
- `pnpm test` follows every way the stalks can part, to the end, and compares the odds with the old ones. It does that for 101 places where somebody might choose to part them. It checks the coins too, and compares 600 readings with the cartridge's own. It checks that every figure has a long reading in all three voices, with something for each line, and that no two are the same. It checks the ten other voices too, and their links.
- `node tests/look.mjs OUT` has all thirteen voices tell the same reading in Chrome, in a wide window and a phone's. It opens their links, and saves and prints one.
- Another program compared the text of Legge's 64 figures with the scan, word by word, about 14,600 words. It found 54 differences. They were mistakes in the scan, except for one comma, which was ours and came out. A language model looked at pictures of twelve pages, and of the book's list of names, to settle the ones in doubt. `pnpm test` also checks that Legge and HEXON agree about all 384 lines, solid or broken.
- `pnpm test` saves, changes, deletes and restores readings, loads a file made by the Atari version's page, and gives the page files with mistakes in them.
- The Chinese characters for the 64 names were compared with Wikipedia's list, and their sounds with a computer's dictionary. Four are said in a special way as the name of a figure, and the dictionary has their everyday sound. `pnpm test` checks that each figure is made of the halves it says.
- A program opened the page at four sizes and used it with the mouse, by touch and with the keyboard. It built figures with the coins, the stalks and throws of its own, and looked for errors. It also saved readings, took a file of them to the Atari version's page and back, and watched that no question or note was sent anywhere. It opened all 64 figures and checked the lines, the names, the painting and the words of each. It printed readings to files in two sizes of paper, counted the pages, and looked for anything cut off. `tools/book.py` stops if any of a figure's words are missing from its page of the book. On the front page it turned lines over, quickly and slowly, and checked that the name, the words and the landscape were those of the figure the lines make.

Mistakes may remain. If you find one, please [open an issue](https://github.com/retroverse-studios/hexon/issues) or send a pull request.

## The history

Commits made with a model carry a co-author line.
