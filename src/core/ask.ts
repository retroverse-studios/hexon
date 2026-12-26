/** The ways to ask. Each one makes six lines, from the bottom up, and a line is 6, 7, 8 or 9. */
export type Line = 6 | 7 | 8 | 9;
export type Roll = () => number;

/** 32 bits from the browser's own dice, the ones it uses for secrets. */
export const dice: Roll = () => crypto.getRandomValues(new Uint32Array(1))[0]!;

/** A number below n, each as likely as any other: rolls that would favour the low ones are thrown away. */
export function below(n: number, roll: Roll = dice): number {
  const top = Math.floor(2 ** 32 / n) * n;
  for (;;) {
    const v = roll();
    if (v < top) return v % n;
  }
}

/** Three coins. Heads count 3 and tails count 2. */
export type Throw = { heads: [boolean, boolean, boolean]; line: Line };
export function coins(roll: Roll = dice): Throw {
  const heads: Throw['heads'] = [below(2, roll) === 1, below(2, roll) === 1, below(2, roll) === 1];
  return { heads, line: (6 + heads.filter(Boolean).length) as Line };
}

/**
 * One division of the yarrow stalks, and it takes three of them to make a line.
 * Part the stalks in two. Take one from the right hand. Count each heap off in
 * fours, and put what is left of each aside with the one: 1 to 4, never none.
 */
export type Division = { left: number; right: number; aside: number; remain: number };
export function divide(stalks: number, left: number): Division {
  if (left < 1 || left >= stalks) throw new RangeError('both hands need some stalks');
  const right = stalks - left;
  const over = (n: number) => (n % 4 === 0 ? 4 : n % 4);
  // Only a lone stalk leaves nothing to count, and part() never deals one.
  const aside = 1 + over(left) + (right > 1 ? over(right - 1) : 0);
  return { left, right, aside, remain: stalks - aside };
}

/** Fifty stalks, and one is put away and not used. */
export const STALKS = 49;

/**
 * Where the stalks part. `at` is where somebody chose, 0 to 1, or nothing. The
 * hand lands within two stalks of it, so that every remainder is as likely as
 * any other and nobody can steer the line, whether they mean to or not.
 */
export function part(stalks: number, at?: number, roll: Roll = dice): number {
  const low = 4, spots = Math.floor((stalks - 2 * low) / 4) * 4;       // a whole number of fours
  if (at === undefined) return low + below(spots, roll);
  const near = Math.min(low + spots - 4, Math.max(low, Math.round(at * stalks) - 2));
  return near + below(4, roll);
}

/** A whole line by the stalks: three divisions, and what remains is six, seven, eight or nine fours. */
export function stalks(at: (number | undefined)[] = [], roll: Roll = dice): { divisions: Division[]; line: Line } {
  const divisions: Division[] = [];
  let n = STALKS;
  for (let i = 0; i < 3; i++) {
    const d = divide(n, part(n, at[i], roll));
    divisions.push(d);
    n = d.remain;
  }
  return { divisions, line: (n / 4) as Line };
}

/** How often each line comes, in sixteenths. The heart of the difference between the two ways. */
export const ODDS = {
  coins: { 6: 2, 7: 6, 8: 6, 9: 2 },
  stalks: { 6: 1, 7: 5, 8: 7, 9: 3 },
} as const;
