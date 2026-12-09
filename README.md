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

## Share logos through Zomato Google Drive

The Drive library uses the supplied **Dining-promo** folder and its **Bank Rail** and **Crystal** subfolders. Teammates sign in with their Zomato Google Workspace account in their browser. The service verifies the Google-hosted domain and uses each person's existing Drive permissions. Uploads go to the selected layout folder as transparent PNGs at up to 256 px per side. Deleting a logo moves it to Drive trash, including both versions when the picker shows an LM/DM pair.

### One-time setup

1. In a Zomato-owned Google Cloud project, enable the Google Drive API and configure an **Internal** Google Auth audience. Create a **Web application** OAuth client. Add `https://your-team-logo-host.example/auth/callback` as its authorized redirect URI, substituting the actual service origin.
2. Run the service with Node.js 22 or newer behind the same HTTPS origin. Keep the OAuth client secret in the host's secret manager.

| Environment variable | Purpose |
| --- | --- |
| `DINING_LIBRARY_ORIGIN` | Exact HTTPS origin of the service. |
| `DINING_GOOGLE_CLIENT_ID` | Web client ID from the internal Google Auth app. |
| `DINING_GOOGLE_CLIENT_SECRET` | Web client secret, supplied to the service only. |
| `DINING_DRIVE_FOLDER_ID` | Optional override for a test folder containing the same two subfolders. Uses the Dining-promo folder by default. |
| `DINING_LIBRARY_BIND` | Bind address. Defaults to `127.0.0.1`. Set `0.0.0.0` if required by your hosting platform behind HTTPS. |
| `PORT` | Service port. Defaults to `8787`. |

3. Start the service with `npm run library:serve`.
4. Run `npm run configure:library -- https://your-team-logo-host.example` and `npm run build`. Distribute the rebuilt plugin. When prompted, each teammate clicks **Sign in with Google**. The picker refreshes when opened and every 30 seconds while it is open.

#### Deploying on Render or Railway

`render.yaml` and `railway.json` deploy the service from this repository with `npm start`, a `/health` check, and one instance, because sign-in sessions are held in memory. On these hosts the service listens on all interfaces and uses the assigned public address, so `DINING_LIBRARY_ORIGIN` is needed only for a custom domain. Set `DINING_GOOGLE_CLIENT_ID` and `DINING_GOOGLE_CLIENT_SECRET` in the host's dashboard. On Railway, generate a public domain under the service's networking settings.

If a teammate sees **Google Drive isn’t set up for this build**, they are running a copy built without the service address. The published or distributed copy must be rebuilt with the HTTPS origin from step 4. After signing in, the picker shows the signed-in account or a Drive access error.

Google exposes a broad Drive consent scope for listing and modifying files that were uploaded outside this app. The service restricts its Drive operations to the two logo folders and discards Google access tokens when sessions expire or the service restarts. Google accounts with viewer access can use logos and need write or trash permission for the corresponding action. For local development, configure `http://localhost:8787` and register `http://localhost:8787/auth/callback` on the OAuth client.

## Spec used
- Bank Rail is 120 × 136 for District and 120 × 134 for Zomato.
- Crystal is 280 × 70 for both brands.
- District uses Be Vietnam Pro. Zomato uses Our Lexend. The plugin uses Lexend or Inter when the reference font is unavailable and reports substitutions after creating cards.

## Icon
`icon.svg` / `icon.png` (128 × 128) is the plugin icon, and the same icon appears in the plugin's header. Plugins you run from Development show Figma's default icon in menus; upload `icon.png` when you publish the plugin.
