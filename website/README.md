# Website guide

This guide is for contributors who change the [devspec website](https://speclabs.github.io/devspec/). The site is plain HTML, CSS, and JavaScript without dependencies. This file is not published.

## See the site on your machine

```bash
python scripts/build_website.py
python -m http.server --directory build/website
```

Open `http://localhost:8000`. After a change, build again and reload the page.

## Where things are

| File | What it holds |
|---|---|
| `index.html` | The page: its text, install choices, commands, and questions |
| `404.html` | The page for an address that does not exist |
| `assets/site.css`, `assets/site.js` | Styles, settings, install steps, and copy buttons for the whole page |
| `assets/playground/routes.js` | The contract transitions, everything the agent says, and the examples |
| `assets/playground/rules.js` | What can happen at each step, and what it does to the record |
| `assets/playground/scene.js` | The train, the signals, the boxes, and the pictures of the agents |
| `assets/playground/ride.js` | The conversation, the answers, and playing by itself |
| `assets/playground/playground.css` | Styles for the playground only |
| `assets/share.png`, `assets/icon.png`, `assets/favicon.svg` | The picture for shared links, and the icons |
| `llms.txt`, `robots.txt`, `sitemap.md`, `sitemap.xml` | Files for language models and search engines |

`scripts/build_website.py` copies this folder and adds what must not be kept by hand: the version beside the name, `llms-full.txt`, the date in `sitemap.xml`, and a tag on each script and style link that changes with the file. The tag keeps a browser from pairing a new page with an old file.

## What to update

`tests/test_website.py` fails and names the difference when one of these is forgotten.

| When you change | Update |
|---|---|
| A transition in `devspec/contracts/` | The same transition in `routes.js`, and the examples when their route changes |
| A command, or its example in `docs/` | The command list in `index.html` |
| A prompt in `docs/cheat-prompts.md` | The same prompt in `index.html`, and the date its model names were checked in both |
| An agent host | The choices in `index.html`, `HOSTS` in `site.js`, and a picture in `scene.js` |
| A guide in `docs/` that is new or renamed | `GUIDES` in `scripts/build_website.py`, `llms.txt`, and `sitemap.md` |
| An answer under Questions | The same answer in the structured data at the top of `index.html` |
| `__version__` | Nothing here; the build fills it in |

Agent hosts get a fictional picture. Do not add their logos.

## Check a change

```bash
uv run python -m unittest tests.test_website
```

Then look at the page at 320 px, on a tablet, and on a wide monitor. Try it with the keyboard only, and with reduced motion switched on: then nothing may start by itself.

## Publish

`.github/workflows/website.yml` publishes the site when a change reaches `main`. Before the first time, set **Settings → Pages → Source** to **GitHub Actions**.
