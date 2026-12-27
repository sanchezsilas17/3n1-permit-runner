# 3N1 Permit Runner Pro

Field app for Erica Sanchez, 3N1 Permit Runner, based in Calipatria, California.

This is a static site. It works on GitHub Pages and Vercel at a root domain or a `/3n1-permit-runner/` subpath because every link is relative.

## Open the app

- Field app: `index.html` (also `app.html`, `clean.html`)
- Pay / receipts / QR codes: `pay.html`
- Maps: `map.html`, `county-map.html`
- Google Earth: `earth.html`, `gearth.html`
- Public work page: `site.html`

Saved clients and jobs stay in the original browser key `n3-runner-v1`, with the same `n3-runner-v1-backup` copy. New job fields are added on top of the old records.

## Install on iPhone

1. Open the live site in Safari.
2. Tap Share, then Add to Home Screen.
3. The service worker caches the app so it can open offline after the first visit.

## Deploy

GitHub Pages: Settings → Pages → Deploy from branch `main` / root.

Vercel: import the repo as a static project with no build command. Output directory is the repo root.

## Local check

```bash
python3 -m http.server 8080
```

Then open `http://localhost:8080/`.
