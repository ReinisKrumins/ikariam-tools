# Ikariam tools

| Folder | What it is | Version |
| --- | --- | --- |
| `phone-view/` | Userscript that makes Ikariam fit an iPhone (Safari + the Userscripts app) | 1.7.1 |
| `empire-panel/` | Brave/Chrome extension: all cities, wine time, building timers, goals, notes, and the hourly gain or loss under each amount in the game's resource bar, and each building's level in the city with an upgrade button on hover | 0.5.0 |
| `tools/save-window.js` | Console snippet that saves an open game window and the styling for testing | |
| `tests/` | Browser tests on a stand-in game page | |

## Install
- **Phone view:** follow the [iPhone guide with pictures](docs/install-iphone.md). From 1.7.0 it looks on GitHub once a day and shows a notice when there is a newer version; people then update by hand in the Userscripts app. The version is shown at the bottom of More (Vairāk).
- **Releasing a new Phone view:** raise the version in both places in the script (`@version` and `VERSION`), then merge to `main`. Use three numbers, such as `1.7.0`. Without a higher `@version`, nobody gets the notice or is offered the update.
- **Empire Panel:** `brave://extensions` > Developer mode > Load unpacked > `empire-panel`. After a change press the reload arrow there, then reload the game.

- **Switches:** the gear on the panel, or the extension's icon in the browser toolbar, opens the settings. Every feature has its own switch there, the panel itself too. They are saved per game world.
- **Waiting time:** for missing resources it shows how long the city's own production needs. The game shows an upgrade's cost only in the building's window, so open a building once and its cost is remembered until the next level. The same lines also appear under the costs in that window.
- **Upgrade button:** point at a building (or its level) in the city and click the green button. It opens the building and presses the game's own upgrade button once, only if that button is for the same building and city. While something is already being built, the button says "Add to queue" and uses the game's own building queue, if your account has it. The extension has no queue of its own and never repeats a click. Gameforge doesn't list approved scripts and its rules forbid bots and automation, so using it is at your own risk.

## Tests
```
pip install playwright
playwright install chromium
python tests/test_phone_view.py
python tests/test_phone_view_update.py
python tests/test_empire_panel.py
python tests/test_city_levels.py
```
`test_phone_view_update.py` needs no fixtures. They print results and save screenshots in `tests/out`. `tests/fixtures` holds the game's own styling and a saved piece of a real page, so git ignores it: don't publish it.
