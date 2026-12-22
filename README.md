# GRUPAP Arcade

Every game GRUPAP has made, on one page: https://arcade.grupap.ec

![GRUPAP Arcade](og.png)

Static HTML, CSS and JavaScript. No dependencies, no CDN. The only step before publishing is `./stamp.sh`.

- `index.html`: the sign and one cabinet per game.
- `filter.js`: the counters that double as the filter.
- `machines.js`: what moves. The screens cycle through real screenshots, the characters talk, the bomb timer runs and the coin slot takes coins. Under reduced motion the screens stay on their first image and the CSS animations stop.
- `dino.html`, `dino.css`, `dino.js`: GRUPAP Dino, the runner that lives in this repo. Canvas only. The best score is in `localStorage` under `grupap-dino-best`, and the home cabinet reads it.
- `dino-sprites.js`: its sprites, drawn as text grids over one palette. `buddies/dino.webp` and `buddies/bug.webp` are the same sprites at 8×.
- `stamp.sh`: writes the content hash of every stylesheet and script into its link in `index.html` and `dino.html`.
- `covers/`: real screenshots of each game.
- `buddies/`: the characters, taken from the art of each game.
- `fonts/`: Press Start 2P, Jersey 10 and Chakra Petch under the SIL Open Font License, Permanent Marker under Apache 2.0.

## Games

| Game | Status on the page | Link |
| --- | --- | --- |
| PeleAP | Jugable | https://grupap.github.io/pelea/ |
| GRUPAP Dino | Jugable | `dino.html` |
| BombTaws | Modo práctica (its duel server is not running) | https://bombtaws.vercel.app/ |
| SOMBRAP | Próximamente (its server is down) | none |
| ClubAP | Próximamente (needs its multiplayer server) | none |
| Bootcamp Arcade | Arcade de feria (played at the booth, no public demo) | none |

## Run it

```bash
python3 -m http.server 8000
```

Open http://localhost:8000.

## Add or change a game

Each game is one `<article class="cabinet">` in `index.html`.

- `data-state` is `playable`, `upcoming` or `fair`. It sets the color of the status tag, and the counters and the filter read it. An `upcoming` cabinet has its sign switched off.
- `--neon` is the color of the cabinet.
- The screen shows `covers/<name>-1.webp`; `data-frames` lists the screenshots it cycles through after that.
- `<div class="cabinet__stage">` is the scene inside the top of the card. It clips whatever is in it, so characters never leave their card.
- `<button class="buddy">` is the character on the stage. `data-line` is what it says when it comes into view or is tapped.
- `cabinet--wide` takes two columns from 600px up. `cabinet--full` next to it takes the whole row. One wide cabinet, one full and four normal ones fill the rows at two and at three columns.
- A playable game has `<a class="coin" href="…">Jugar</a>` next to its own control: a camera for PeleAP, a timer for BombTaws. The others have a taped `<p class="note">` that says why they are not playable.

When SOMBRAP or ClubAP goes live, change its `data-state` to `playable`, its tag to `Jugable`, and replace the note with the button.

### Screenshots

Take them at 1280×720, crop to the part that shows the game if it reads too small, and convert:

```bash
magick shot.png -resize 800x450! -quality 80 covers/game-1.webp
```

PeleAP and BombTaws come from their public pages. SOMBRAP, ClubAP and Bootcamp Arcade are not online, so theirs were taken by running each repo locally (`npm run dev`).

## Publishing

Run `./stamp.sh` after changing any stylesheet or script, and commit the pages it updates. Hosts let browsers keep CSS and JavaScript for up to an hour while the HTML is always fresh. Without a new hash in the link, a returning visitor gets the new HTML with the old CSS, and the page looks broken.

GitHub Pages serves the root of `main`. Every push to `main` publishes.

If Pages is ever turned off: Settings → Pages → Deploy from a branch → `main`, `/ (root)`.

### Domain

The `CNAME` file sets the custom domain to `arcade.grupap.ec`. The DNS of `grupap.ec` is on Cloudflare. There, add this record as **DNS only** (grey cloud), so GitHub can issue the certificate:

| Type | Name | Value |
| --- | --- | --- |
| CNAME | `arcade` | `grupap.github.io` |

Then, in Settings → Pages, wait for the DNS check to pass and turn on **Enforce HTTPS**. The certificate can take up to a day.

Until that record exists, `https://grupap.github.io/arcade/` redirects to `arcade.grupap.ec`, which does not open.
