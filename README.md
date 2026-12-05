# Hack Club QWERTY

A one-page site for the QWERTY YSWS: you ship a Java app or an HTML website that
runs on a BlackBerry, we ship a real BlackBerry phone.

A real BlackBerry Bold 9700 sits on a white page. Its screen is the site: a
homescreen with four apps.

| App | What it does |
| --- | --- |
| About | What QWERTY is, what counts, some examples |
| How it works | Steps, read from `content.json` |
| RSVP | Opens the RSVP link from `content.json` |
| Slack | Opens the Slack link from `content.json` |

## Run it

```sh
python3 -m http.server 5173
```

Then open <http://localhost:5173>.

The page fetches `content.json` for its copy, so use the server (opening
`index.html` directly still works, it just falls back to the built-in text).

## Controls

- `←` `→` `↑` `↓` move between apps; `Enter` opens the selected one.
- Inside an app: arrows / `PageUp` / `PageDown` / `Home` / `End` scroll,
  `Esc` or `Backspace` goes back.
- Hovering an app moves the highlight.
- The phone is live: the trackpad selects (drag to scroll or flick between
  apps), the back key and the end key both go home.
- Wheel over the phone scrolls the open app.

## Editing the content

All page text lives in [`content.json`](/Users/nirvaan/Developer/nodeprojects/qwerty-ysws/content.json):

- `meta.title` / `meta.description` — page title and meta description.
- `home.apps` — app labels and the RSVP/Slack URLs.
- `about` — About screen title, lead, sections, and footer note.
- `howItWorks` — How it works title, intro, steps, and footer.
- `hint` — the keyboard/touch hint under the phone.

Example:

```json
{
  "about": {
    "title": "About",
    "lead": "QWERTY is a Hack Club YSWS: you ship, we ship.",
    "sections": [
      { "heading": "You ship", "body": "A Java app or an HTML website that runs on a BlackBerry phone." }
    ],
    "note": "Open to all teens. Free."
  },
  "howItWorks": {
    "intro": "One line at the top.",
    "steps": [
      { "heading": "1. Do the thing", "body": "One short paragraph." }
    ],
    "footer": "Small grey line at the bottom."
  }
}
```

Add, remove, or reorder sections/steps and reload. Optional text fields can be left empty.

## Files

- `index.html` — the phone, the homescreen, the two app screens.
- `styles.css` — layout, BlackBerry OS styling, and the measured screen,
  trackpad and key overlays.
- `script.js` — focus, keys, trackpad, scrollbars, and content loader.
- `content.json` — all page text and app links.
- `assets/blackberry-bold-9700.webp` — the photo.

## Icons

The app icons come from [Hack Club's icon set](https://icons.hackclub.com):

- About — `info`
- How it works — `list-bulleted`
- RSVP — `checkmark`
- Slack — the Slack logo, drawn inline

The Hack Club ones are inlined as SVG paths with `fill="currentColor"`, so they
pick up the tile's white glyph colour and need no network request. To swap one,
copy the path from <https://icons.hackclub.com> (viewBox `0 0 32 32`).

Two of the originals are not centred in their own 32×32 viewBox, so their paths
carry a small `transform` to sit dead centre in the tile:

- `list-bulleted` — `translate(-1 0.06)`
- `checkmark` — `translate(-5.84 0.74) scale(1.12)`

## Type

[LINE Seed JP](https://fonts.google.com/specimen/LINE+Seed+JP) (400 / 700) from
Google Fonts, loaded in `index.html` with `preconnect` and `preload` for the
Latin subsets. The fallback stack is `"Hiragino Sans", "Helvetica Neue",
Helvetica, Arial, sans-serif`, so the page still works offline.

## Photo

"BlackBerry Bold9700 TRSP.png" by 個人, public domain, via Wikimedia Commons:
<https://commons.wikimedia.org/wiki/File:BlackBerry_Bold9700_TRSP.png>

Resized to 900 px wide and saved as WebP. The screen, trackpad and key overlays
are positioned in percentages measured off the original image, so everything
scales with the photo.
