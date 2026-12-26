# Style guide

The goal: someone who has never seen a file can read it from top to bottom. Older code doesn't follow all of this yet: `main()` in the Phone View script, for example, is far longer than a function should be.

## Before each pull request

Run `npm install` and `pip install ruff` once, then:

- `npm run format` lays out the JavaScript (Prettier) and `ruff format tests` the Python. Don't line things up by hand.
- `npm run lint` and `ruff check tests` find unused code and common mistakes.
- `npm run check` checks the JavaScript's layout and code, and changes nothing.
- Run the tests listed in the README.

These tools are only for working on the code. Phone View has no build step: the file in this repository is the file phones install.

## The Phone View script

- It stays one file at its present address. Installed copies look for updates there.
- Keep the `// @version` line in its exact form, and `VERSION` equal to it. Installed copies read that line.
- The names it saves (`ipv.size`, `ipv.off` and so on) and its element ids and classes (`ipv-...`) stay as they are, or people lose their settings.
- Keep `@grant none`. With any other grant the Userscripts app runs the script outside the game's page.
- It only rearranges what the game shows. It never sends the game a request of its own and never acts without a tap.
- Prettier leaves the styles inside the script alone. Write one property per line, like the ones around it.
- Texts the player sees go in `TEXTS`, in every language there. `tests/test_languages.py` finds what is missing or doesn't fit.

## Names

- Use whole words that say what the value is: `cityItem`, `closeButton`, not `li`, `x`.
- Names have at least three letters. The lint check reports shorter ones, except `id`, `x` and `y` for a place on the screen, `i` for a position in a list, and `a` and `b` for the two things a sort compares.
- Functions start with a verb: `readCounter`, `openSheet`. A yes/no value reads like a question: `isShown`, `hasNews`.

## Statements and functions

- One statement per line, one variable per `const`, and braces around every `if`.
- One job per function. Aim for at most 40 lines.
- Return early instead of nesting deeply.
- Give a number with a meaning a name: `const SLIDER_BOX_WIDTH = 680;`.

## Comments

- Say why, not what: a rule of the game, a source, or something that surprised you.
- Say so when something hasn't been confirmed on a real iPhone.

## Pull requests

- Tidying and changes in behaviour go in separate pull requests.
- Never commit saved game pages or the game's styling. They contain real player names, and the styling belongs to Gameforge.
