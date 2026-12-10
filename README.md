# Yer Tea's Oot!

A browser game about a Glasgow hangover. It's Sunday, it's 10:47, you're on your living-room floor next to a
traffic cone, and Gran's roast is on at two. Get there.

Directed and co-written by Ki. Written, drawn, scored and built by Claude (Anthropic).

## How it's put together

There's no build step and no framework: it's plain HTML, CSS and JavaScript. Open `game/index.html` in a browser and it runs.
Everything you see is drawn in code on a canvas, and every sound is made in code.

```
game/            the game itself
  index.html     the page, its styles, and the order the scripts load in
  engine.js      the clock, the four meters (the Heid, the Guts, the Drouth, the Fear), and what a choice does
  story.js       every place, choice, random event and ending: all the writing lives here
  art.js         every picture, drawn on a canvas, plus the live animation layer (traffic, crowds, the cone)
  audio.js       the music, ambience and sound effects, all synthesised
  ui.js          the screens: title, the game, endings, the collection, saving, sharing, results codes
preview/         the same game with a "Preview" badge, built from game/ (see below); not edited by hand
tools/           tests and helpers (never loaded by the game)
  check.js       balance: plays thousands of games with different kinds of player and checks the difficulty
  scan.js        story checks: sunny-run text, how often set pieces appear, the cone never trapping you
  browser.py     opens the real game in a browser at phone and desktop sizes and checks every feature
  depth.py       finds people drawn over someone nearer to you, or the wrong size for where they stand
  results.js     decodes the GRAN-... results codes friends send, and replays their runs
  build_preview.py   makes preview/ from game/
  test_all.sh    runs everything above
```

## Testing

```
bash tools/test_all.sh                 # everything (needs Node and Python with Playwright)
node tools/check.js                    # balance only
TAPS=1 node tools/check.js             # balance with every run a taps-aff run
node tools/results.js codes.txt        # read friends' results codes (add --runs for every step)
python3 tools/browser.py --shots       # also saves screenshots to tools/shots/
python3 tools/depth.py --shots         # depth check; marks any problems on screenshots in tools/shots/
```

## How changes go out

1. Change the files in `game/`.
2. Run `python3 tools/build_preview.py` and publish `preview/` to the private preview link.
3. Play it there. When it's right, publish `game/` to the main link.

Small art and wording tweaks can skip the preview with a screenshot instead.

## Things worth knowing

- **Choice order matters.** Results codes record choices by their position in a scene's list, so new choices go at
  the end of a list, and `GAME_VERSION` in `engine.js` goes up whenever choices or events change.
- **Every run is seeded**, so a run can be replayed exactly from its seed and its choices.
- **Every run wakes to its own morning** (`MORNINGS` in `story.js`): the meters start a few points apart, the jeans hold
  different change, and most mornings have something wrong with you that changes what helps. It comes from the seed, so
  results codes replay it; codes from before version 41 replay without one.
- **Progress is saved in the browser** (endings found, results, taps aff), per device, and never sent anywhere.
