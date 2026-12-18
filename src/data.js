export const styles = {
  minimal: {
    name: 'Minimal',
    img: 'img/minimal.jpg',
    palette: ['#111111', '#F4F4F2', '#9A9A9A', '#C19A6B'],
    search: 'minimalist outfit ideas',
    tag: 'minimaliststyle',
    tips: [
      'Stick to three colors per outfit, and make at least one of them black, white or grey.',
      "Fit beats brand. A $20 tee that fits will always look better than a $200 one that doesn't.",
      'Give every outfit one interesting thing: a chunky shoe, a good watch, an odd bag. Just one.',
    ],
  },
  street: {
    name: 'Streetwear',
    img: 'img/street.jpg',
    palette: ['#111111', '#F4F4F2', '#D7263D', '#6B7B3A'],
    search: 'streetwear outfit ideas',
    tag: 'streetwear',
    tips: [
      'Start with the shoes and build up. Most good streetwear fits are planned from the ground.',
      'Play with proportions: baggy pants with a fitted top, or the other way round. Rarely both baggy.',
      'A graphic tee works best when everything around it is plain.',
    ],
  },
  vintage: {
    name: 'Vintage',
    img: 'img/vintage.jpg',
    palette: ['#B5562B', '#D4A017', '#6F4E37', '#EFE6D2'],
    search: 'vintage thrift outfit',
    tag: 'vintagestyle',
    tips: [
      'Thrift by fabric, not by the size tag. Feel for wool, cotton and real leather first.',
      "Wear one old piece with modern basics so it doesn't turn into a costume.",
      "Check the men's racks for jackets and the women's racks for knitwear, whoever you are.",
    ],
  },
  tailored: {
    name: 'Tailored',
    img: 'img/tailored.jpg',
    palette: ['#1F2A44', '#3B3B3B', '#F4F4F2', '#A7C4E5'],
    search: 'how a suit should fit',
    tag: 'menswear',
    tips: [
      'Get things altered. Hemming pants and taking in a jacket costs way less than buying new.',
      'Jacket shoulders should end where yours do. Almost everything else can be fixed by a tailor.',
      'Match your leathers: belt and shoes in the same color.',
    ],
  },
  workwear: {
    name: 'Workwear',
    img: 'img/workwear.jpg',
    palette: ['#3C5A80', '#5B6236', '#B08D57', '#EDE8DD'],
    search: 'workwear outfit denim',
    tag: 'workwearstyle',
    tips: [
      'Buy rigid denim a little snug. It stretches as you break it in.',
      'Workwear is all texture: canvas, denim, flannel, chunky knits. Layer two of them.',
      'Boots plus a small cuff on the jeans is honestly most of the look.',
    ],
  },
  romantic: {
    name: 'Romantic',
    img: 'img/romantic.jpg',
    palette: ['#E8B4B8', '#EFE6D2', '#9CAF88', '#C8A2C8'],
    search: 'romantic feminine outfit ideas',
    tag: 'romanticstyle',
    tips: [
      'Pair one soft piece with one structured one, like a floral dress under a denim jacket.',
      'Lace, ruffles and puff sleeves are all great. Pick one of them per outfit.',
      'Small florals look calm, big florals look loud. Know which one you want.',
    ],
  },
  color: {
    name: 'Colorful',
    img: 'img/color.jpg',
    palette: ['#E63946', '#2541B2', '#FFC300', '#2A9D8F'],
    search: 'colorful outfit ideas',
    tag: 'colorfulstyle',
    tips: [
      'Pick two colors from opposite sides of the color wheel and let them clash on purpose.',
      'If the colors are loud, keep the shapes simple.',
      'Repeat a color twice, like a red bag and red socks, so it looks planned.',
    ],
  },
  quiet: {
    name: 'Quiet luxury',
    img: 'img/quiet.jpg',
    palette: ['#C19A6B', '#1F2A44', '#EFE6D2', '#3B3B3B'],
    search: 'quiet luxury outfit',
    tag: 'quietluxury',
    tips: [
      'No logos. The fabric should be the only thing anyone notices.',
      'Try tonal outfits: three shades of the same color, head to toe.',
      'Spend on coats and shoes. People notice those first.',
    ],
  },
  casual: {
    name: 'Casual',
    img: 'img/casual.jpg',
    palette: ['#3C5A80', '#F4F4F2', '#9A9A9A', '#5B6236'],
    search: 'casual outfit ideas',
    tag: 'casualstyle',
    tips: [
      'Upgrade the basics first: heavier tees, straight jeans, clean white sneakers.',
      'Roll your sleeves and cuff your jeans on purpose. Tiny details make basics look styled.',
      'An overshirt over a tee turns "clothes" into "an outfit".',
    ],
  },
}

export const colors = [
  ['Black', '#111111'], ['White', '#F4F4F2'], ['Grey', '#9A9A9A'], ['Charcoal', '#3B3B3B'],
  ['Navy', '#1F2A44'], ['Denim', '#3C5A80'], ['Sky', '#A7C4E5'], ['Cobalt', '#2541B2'],
  ['Olive', '#5B6236'], ['Sage', '#9CAF88'], ['Teal', '#2A9D8F'], ['Camel', '#C19A6B'],
  ['Brown', '#6F4E37'], ['Cream', '#EFE6D2'], ['Rust', '#B5562B'], ['Mustard', '#D4A017'],
  ['Yellow', '#FFC300'], ['Red', '#E63946'], ['Blush', '#E8B4B8'], ['Lilac', '#C8A2C8'],
]

