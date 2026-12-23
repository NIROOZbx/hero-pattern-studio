# Hero Pattern Studio

A browser-based procedural pattern generator for hero backgrounds, brand visuals and UI design.

## Features

- 12 procedural SVG pattern generators with deterministic seeds.
- Live hero preview and pattern-only mode.
- Color, density, scale, direction and headline safe-area controls.
- Organic frame, full-canvas, and side placements available for all 12 patterns.
- Randomize the current pattern or shuffle across all pattern types.
- SVG download and clipboard export; PNG export up to 3840 pixels on the long edge.
- Optional transparent backgrounds.

## Run locally

```sh
python3 -m http.server 8000 --directory dist
```

Open http://localhost:8000. No dependencies or backend are required.

## Deploy to Vercel

Import this repository, select the **Other** framework preset, leave the build command empty, and use `dist` as the output directory. No environment variables are required.

## Source

- `dist/index.html` — interface
- `dist/style.css` — styling
- `dist/patterns.js` — SVG pattern generation
- `dist/app.js` — controls, previews and exports


## Exploration workflow

- Generate nine candidate compositions and lock colors, pattern type, seed, geometry, or placement while randomizing.
- Save favorite settings locally and undo/redo edits during the session.
- Paste/import a hero locally, extract its colors, compare original vs pattern, and suggest protected regions (heuristic; review manually).
- Mix a second pattern, add SVG effects, and use motion with self-contained HTML or React/Framer component exports. Static SVG and PNG remain available; SVG filters may not be editable in Figma.
