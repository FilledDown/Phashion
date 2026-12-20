# Phashion

Swipe through real outfits, pick the jeans, tops, jackets and shoes you'd actually wear, and Phashion works out your style. You get your fit, your aesthetic mix, the brands in your budget, creators who dress like that, and outfits built from photos of your own closet.

### run it
Static site, no build step:

```
python -m http.server 8000
```

then open http://localhost:8000. It has to be served (ES modules and `fetch` for the data files don't work from `file://`).

Tests:

```
npm test
```

### how it works
- The swipe deck adapts as you go. Every outfit is tagged with its aesthetic, fit, jeans cut and season. Likes and nopes move scores per tag. The next card is the one whose tags it has seen least, so 16 swipes cover a lot of ground instead of showing you the same look over and over.
- The wardrobe step is one screen of drawn garments (6 jeans cuts, 7 tops, 6 jackets, 6 shoes), up to two favorites each. The drawings are generated from measurements in `src/flats.js`. A picked cut always beats what the swipes hinted at.
- Brands come from `data/brands.json`: 51 brands with a price tier, the aesthetics they fit and the cuts they're known for. Ranking is cosine similarity on aesthetics plus a bonus for matching cuts and fits. The bonus only applies once the brand's style actually overlaps yours, and nothing over budget shows up.
- `data/creators.json` holds the hand-checked creators that the matching uses. With a YouTube Data API key (entered in the app, kept in localStorage), `src/youtube.js` searches videos for your exact style. Channels that show up across several of your searches rank higher, and giant channels get pushed down so smaller creators surface. The "Go deeper" searches open TikTok, Pinterest, Instagram and YouTube with queries built from your results.
- The creator directory on the home page is about a thousand real fashion bloggers, influencers, stylists, editors and designers pulled from Wikidata (people with an Instagram, TikTok or YouTube handle on their entry). Photos are their Wikimedia Commons pictures, shrunk and saved in `img/people`, with every author and license in `img/people/CREDITS.txt`.
- Closet photos go into IndexedDB and never leave the device. Each photo's color is read by clustering the middle of the image in OKLab and throwing out whatever matches the border (usually the floor or wall). Outfits are every top × bottom (× jacket), plus the best-matching shoes. They're scored on color harmony (neutrals go with anything, close hues work, clashing hues don't), on whether the item is a type you picked, and on the colors you liked while swiping.

### adding data
- Outfits: add a photo to `img/` and a row to `data/outfits.json` with its tags.
- Creators and brands: add rows to their JSON files. `logo` and `avatar` are optional paths under `img/brands` and `img/creators`; without one the card shows initials. Brand cards borrow the outfit photo from `data/outfits.json` that shares the most aesthetics with the brand.

The tests check that every row uses known tags.

Photo credits are in `img/CREDITS.txt` and `img/people/CREDITS.txt`.