export const platforms = {
  instagram: { name: 'Instagram', color: '#E1306C', search: (s) => `https://www.instagram.com/explore/tags/${s.tag}/` },
  tiktok: { name: 'TikTok', color: '#111111', search: (s) => `https://www.tiktok.com/search?q=${encodeURIComponent(s.search)}` },
  youtube: { name: 'YouTube', color: '#FF0000', search: (s) => `https://www.youtube.com/results?search_query=${encodeURIComponent(s.search)}` },
  x: { name: 'X', color: '#111111', search: (s) => `https://x.com/search?q=${encodeURIComponent(s.search)}` },
}

export const creators = [
  { name: 'Derek Guy', dresses: 'men', styles: ['tailored', 'quiet', 'workwear'], about: 'Long threads on menswear and tailoring, and why some clothes just look better.', links: { x: 'https://x.com/dieworkwear' } },
  { name: "Gentleman's Gazette", dresses: 'men', styles: ['tailored', 'quiet'], about: 'Classic menswear in a lot of detail, from suit fit to tie knots.', links: { youtube: 'https://www.youtube.com/@gentlemansgazette' } },
  { name: 'He Spoke Style', dresses: 'men', styles: ['tailored', 'quiet', 'casual'], about: "Brian Sacawa's videos on building a classic, grown-up wardrobe.", links: { youtube: 'https://www.youtube.com/@HeSpokeStyle' } },
  { name: "Teaching Men's Fashion", dresses: 'men', styles: ['casual', 'minimal', 'tailored'], about: 'Jose Zuniga breaks down simple outfit rules for guys starting out.', links: { youtube: 'https://www.youtube.com/@TeachingMensFashion' } },
  { name: 'Alex Costa', dresses: 'men', styles: ['casual', 'street'], about: 'Casual menswear and what actually goes with what.', links: { youtube: 'https://www.youtube.com/@AlexCosta' } },
  { name: 'Wisdom Kaye', dresses: 'men', styles: ['street', 'color', 'tailored'], about: 'Fearless outfits that mix runway pieces with streetwear.', links: { instagram: 'https://www.instagram.com/wisdm/', tiktok: 'https://www.tiktok.com/@wisdm8' } },
  { name: 'Bliss Foster', dresses: 'all', styles: ['minimal', 'street'], about: 'Smart breakdowns of designers and why their clothes work.', links: { youtube: 'https://www.youtube.com/@blissfoster' } },
  { name: 'Mina Le', dresses: 'women', styles: ['vintage', 'romantic'], about: 'Fashion history and commentary, with a soft spot for older silhouettes.', links: { youtube: 'https://www.youtube.com/@MinaLe' } },
  { name: 'bestdressed', dresses: 'women', styles: ['vintage', 'color', 'casual'], about: 'Thrifted, playful outfits and honest takes on trends.', links: { youtube: 'https://www.youtube.com/@bestdressed' } },
  { name: 'Jenn Im', dresses: 'women', styles: ['minimal', 'vintage', 'casual'], about: 'Clean outfits with a vintage streak, plus monthly lookbooks.', links: { youtube: 'https://www.youtube.com/@clothesencounters', instagram: 'https://www.instagram.com/imjennim/' } },
  { name: 'Justine Leconte', dresses: 'women', styles: ['minimal', 'quiet'], about: 'A designer explaining fabric, fit and how to build a wardrobe that lasts.', links: { youtube: 'https://www.youtube.com/@justineleconte' } },
  { name: 'Lizzy Hadfield', dresses: 'women', styles: ['minimal', 'casual'], about: 'Wearable minimal outfits and capsule wardrobe ideas.', links: { youtube: 'https://www.youtube.com/@LizzyHadfield' } },
  { name: 'Matilda Djerf', dresses: 'women', styles: ['casual', 'minimal', 'quiet'], about: 'Relaxed Scandinavian outfits in soft neutrals.', links: { instagram: 'https://www.instagram.com/matildadjerf/', tiktok: 'https://www.tiktok.com/@matildadjerf' } },
  { name: 'Jeanne Damas', dresses: 'women', styles: ['romantic', 'vintage'], about: 'Easy Parisian dresses and old-school prints.', links: { instagram: 'https://www.instagram.com/jeannedamas/' } },
  { name: 'Camille Charrière', dresses: 'women', styles: ['quiet', 'minimal'], about: 'Sharp, grown-up outfits built on really good basics.', links: { instagram: 'https://www.instagram.com/camillecharriere/' } },
  { name: 'Pernille Teisbaek', dresses: 'women', styles: ['minimal', 'quiet', 'casual'], about: 'Copenhagen street style: oversized tailoring and clean lines.', links: { instagram: 'https://www.instagram.com/pernilleteisbaek/' } },
  { name: 'Emili Sindlev', dresses: 'women', styles: ['color', 'romantic'], about: 'Bright colors, big shapes and zero fear of clashing.', links: { instagram: 'https://www.instagram.com/emilisindlev/' } },
  { name: 'Susie Lau', dresses: 'women', styles: ['color', 'vintage'], about: 'The Style Bubble writer, mixing prints, colors and designer finds.', links: { instagram: 'https://www.instagram.com/susiebubble/' } },
  { name: 'Leonie Hanne', dresses: 'women', styles: ['color', 'romantic'], about: 'Fashion week looks that go big on color and volume.', links: { instagram: 'https://www.instagram.com/leoniehanne/' } },
  { name: 'Bryanboy', dresses: 'all', styles: ['color', 'street'], about: 'One of the original fashion bloggers, still wearing the boldest stuff.', links: { instagram: 'https://www.instagram.com/bryanboy/', x: 'https://x.com/bryanboy' } },
  { name: 'Aimee Song', dresses: 'women', styles: ['casual', 'minimal'], about: 'Laid-back LA outfits and easy styling ideas.', links: { instagram: 'https://www.instagram.com/aimeesong/' } },
]
