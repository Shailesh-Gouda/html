# Redline

A fast arena survival shooter drawn like a blueprint. Hold the sheet against waves of red shapes, clear each wave, then pick one upgrade. Built with plain HTML, CSS and JavaScript. No build step, no dependencies, no external files.

## Controls

| Action  | Input                    |
|---------|--------------------------|
| Move    | W A S D or arrow keys    |
| Aim     | Mouse                    |
| Fire    | Hold left click          |
| Dash    | Space (you take no damage while dashing) |
| Upgrade | Click a choice, or press 1, 2, 3 |
| Restart | Click Restart, or press R on the end screen |

Best played on a desktop with a keyboard and mouse. Your best score is saved in the browser with `localStorage`.

## Files

```
index.html   page and menu screens
style.css    blueprint look and menu layout
script.js    game loop, enemies, upgrades, scoring
README.md    this file
```

## Run it locally

Open `index.html` in a browser. Or serve the folder:

```
npx serve .
```

## Host it

Everything is static, so any static host works. Keep `index.html` at the root of what you upload.

**GitHub Pages**
1. Create a repository and upload the four files to the root.
2. Go to Settings, then Pages.
3. Under Source, choose the `main` branch and the `/ (root)` folder, then Save.
4. Your game goes live at `https://<username>.github.io/<repo>/`.

**Netlify**: open app.netlify.com/drop and drag the folder onto the page.

**Vercel**: run `npx vercel` inside the folder, or import the repository. No settings needed.

## Tweak it

All the balance numbers sit near the top of `script.js`:
- `TYPES`: enemy size, health, speed and points
- `UPGRADES`: add or change upgrades
- Palette: the `--` variables in `style.css` and the colour constants at the top of `script.js`
