# Super Speller Arcade

Mini-games for kids aged 5 to 8 that sneak spelling practice into shooting, racing and treasure hunting.
Plain HTML, CSS and JavaScript: no build step, no accounts, no ads, nothing leaves the device.

## Play

Open `index.html` from any web server (for example `python3 -m http.server`, then visit `http://localhost:8000`).
Play in landscape on a phone or tablet. "Add to Home Screen" makes it full-screen and available offline.

## The games so far

| Game | What you do | Spelling |
| --- | --- | --- |
| Silly String Showdown | Spray goofy robots until they pop | Spray the letter balloons in order |
| Crash Dash Racers | Drive, boost, smash crates and bump rivals (parts fly off) | Drive through the right letter gate |
| Treasure Dig Island | Dig for buried gold with your shovel | Dig at the signpost with the next letter |

Every finished word drops a treasure chest. Three words finish a round and open the big reward chest (coins and a sticker).

## Controls (the same in every game)

- Left thumb: floating joystick anywhere on the left half of the screen.
- Right thumb: action button anywhere on the right half (drag it to aim in Silly String).
- Tap the word at the top to hear it again. Pause is top-left.
- Keyboard for testing: arrow keys or WASD, space bar, Esc.

## Grown-ups corner

On the "Who is playing?" screen, press and hold the gear for 1.5 seconds. Per child you can set:

- **Words**: 3 letters, 4 letters, 5+ letters, or all.
- **Help**: show the word, flash it then hide it, or listen only.

You can also add this week's extra words. The built-in list lives in `js/words.js`.

## Adding a game

Each game is one file in `js/games/` that calls `G.register({ id, title, land, icon, colors, bg, controls, create })`.
`create()` returns `{ update(dt), draw(ctx), drawScreen(ctx) }`. The engine (`js/engine.js`) provides the camera,
joystick and button, particles, sounds, coins, the spelling round (`G.spell`) and the reward chest.
Add the script tag to `index.html`, the file name to `sw.js`, and it appears on the shelf.
