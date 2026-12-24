# Our Little Christmas Home

A cozy interactive 2D pixel-art Christmas house built with **pure HTML5, CSS3, and Vanilla JavaScript (ES6+)** plus a locally vendored copy of Phaser (`js/vendor/phaser.min.js`).

It requires **no build step**, **no Node.js bundler**, **no React**, **no Vite**, and **no TypeScript** — it runs directly on **GitHub Pages** and any static web host.

## Structure

- `index.html` — Pure HTML5 entry point with immediate loading screen
- `css/style.css` — Pure CSS3 styling and unified decorative portrait frames
- `js/vendor/phaser.min.js` — Local Phaser library
- `js/houseData.js` — House layout, furniture, chairs, and event coordinates
- `js/dialogueData.js` — Character portraits and dialogue data
- `js/pathfinding.js` — Grid BFS pathfinding around furniture and chairs
- `js/textures.js` — Procedural pixel-art tiles, furniture, and chairless seated poses
- `js/audio.js` — Web Audio API soundscape (music, ambience, sound effects)
- `js/cinematicController.js` — 6-scene opening cinematic
- `js/santaEventController.js` — Santa Klaus Special Event
- `js/dinnerEventController.js` — Christmas Eve Family Dinner Event
- `js/houseScene.js` — Main interactive Phaser scene
- `js/letterData.js` — Personal letter text and handwritten SVG signature data
- `js/ui.js` — Vanilla JS DOM UI overlays and framed portraits
- `js/main.js` — Game bootstrap
- `assets/` — Sprites, portraits, and props

## Publishing on GitHub Pages

1. Commit and push the root files (`index.html`, `css/`, `js/`, `assets/`) to your GitHub repository's default branch (`main`).
2. Open the repository **Settings → Pages**.
3. Under **Build and deployment → Source**, select **Deploy from a branch**.
4. Choose your branch (e.g., `main`) and folder **`/ (root)`**, then click **Save**.
5. Wait a minute for GitHub Pages to publish your live URL.

## Local Preview

Open `index.html` directly, or run:

```bash
node server.js
```
