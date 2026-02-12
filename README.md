# Floppy Bird (Web)

A simple Flappy Bird-style game built with static files:

- `index.html`
- `style.css`
- `game.js`

## Run locally

Because browsers block some local file features, use a tiny local server:

```bash
cd /Users/judefernandez/gitprojects/FloppyBird
python3 -m http.server 8000
```

Open `http://localhost:8000`.

## Deploy on GitHub Pages

1. Create an empty GitHub repo (for example: `floppy-bird-web`).
2. Run:

```bash
cd /Users/judefernandez/gitprojects/FloppyBird
git init
git add .
git commit -m "Add static Floppy Bird web game"
git branch -M main
git remote add origin https://github.com/<YOUR_USERNAME>/floppy-bird-web.git
git push -u origin main
```

3. In GitHub: `Repo -> Settings -> Pages`:
   - `Source`: **Deploy from a branch**
   - `Branch`: **main**
   - `Folder`: **/(root)**

4. Your game URL will be:

`https://<YOUR_USERNAME>.github.io/floppy-bird-web/`

## Controls

- `Space` or `Arrow Up`
- Tap/click on the game area
