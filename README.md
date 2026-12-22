# GRUPAP Arcade

Every game GRUPAP has made, on one page: https://arcade.grupap.ec

![GRUPAP Arcade](og.png)

Static HTML, CSS and JavaScript. No build step, no dependencies, no CDN.

- `index.html`: the sign and one cabinet per game.
- `filter.js`: the counters that double as the filter.
- `machines.js`: what moves. The screens cycle through real screenshots, the characters talk, the bomb timer runs and the coin slot takes coins. Under reduced motion the screens stay on their first image and the CSS animations stop.
- `covers/`: real screenshots of each game.
- `buddies/`: the characters, taken from the art of each game.
- `fonts/`: Press Start 2P, Jersey 10 and Chakra Petch under the SIL Open Font License, Permanent Marker under Apache 2.0.

## Games

| Game | Status on the page | Link |
| --- | --- | --- |
| PeleAP | Jugable | https://grupap.github.io/pelea/ |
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
- `<button class="buddy">` is the character on top. `data-line` is what it says when it comes into view or is tapped.
- A playable game has `<a class="coin" href="…">Jugar</a>` next to its own control: a camera for PeleAP, a timer for BombTaws. The others have a taped `<p class="note">` that says why they are not playable.

When SOMBRAP or ClubAP goes live, change its `data-state` to `playable`, its tag to `Jugable`, and replace the note with the button.

### Screenshots

Take them at 1280×720, crop to the part that shows the game if it reads too small, and convert:

```bash
magick shot.png -resize 800x450! -quality 80 covers/game-1.webp
```

PeleAP and BombTaws come from their public pages. SOMBRAP, ClubAP and Bootcamp Arcade are not online, so theirs were taken by running each repo locally (`npm run dev`).

## Publishing

GitHub Pages serves the root of `main`. Every push to `main` publishes.

If Pages is ever turned off: Settings → Pages → Deploy from a branch → `main`, `/ (root)`.

### Domain

The `CNAME` file sets the custom domain to `arcade.grupap.ec`. The DNS of `grupap.ec` is on Cloudflare. There, add this record as **DNS only** (grey cloud), so GitHub can issue the certificate:

| Type | Name | Value |
| --- | --- | --- |
| CNAME | `arcade` | `grupap.github.io` |

Then, in Settings → Pages, wait for the DNS check to pass and turn on **Enforce HTTPS**. The certificate can take up to a day.

Until that record exists, `https://grupap.github.io/arcade/` redirects to `arcade.grupap.ec`, which does not open.
