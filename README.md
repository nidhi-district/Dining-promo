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

## Team logos

The team's bank logos are bundled into the plugin from the [Dining-promo Drive folder](https://drive.google.com/drive/folders/1trOXW2qliiGD-2O1qLyNQCi__oDUy_s_), so everyone who loads the plugin sees them with no sign-in. They replace a file's own logos in each layout they cover. Logos uploaded in the plugin stay in that Figma file.

To update them after the Drive folder changes:

1. In Drive, right-click the folder and choose **Download**.
2. Run `npm run bundle:logos -- ~/Downloads/<downloaded zip or folder>`, then `npm run build`. This needs macOS, which converts each image to a PNG of at most 256 px per side.
3. Share the rebuilt plugin with the team, or publish a new version.

Files go in the **Bank Rail** and **Crystal** subfolders. A file whose name ends in `Dark`, `DM` or `White`, such as `HDFC Bank - Dark.png`, is the dark-card version of the logo with the same name.

## Spec used
- Bank Rail is 120 × 136 for District and 120 × 134 for Zomato.
- Crystal is 280 × 70 for both brands.
- District uses Be Vietnam Pro. Zomato uses Our Lexend. The plugin uses Lexend or Inter when the reference font is unavailable and reports substitutions after creating cards.

## Icon
`icon.svg` / `icon.png` (128 × 128) is the plugin icon, and the same icon appears in the plugin's header. Plugins you run from Development show Figma's default icon in menus; upload `icon.png` when you publish the plugin.
