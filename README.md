# Ikariam tools

**Phone View** is a userscript that makes the browser game Ikariam fit an iPhone. It runs in Safari through the free Userscripts app: bars that fit the screen, a map you drag and pinch, and game windows as wide as the phone. It only changes the layout and never plays for you.

<img src="docs/images/iphone-5-result.png" width="800" alt="Phone View in the game: the city view, the warehouse window, and the More menu with the version at the bottom">

**[Install it on an iPhone](docs/install-iphone.md)**, step by step with pictures. The same page explains how to update and what to do when something doesn't work.

This is a fan project. It isn't made or approved by Gameforge. The game graphics in the pictures belong to Gameforge and are not covered by the licence of this repository.

## What is in this repository

| Path | What it is |
| --- | --- |
| `phone-view/ikariam-phone-view.user.js` | Phone View itself. Phones install and update from this file on `main` |
| `docs/` | The iPhone guide and its pictures |
| `tests/` | Browser tests on stand-in game pages |
| `tools/save-window.js` | Console snippet that saves an open game window and the game's styling for testing |
| `CHANGELOG.md` | What changed in each version |
| `STYLE.md` | How the code is written |

## Work on it

You need Node 22 or later and Python 3.11 or later.

```
npm install
pip install playwright ruff
playwright install chromium
```

Before each pull request, lay out and check the code:

```
npm run format
npm run lint
ruff format tests
ruff check tests
```

Then run the tests. They save screenshots in `tests/out`:

```
python tests/test_phone_view.py
python tests/test_phone_view_update.py
python tests/test_window_fit.py
python tests/test_languages.py
python tests/test_hidden_parts.py
python tests/test_building_names.py
```

`test_phone_view.py` needs `tests/fixtures/game-page.html`, a stand-in page with the game's own styling. It isn't in git and must not be published. The others need no extra files. To use a Chromium you already have, put its path in the environment variable `CHROMIUM`.

## Release a new version

1. Raise the version in both places in the script, `@version` and `VERSION`. Use three numbers, such as `1.7.0`.
2. Add the version to `CHANGELOG.md`.
3. Merge to `main`.

Phone View looks on GitHub at login and once an hour while playing (once a day before 1.13.0), and shows a notice when `main` has a higher `@version`. People then update by hand in the Userscripts app. Without a higher number nobody gets the notice or is offered the update.

## Licence

[MIT](LICENSE). It doesn't cover other people's work shown in the guide's pictures, such as Apple's screens and the Userscripts app.
