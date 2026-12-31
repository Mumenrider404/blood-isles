# UI smoke test

`ui_smoke.py` plays Blood Isles in headless Chrome with real mouse and keyboard input, the way a
player does. The rules tests in `research/ascendancy-poc-tests/` call `core.js` directly, so they
cannot see a broken click path in `ui.js` or `scene.js`. This test can. It caught the bug where
`V3.pick` shadowed the map height `H` and empty tiles stopped responding to clicks.

## Run it

```sh
python3 tools/smoke/ui_smoke.py                       # 4 and 6 seats, 2 turns each (about 1.5 min)
python3 tools/smoke/ui_smoke.py --seats 4 --turns 3   # one seat count, more turns
python3 tools/smoke/ui_smoke.py --shots /tmp/smoke    # also save screenshots
python3 tools/smoke/ui_smoke.py --show                # watch it in a real window
```

Needs Python 3 (stdlib only) and Google Chrome at `/Applications/Google Chrome.app`. It serves the
repo root on a free port, starts Chrome with a throwaway profile, and cleans both up when done.
Exit code 0 means PASS, 1 means FAIL. The last lines print a summary and every failed check.

## When to run it

Before every push to `main`, and after any change to `ui.js`, `scene.js`, `index.html` or input
handling. Run the rules tests too; this test does not replace them.

## What it checks

For each seat count (`--seats`, default 4 and 6):

1. New game, all by mouse: pick the player count, set every seat to Human, Begin the War (the
   button is scrolled into view first), pick a race for each seat.
2. For `--turns` turns: Roll, click the Lord, click an empty reachable tile and check the Lord
   walked there, End Turn. On the first turn it also opens and closes the Shop, and opens
   Settings, sets Graphics Low and Rain Off, checks they took effect, sets them back and closes.
3. Fight: a game saved in round 3 (after the round 1 truce) with two allies and one enemy War
   Chaplain next to player 1's Lord is written to `localStorage` and resumed with Continue. Then:
   Roll, key A selects all (hint says "units chosen" and the tile marks change), Escape clears it,
   a drag box around the Lord selects the group, and clicking the Lord then the enemy must lower the
   enemy's life. End Turn.

Any uncaught page exception or `console.error` during the run fails the test, as does any failed
check or a script error inside a scenario.

`cdp.py` is the small Chrome DevTools Protocol client it uses (raw websocket, no dependencies).
