# Hose Down

A pipe puzzle game. Rotate the tiles until water from the red tap reaches every pipe. Plain HTML, CSS and JavaScript. No build step, no dependencies, no external files.

## How it plays

- Tap a tile to rotate it a quarter turn. Pipes connected to the red tap turn blue.
- You win a level when every tile is blue.
- Each puzzle is generated at random and is always solvable. The board grows from 3x3 up to 8x8 as the level goes up.
- Par is the fewest taps needed for that puzzle. Beat it for a "Perfect".
- Reset restarts the same puzzle. New puzzle gives you a different one at the same level.
- Your level is saved in the browser (`localStorage`).

Works on phones, tablets and desktops, with touch, mouse and keyboard (Tab to a tile, then Enter or Space).

## Files

```
index.html   page shell
style.css    layout and look
script.js    puzzle generator, solver check, game logic
README.md    this file
```

## Run it locally

Open `index.html` in a browser. Or serve the folder:

```
npx serve .
```

## Host it

It is fully static, so any static host works. Keep `index.html` at the root of what you upload.

**GitHub Pages**
1. Create a repository and upload the four files to the root.
2. Go to Settings, then Pages.
3. Under Source, choose the `main` branch and the `/ (root)` folder, then Save.
4. The game goes live at `https://<username>.github.io/<repo>/`.

**Netlify**: open app.netlify.com/drop and drag the folder onto the page.

**Vercel**: run `npx vercel` inside the folder, or import the repository.

## Tweak it

- `sizeFor` in `script.js` sets how fast the board grows and its maximum size.
- The colours are the `--` variables at the top of `style.css`.
