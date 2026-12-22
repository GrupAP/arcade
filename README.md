# GRUPAP Arcade

Every game GRUPAP has made, on one page: https://arcade.grupap.ec

![GRUPAP Arcade](og.png)

Static HTML, CSS and JavaScript. No build step, no dependencies, no CDN; the fonts are in `fonts/` under the SIL Open Font License.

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

- `data-state` is `playable`, `upcoming` or `fair`. The counters and the filter read it, so nothing else needs updating.
- `--neon` is the color of the cabinet.
- A playable game has `<a class="play" href="…">Jugar</a>`. The others have `<p class="cabinet__reason">` instead.
- `data-scene` names the function in `screens.js` that draws the cabinet's screen on a 128×96 canvas.

When SOMBRAP or ClubAP goes live, change its `data-state` to `playable`, its status text to `Jugable`, and replace the reason with the button.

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
