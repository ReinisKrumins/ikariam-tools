# Ikariam tools

| Folder | What it is | Version |
| --- | --- | --- |
| `phone-view/` | Userscript that makes Ikariam fit an iPhone (Safari + the Userscripts app) | 1.6.1 |
| `tools/save-window.js` | Console snippet that saves an open game window and the styling for testing | |
| `tests/` | Browser tests on a stand-in game page | |

## Install
- **Phone view:** follow the [iPhone guide with pictures](docs/install-iphone.md). New versions show up in the Userscripts app when people check for updates there. The version is shown at the bottom of More (Vairāk).
- **Releasing a new Phone view:** raise the version in both places in the script (`@version` and `VERSION`), then merge to `main`. Without a higher `@version`, nobody is offered the update.

## Tests
```
pip install playwright
playwright install chromium
python tests/test_phone_view.py
```
They print results and save screenshots in `tests/out`. `tests/fixtures` holds the game's own styling and a saved piece of a real page, so git ignores it: don't publish it.
