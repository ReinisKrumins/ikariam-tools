# Ikariam tools

| Folder | What it is | Version |
| --- | --- | --- |
| `phone-view/` | Userscript that makes Ikariam fit an iPhone (Safari + the Userscripts app) | 1.7.2 |
| `tools/save-window.js` | Console snippet that saves an open game window and the styling for testing | |
| `tests/` | Browser tests on a stand-in game page | |

## Install
- **Phone view:** follow the [iPhone guide with pictures](docs/install-iphone.md). From 1.7.0 it looks on GitHub once a day and shows a notice when there is a newer version; people then update by hand in the Userscripts app. The version is shown at the bottom of More (Vairāk).
- **Releasing a new Phone view:** raise the version in both places in the script (`@version` and `VERSION`), then merge to `main`. Use three numbers, such as `1.7.0`. Without a higher `@version`, nobody gets the notice or is offered the update.

## Tests
```
pip install playwright
playwright install chromium
python tests/test_phone_view.py
python tests/test_phone_view_update.py
python tests/test_window_fit.py
```
`test_phone_view_update.py` and `test_window_fit.py` need no fixtures. They print results and save screenshots in `tests/out`. `tests/fixtures` holds the game's own styling and a saved piece of a real page, so git ignores it: don't publish it.
