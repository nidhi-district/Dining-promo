# Dining Promo — Figma plugin

Generates the District "bank rail" promo cards (120 × 136) in light mode, dark mode, or both, using logos that already live in the Figma file.

## Setup (one time)

```
npm install
npm run build        # or: npm run watch while editing code.ts
```

In the Figma desktop app, go to **Plugins → Development → Import plugin from manifest…** and pick `manifest.json` in this folder.

## Using it

1. Open the file that has the **Normal Logo** section and run **Plugins → Development → Dining Promo**.
2. Pick a logo. The plugin collects every logo image from the **Normal Logo** section and from the cards in **District - Bank Rail**, with duplicates removed. That's about 39 bank and payment logos, each named (HDFC Bank, Kotak 811, RuPay, and so on) so you can search for them. Logos marked **DM** are white versions meant for dark-mode cards. To name a new logo, add its image hash to `KNOWN_LOGOS` in `code.ts`.
   - To use a different set of logos, select its frame or section and click **Use selection as logo library**. **Default** switches back.
3. Fill in the top label (press Enter for a second line), the headline and the sub-line, or pick from the **Top label** and **Offer** dropdowns. The fields stay editable after you pick.
4. Choose **Light / Dark / Both** and a logo height (24 px by default; logos are capped at 96 px wide).
5. Click **Create** or press ⌘↵. The cards appear below what you have selected, or in the middle of the screen if nothing is selected.

### Editing existing cards
Select one or more cards the plugin made. Their values load into the form. Change any field and click **Update selected**. Each card keeps its own light or dark mode.

## Spec used
Corner radius 16 · 12 px padding and gap · Be Vietnam Pro (falls back to Inter if it isn't installed)
- Label: Medium 12/16, #77777E
- Headline: SemiBold 14/18
- Sub-line: Medium 11/14
- Light: white card, 1 px black stroke at 24 %
- Dark: #131316 card, 1 px white stroke at 8 %

## Icon
`icon.svg` / `icon.png` (128 × 128) is the plugin icon, and the same icon appears in the plugin's header. Plugins you run from Development show Figma's default icon in menus; upload `icon.png` when you publish the plugin.
