# Dining Promo — Figma plugin

Generates four cards for each offer: District Light, District Dark, Zomato Light, and Zomato Dark. Choose the vertical Bank Rail or horizontal Crystal layout. The plugin interface stays light.

## Setup (one time)

```
npm install
npm run build        # or: npm run watch while editing code.ts
```

In the Figma desktop app, go to **Plugins → Development → Import plugin from manifest…** and pick `manifest.json` in this folder.

## Using it

1. Open a Figma Design file and run **Plugins → Development → Dining Promo**.
2. Click **Logo** to open the library, pick a logo, and click **Done**. The plugin collects artwork from the **Normal Logo** section and the cards in **District - Bank Rail**, with duplicates removed. Search by name to find a logo. Entries marked **DM** are meant for dark-mode cards. To name a discovered logo, add its image hash to `KNOWN_LOGOS` in `code.ts`.
   - Click **Upload logos** and choose PNG, JPG, or SVG files. Each logo takes its name from the filename. When connected to the team library, uploads are available across files. With no team service configured, uploads stay in the current file.
   - To remove an entry, select it, click **Delete selected logo**, and confirm. Deleting an **LM/DM** entry removes both versions from the picker. Deleting a team upload removes it from the shared library. Existing promo cards keep their artwork.
3. Choose **Bank Rail** or **Crystal** above the live preview. Bank Rail has a top label, a logo, a headline, and a sub-line. Crystal puts the logo beside the headline and sub-line.
   - Crystal includes 21 built-in cropped logo pairs from the reference file. Switching layouts selects the matching logo when one is available. Crystal logos fit a 48 × 32 px area and keep their proportions.
4. Enter the copy or choose a preset. In Crystal, the offer preset fills the headline and leaves the sub-line available for details such as “using Flex credit card”.
5. Click **Create 4 cards** or press ⌘↵. The four cards appear in two rows below the selection, or in the middle of the screen if nothing is selected. District is on the first row, Zomato on the second, light on the left, and dark on the right.

### Editing existing cards
Select one or more cards the plugin made. Their values load into the form. Change any field and click **Update selected**. Each card keeps its brand, layout, and light or dark appearance. Cards created before this update are treated as District Bank Rail cards.

## Share uploads across Figma files

Run the service with Node.js 22.13 or newer behind your team's HTTPS endpoint. Use a persistent volume for the SQLite database and keep the randomly generated access key in the host's secret manager.

| Environment variable | Purpose |
| --- | --- |
| `DINING_LIBRARY_KEY` | Required team access key. Generate it with `openssl rand -hex 32`. |
| `DINING_LIBRARY_DB` | Path to the SQLite database on persistent storage. Defaults to `dining-logos.sqlite`. |
| `DINING_LIBRARY_BIND` | Bind address. Defaults to `127.0.0.1`. Set `0.0.0.0` if required by your hosting platform behind HTTPS. |
| `PORT` | Service port. Defaults to `8787`. |

1. Start the service with `npm run library:serve`.
2. Run `npm run configure:library -- https://your-team-logo-host.example` and `npm run build`. This sets the origin in the plugin and its Figma network allowlist.
3. Distribute the rebuilt plugin. In **Logo → Connect**, each teammate enters the library access key. The picker refreshes when opened and every 30 seconds while it is open.

For a local Figma development plugin, use `http://localhost:8787` as the origin. Team uploads are stored as transparent PNGs at up to 256 px per side. Existing file uploads can be shared by uploading the originals after connecting to the team library.

## Spec used
- Bank Rail is 120 × 136 for District and 120 × 134 for Zomato.
- Crystal is 280 × 70 for both brands.
- District uses Be Vietnam Pro. Zomato uses Our Lexend. The plugin uses Lexend or Inter when the reference font is unavailable and reports substitutions after creating cards.

## Icon
`icon.svg` / `icon.png` (128 × 128) is the plugin icon, and the same icon appears in the plugin's header. Plugins you run from Development show Figma's default icon in menus; upload `icon.png` when you publish the plugin.
