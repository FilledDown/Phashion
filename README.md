# Phashion

Pick the looks you'd wear, drop in a few outfit photos, and Phashion matches you with fashion creators on Instagram, TikTok, YouTube and X who dress the same way. It also gives you style tricks for your picks and live searches for each platform.

Live: https://filleddown.github.io/phashion/

## Run it

No build step, no dependencies. Any static server works:

```
python -m http.server 8000
```

then open http://localhost:8000. Opening `index.html` straight from disk won't work because it uses ES modules.

Tests (Node 18+):

```
npm test
```

## How the matching works

- Your picks become a style vector: your first pick counts the most. Each creator gets one too, from the styles they're known for. The two are compared with cosine similarity.
- Uploaded photos get shrunk to 80px, and the middle of the frame (where the outfit usually is) gets clustered with k-means in OKLab. Skin-colored pixels are skipped. Each cluster snaps to the nearest of 20 named clothing colors.
- Those colors get checked against every creator's style palettes. Color is 25% of the score, style is 75%.
- Menswear/womenswear only lowers a score. It never hides anyone.

Photos never get uploaded anywhere. Everything runs in the browser, and your answers are saved in localStorage.

## Files

- `src/data.js`: styles, tips, colors and the creator list
- `src/match.js`: OKLab conversion and ranking
- `src/palette.js`: reading colors out of photos
- `src/app.js`: the UI

The creator list is hand-picked and only links to public profiles. Photos are CC0 from StockSnap, credited in `img/CREDITS.txt`.
