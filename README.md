# Ruiqi Liu · 刘瑞奇

A bilingual academic homepage, published at [handsome-rich.github.io](https://handsome-rich.github.io/).

This repository contains the static publication files. GitHub Pages serves the `main` branch from the repository root. No package installation or build step is required.

## Local preview

```sh
python3 -m http.server 8000
```

Open `http://localhost:8000/`.

## Page files

- `index.html`: bilingual page content and metadata
- `style.css`: responsive layout and styling
- `app.js`: language toggle, navigation, news scrolling, and figure viewer
- `assets/`: profile photo, paper figures, institution logos, and BibTeX citations
- `.nojekyll`: serve the prebuilt static files directly

The page uses Trebuchet MS/Helvetica system fonts and runs entirely in the browser.
