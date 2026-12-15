# Twin Scenes — Spot the Difference

[![make.fun](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/calebakinjomo/best-spot-the-difference-game/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/calebakinjomo/best-spot-the-difference-game/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)

An entry for the [make.fun bounty “Make the best spot the difference game”](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400).

**Twin Scenes** is a complete, original spot-the-difference game that runs in a
desktop browser from static files with no network request. Two near-identical
pictures sit side by side; click a difference in either picture and a gold ring
marks it on both, the counter ticks down, and the hunt goes on until every
difference is found — or the clock runs out.

## How to play

Open `game/index.html` in desktop Chrome (or serve `game/` with any static
server, e.g. `node serve.ts` → http://localhost:8080).

- **Click** a difference in either picture — a gold ring and check mark appear
  on both panels, and the “differences remaining” counter drops.
- **Wrong clicks** cost 5 seconds and leave a red X where you clicked.
- **Hint (H)** pulses one unfound difference for 3 seconds; you get 3 per level
  and each one costs 10 seconds.
- **Keyboard:** `H` hint · `R` restart level · `P` pause · `M` sound · `1/2/3`
  pick a level · `N` next level when one is cleared.
- **Scoring:** 100 points per difference, plus 5 points per second left when a
  level is cleared. Three stars for a clean level: no mistakes, no hints.

## The three scenes

| Level | Scene | Differences | Time |
|------:|-------|------------:|-----:|
| 1 | Harbour at Dawn | 7 | 2:30 |
| 2 | Night Market | 8 | 3:00 |
| 3 | Forest Camp | 10 | 3:30 |

Every scene is drawn procedurally on canvas — original art, no image files,
no copied characters or levels. The differences are fair but hidden by design:
a gull that only appears on one side, a sail that changed colour, a lighthouse
with a missing stripe, a cat whose tail points the other way, an owl that fell
asleep, a campfire burning lower.

## Structure

```
game/
  index.html        the page: one canvas, six scripts
  styles.css        centres the canvas on the page
  src/
    scenes.js       the three scenes: base picture + each difference's two versions
    render.js       panels, gold markers, HUD, buttons, title/win/pause screens
    game.js         state machine, input, countdown, hints, scoring
    audio.js        synthesized WebAudio sounds (chime, buzz, fanfares) — no files
    shots.js        deterministic ?shot= states for screenshots + ?selftest=1
    main.js         bootstrap
main.ts             hand-in program: copies game/ + screenshots/ to /output,
                    writes dossier.json with vendor/makefun-game.ts
vendor/
  makefun-game.ts   the kit's library, unchanged
screenshots/       3–4 real renders of the game's own code
```

## Screenshots

The screenshots are real renders of the game's own code, taken in headless
Chrome from deterministic `?shot=` states:

- `1-cover.jpg` — Harbour at Dawn mid-hunt: 3 found (gold markers), 4 remaining
- `2-market.jpg` — Night Market mid-hunt: 4 found, 4 remaining
- `3-camp.jpg` — Forest Camp mid-hunt: 5 found, 5 remaining
- `4-win.jpg` — Harbour cleared, three stars

Run the self-test in a browser with `?selftest=1`: it clicks two real
differences, clicks an empty spot, uses a hint, clears the level, and reports
every check (including “no network requests” and “no JavaScript errors”) into
the page.

## License

MIT — see [LICENSE](LICENSE).
