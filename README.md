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

Every round is 6 words that get harder: first 2 or 3 the kids can see (👀), then 2 or 3 that flash and hide (⚡),
then 1 or 2 they only hear (👂). Silly String and Treasure Dig drop a treasure chest after every word, and the end of
the round opens the big reward chest (coins and a sticker).

Stuck? Tap the word to hear it again. After 2 wrong tries, or 15 seconds, the right letter glows and an arrow points to it.
A wrong letter just wobbles; nothing is lost.

## Controls (the same in every game)

- Left thumb: floating joystick anywhere on the left half of the screen.
- Right thumb: action button anywhere on the right half (drag it to aim in Silly String).
- Tap the word at the top to hear it again. Pause is top-left.
- Keyboard for testing: arrow keys or WASD, space bar, Esc.

## Play Together (up to 3 devices)

On one iPad open the game shelf, tap **Play Together**, then **Play Together** again: it shows a 3-picture code.
On the others tap **Play Together**, then **Join**, and tap the same pictures. The first iPad picks the game.
A phone can be the third player. Everyone needs the internet.

- Crash Dash is a friendly race. Silly String and Treasure Dig are team games: each child gets their own word and
  only sees their own letters, while the robots, crabs and treasure chests are shared.
- If an iPad goes to sleep or the Wi-Fi blinks, it reconnects by itself. If the first iPad pauses, everyone waits.
- No names are sent between devices, only each child's animal and colour.

The "room server" that passes messages between devices is a small Cloudflare Worker in `server/`
(`npx wrangler deploy` from that folder). Its address goes in `LIVE_SERVER` in `js/net.js`.
For testing on a computer: `npm run dev` in `server/`, and serve the main folder on `localhost`.

## Grown-ups corner

On the "Who is playing?" screen, press and hold the gear for 1.5 seconds. Per child you can set a name and
which words they get (3 letters, 4 letters, 5+ letters, or all). You can also add this week's extra words.
The built-in list lives in `js/words.js`.

Names are kept out of this repository: they are typed in the Grown-ups corner and saved on the device. An optional
`js/family.js` (ignored by git) can preset them: `window.FAMILY_NAMES = ['Name 1', 'Name 2', 'Name 3'];`

## Adding a game

Each game is one file in `js/games/` that calls `G.register({ id, title, land, icon, colors, bg, controls, create })`.
`create(init)` returns `{ update(dt), draw(ctx), drawScreen(ctx) }` plus the Play Together pieces listed at the top of
`js/team.js` (`init`, `myState`, `world`, `apply`, `hostEvent`, `event`), so every new game is multiplayer-ready. The engine (`js/engine.js`) provides the camera,
joystick and button, particles, sounds, coins, the spelling round (`G.spell`) and the reward chest.
Add the script tag to `index.html`, the file name to `sw.js`, and it appears on the shelf.

## Recorded voice

Spelling words are spoken from `voice/<word>.mp3`; the list is in `js/voice-list.js`.
Words without a recording (extra words added in the Grown-ups corner) use the device voice.
To add one: drop `voice/newword.mp3` in, add the word to `js/voice-list.js`, and bump `CACHE` in `sw.js`.
