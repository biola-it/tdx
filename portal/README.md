# portal/

A new design for the IT Client Portal, on trial in the TDX **sandbox**.

**Nothing in production loads these files.** Production still uses `biola-scripts.js` and `biola-stylesheet.css` in the folder above, and neither has been changed.

| File | What it is |
|---|---|
| `portal.css` | The design's one style sheet. It loads after TDX's own styles. |
| `portal.js` | A small script: the page title band, the "On this page" list on articles, the right-hand column, keyboard support for accordions, and the same look inside TDX's article editor. Every step is optional; without the script the page still works. |
| `../images/photos/sky-plate-hero.jpg` | The homepage banner's picture. |

## How the sandbox loads them

In sandbox TDAdmin > IT Client Portal > Site Settings > Client HTML Header:

```html
<link rel="preconnect" href="https://use.typekit.net" crossorigin>
<link rel="stylesheet" href="https://biola-it.github.io/tdx/portal/portal.css">
<script src="https://biola-it.github.io/tdx/biola-scripts.js"></script>
<script src="https://biola-it.github.io/tdx/portal/portal.js"></script>
```

The third line is the one that was already there.

## To switch it off

Put the header back to that one line:

```html
<script src="https://biola-it.github.io/tdx/biola-scripts.js"></script>
```

## Changing these files

A change pushed to `main` is live on the sandbox within a few minutes (browsers keep a copy for 10 minutes). The working copies, the notes behind the design and the tests are kept with the IT systems team's project files, not here.
