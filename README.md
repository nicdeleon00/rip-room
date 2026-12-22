# Rip Room

A free-play Pokémon pack ripping game in the style of online rip sites. Pick a pack, tear it open and see what you pull: mostly bulk, with rare big hits.

- **Free credits only.** Credits are unlimited, free and worth nothing. No real money, purchases or cash out.
- **Real cards.** Seven packs built from full set lists (Scarlet & Violet 151, Surging Sparks, Destined Rivals, Prismatic Evolutions, Evolving Skies, Base Set and Base Set Shadowless) with TCGplayer market prices from Dec 22, 2026.
- **Provably fair.** Each rip commits to a SHA-256 hash of a server seed first. `HMAC_SHA256(server seed, "client seed:nonce")` picks the rarity (first 4 bytes) and the card inside it (next 4 bytes). The seed is revealed after the rip, and the page has a verifier.
- **Binder.** Keep or sell back pulls at 85% of value. Saves in your browser.

It's a static site: open `index.html`, or serve the folder with GitHub Pages.

## Data

`data.js` is a fixed snapshot of card names, numbers, rarities and prices taken from the Comps tracker's published data, which comes from the free [Open TCG API](https://openapi.tcgtracking.com/) by TCGTracking. Card images load at runtime from TCGplayer's image CDN by product id; none are stored here.

Pokémon and card images are © their respective owners. This is a fan project, not affiliated with Nintendo, The Pokémon Company or TCGplayer.
