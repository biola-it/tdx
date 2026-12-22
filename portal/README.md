# portal/

A new design for the IT Client Portal, on trial in the TDX **sandbox**.

**Nothing in production loads these files.** Production still uses `biola-scripts.js` and `biola-stylesheet.css` in the folder above, and neither has been changed.

| File | What it is |
|---|---|
| `portal.css` | The design's one style sheet. It loads after TDX's own styles. |
| `portal.js` | A small script: the page title band, the "On this page" list on articles, the right-hand column, keyboard support for accordions, and the same look inside TDX's article editor. Every step is optional; without the script the page still works. |
| `../images/photos/sky-plate-hero.jpg` | The homepage banner's picture. |

## How the sandbox loads them

TDX keeps only allowed `<script>` tags in its header box (it removes style-sheet links), so the design arrives as one script, and `portal.js` brings in `portal.css` from this folder itself.

Two things switch it on, both in sandbox TDAdmin:

1. Organization Settings > HTML Content Allowlists > Script Sources: an entry for `https://biola-it.github.io/tdx/portal/portal.js`
2. IT Client Portal > Site Settings > Client HTML Header: one line added after the `biola-scripts.js` line that is already there:

```html
<script src="https://biola-it.github.io/tdx/portal/portal.js"></script>
```

## To switch it off

Delete that one line from the header.

## Changing these files

A change pushed to `main` is live on the sandbox within a few minutes (browsers keep a copy for 10 minutes). The working copies, the notes behind the design and the tests are kept with the IT systems team's project files, not here.
