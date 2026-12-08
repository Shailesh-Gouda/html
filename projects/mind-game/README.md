# Pop Quiz (Unfair)

A short, funny mind game. Ten trick questions, three strikes, and a quiz that roasts you for every wrong answer. Plain HTML, CSS and JavaScript. No build step, no dependencies, no external files.

## How it plays

- Each run picks 10 random questions from a pool of 16.
- Most are trick questions with a 14 second timer.
- Some are action questions: tap a circle exactly 7 times, or do nothing for 4 seconds.
- Three wrong answers and you are expelled. Finish all ten and you get a report card.
- Your best score is saved in the browser (`localStorage`).

Works on phones, tablets and desktops. It is built mobile first, with large tap targets and safe-area padding for notched screens.

## Files

```
index.html   page shell
style.css    notebook-paper look, responsive layout
script.js    questions, game logic, grades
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

## Add your own questions

Open `script.js` and add an entry to the `Q` list:

```js
{ q: 'Your question?', o: ['Option A', 'Option B', 'Option C', 'Option D'], a: 'Option B', why: 'The funny explanation.' }
```

`a` must match one of the options exactly. Change the roast lines in `WRONG` and `RIGHT`, or the grades in `GRADES`.
