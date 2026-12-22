# GRUPAP Arcade

Every game GRUPAP has made, on one page: https://arcade.grupap.ec

![GRUPAP Arcade](og.png)

Static HTML, CSS and a few lines of JavaScript for the filter. No build step, no dependencies, no CDN; the fonts are in `fonts/` under the SIL Open Font License (Press Start 2P for the sign and labels, Jersey 10 for the cabinet names, Chakra Petch for text).

Each cabinet shows a real screenshot of its game, in `covers/`.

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

- `data-state` is `playable`, `upcoming` or `fair`. It sets the color of the status tag, and the counters and the filter read it, so nothing else needs updating. An `upcoming` cabinet has its sign switched off.
- `--neon` is the color of the cabinet: its marquee, side trim and screen glow.
- The screen is a 16:9 screenshot in `covers/`, at 960×540 (`<name>.webp`) and 640×360 (`<name>-640.webp`).
- A playable game has `<a class="coin" href="…">Jugar</a>` next to the joystick. The others have `<p class="cabinet__reason">` instead, and an upcoming game can put a `<p class="tape">` across its screen.

When SOMBRAP or ClubAP goes live, change its `data-state` to `playable`, its tag to `Jugable`, drop the tape, and replace the reason with the button.

### Covers

Take the screenshot at 1280×720, crop to the part that shows the game if it reads too small, and convert it:

```bash
magick shot.png -resize 960x540^ -gravity north -extent 960x540 -quality 78 covers/game.webp
magick shot.png -resize 640x360^ -gravity north -extent 640x360 -quality 74 covers/game-640.webp
```

PeleAP and BombTaws come from their public pages. SOMBRAP, ClubAP and Bootcamp Arcade are not online, so their covers were taken by running each repo locally (`npm run dev`).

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
