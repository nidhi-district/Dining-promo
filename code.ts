// Dining Promo — generates District "bank rail" promo cards (120×136) in light / dark mode,
// using logo images that already live in the file (the "Normal Logo" section by default).

// ---------- Design tokens (read from the reference cards in the Promo page) ----------
type RGB3 = { r: number; g: number; b: number };
type Theme = 'light' | 'dark';

const CARD_W = 120;
const CARD_MIN_H = 136;
const PAD = 12;
const GAP = 12;
const INNER_W = CARD_W - PAD * 2; // 96
const RADIUS = 16;
const PAIR_GAP = 40; // gap between light & dark cards when generating both

const LABEL_GREY: RGB3 = { r: 0.4651, g: 0.4651, b: 0.4949 };

const THEMES: Record<Theme, { bg: RGB3; stroke: RGB3; strokeOpacity: number; headline: RGB3; sub: RGB3 }> = {
  light: {
    bg: { r: 1, g: 1, b: 1 },
    stroke: { r: 0, g: 0, b: 0 },
    strokeOpacity: 0.24,
    headline: { r: 0.0745, g: 0.0745, b: 0.0863 },
    sub: { r: 0.3295, g: 0.3295, b: 0.3505 },
  },
  dark: {
    bg: { r: 0.0745, g: 0.0745, b: 0.0863 },
    stroke: { r: 1, g: 1, b: 1 },
    strokeOpacity: 0.08,
    headline: { r: 0.9686, g: 0.9686, b: 0.9686 },
    sub: { r: 0.6464, g: 0.6464, b: 0.6736 },
  },
};

// Reference logo section in the "1-Nidhi-Workspace" file. Other files fall back to name search.
// Logos are collected from both the "Normal Logo" section and the existing "District - Bank Rail" cards.
const DEFAULT_LOGO_SOURCE_IDS = ['4081:7013', '4081:5955'];
const LOGO_SECTION_NAME_HINT = /logo|bank rail/i;

// Friendly names for the logo images in the file, keyed by image hash.
// `dark: true` = white/light artwork meant for dark-mode cards.
const KNOWN_LOGOS: Record<string, { name: string; dark?: boolean }> = {
  '921676266bc8c3f0356d9dd4296690a12e68e548': { name: 'Google Pay' },
  '60e69a6c95919f42e957d35087e20f8856833b5d': { name: 'HSBC', dark: true },
  'e8e08f303adaa32a5cd8fa108a8e762382d30caf': { name: 'HSBC (icon)' },
  '85674e79831436fce1b213e0ad7be3d178190a68': { name: 'RBL Bank (small)' },
  '3e9d9ecb5b29e262dde70799dbf4f3912d3c70d2': { name: 'RBL Bank' },
  '100176eeb0693bac64fe046eb99b0ee810fa802c': { name: 'American Express' },
  '5fe6867dd6bee6174f99b8dd9856791c51c8e1c5': { name: 'American Express (alt)' },
  '0a8cdf3fcd70bbafa474d1f12f6fe44e0978fee7': { name: 'IDFC FIRST Bank' },
  'a8e6dc02dd343943178d2c51c7d33ada6af6b45e': { name: 'IDFC FIRST Bank (alt)' },
  'c62650de8aca3900e6dcd3e458e208b363cc87ec': { name: 'IDFC FIRST Bank (stacked)' },
  '6321946877d6466fca6ef846bfbc4f4720efbf04': { name: 'YES BANK (alt)' },
  '9241a1461722c709fac0341bb8f130d856db9b8e': { name: 'YES BANK' },
  'bebbdab03b695f5e8d778570cbbf507326fc311c': { name: 'Kotak Solitaire (navy)' },
  'e674166036877a3241b936e44039181102964fab': { name: 'Kotak Solitaire (white)' },
  'c2cc75190284ef9e464a601aa98a21cd153c5c3b': { name: 'Kotak Mahindra Bank' },
  'd179ca4480fe933c83bfe1f71ed8ce183d533022': { name: 'Kotak (icon)' },
  '54de498b02239b0700fbb01f12db9584e8a5180d': { name: 'Kotak 811', dark: true },
  '39ada405a213bb0362aa3dd5adda47d533e787ee': { name: 'Kotak Private' },
  'e04125871afe0d211fe27b84baabde501f20279a': { name: 'Kotak Private (gold box)' },
  '110ceacf13187c631a6171e2a4969f866f8e3755': { name: 'AU Small Finance Bank' },
  'fb2d839eec120a6e21fce5474066ae4cd678d6d6': { name: 'SBI' },
  '527784dfd08dccc1e9fb5c7427cb5cecafd6e74e': { name: 'CRED' },
  '38a1727a5076665e83acb9db767cf185c0c0ff96': { name: 'DBS Bank' },
  '490913fe5147e330552d6d44823daebe873cc8ec': { name: 'IDBI Bank' },
  '10abb14b4b8520665a8838fa3efa383b5bb85fce': { name: 'Jupiter' },
  'add5fab9fabb480716fb87df5ce254728b008054': { name: 'MobiKwik' },
  'c728d5c3cca3db4eeff9558765e3a807a6d08704': { name: 'Aurum' },
  'd06a4239f8ded6001fc05ea03c690fd9580f5cc2': { name: 'Aurum (alt)' },
  '570370c1b15d47fc6bc0e6465894c8ee6745ce10': { name: 'Tide' },
  'ae229f154895eafdb0e88cbeb372a25668cd5a02': { name: 'PNB' },
  '38898e4a72fc5f7fbf1dac0b2d42a84de5547f53': { name: 'HDFC Bank' },
  '5c740f5ffac696d20530dc89f80fad95deb8c6d3': { name: 'Visa' },
  '70038e9adf171d0f6f7b70acb7ceb2db2941ffd5': { name: 'Visa Infinite Privilege' },
  '57b45b53c7dc5802a8722967dcc332c23edf1a4e': { name: 'IndusInd Bank' },
  'b633ca6c8d59725818a756bc4a017a4cbc47802a': { name: 'RuPay' },
  'ff5823ec1656698af1d9b21eaa75fbdc601aef74': { name: 'RuPay (alt)' },
  '3813e66a01e9ac655b399248a5874b76daa1d891': { name: 'RuPay', dark: true },
  '464824df00194ad68a7b71708ea0cf345cab29d1': { name: 'RuPay (alt)', dark: true },
  '0c683ae21fb7e197cae1130c5105a65c0f558ba9': { name: 'Salary SE' },
};
const PD_KEY = 'diningPromo';
const ROOT_SOURCE_KEY = 'diningPromoLogoSource';

// ---------- Types shared with the UI ----------
interface CardData {
  label: string;
  headline: string;
  subline: string;
  logoKey: string | null; // id of the logo source node
  logoHeight: number;
  uppercase: boolean;
}
interface CreateMsg { type: 'create'; data: CardData; theme: Theme | 'both' }
interface UpdateMsg { type: 'update'; data: CardData }
type UIMsg =
  | { type: 'init' }
  | { type: 'refresh-logos' }
  | { type: 'use-selection-as-library' }
  | { type: 'reset-library' }
  | CreateMsg
  | UpdateMsg;

interface LogoEntry { key: string; name: string; aspect: number; dark: boolean; thumb: Uint8Array }

// ---------- Fonts ----------
let FONT_MEDIUM: FontName = { family: 'Be Vietnam Pro', style: 'Medium' };
let FONT_SEMIBOLD: FontName = { family: 'Be Vietnam Pro', style: 'SemiBold' };
let fontsReady = false;
let fontFallback = false;

async function ensureFonts() {
  if (fontsReady) return;
  try {
    await Promise.all([figma.loadFontAsync(FONT_MEDIUM), figma.loadFontAsync(FONT_SEMIBOLD)]);
  } catch (_e) {
    FONT_MEDIUM = { family: 'Inter', style: 'Medium' };
    FONT_SEMIBOLD = { family: 'Inter', style: 'Semi Bold' };
    await Promise.all([figma.loadFontAsync(FONT_MEDIUM), figma.loadFontAsync(FONT_SEMIBOLD)]);
    fontFallback = true;
  }
  fontsReady = true;
}

// ---------- Logo library ----------
const logoNodes = new Map<string, SceneNode & GeometryMixin>(); // key -> source node

function cleanName(raw: string): string {
  let n = raw
    .replace(/\.(png|jpe?g|svg|webp)$/i, '')
    .replace(/-removebg-preview/gi, '')
    .replace(/_page-\d+/gi, '')
    .replace(/_pages-to-jpg-\d+/gi, '')
    .replace(/[_-]+/g, ' ');
  // strip trailing copy counters like " 1", " 1 2"
  for (let i = 0; i < 3; i++) n = n.replace(/\s+\d+$/, '');
  return n.replace(/\s+/g, ' ').trim() || raw;
}

function imagePaintOf(node: SceneNode): ImagePaint | null {
  if (!('fills' in node)) return null;
  const fills = node.fills;
  if (fills === figma.mixed || !Array.isArray(fills)) return null;
  const img = (fills as readonly Paint[]).find((f) => f.type === 'IMAGE' && f.visible !== false);
  return (img as ImagePaint) || null;
}

async function pageOf(node: BaseNode): Promise<PageNode | null> {
  let p: BaseNode | null = node;
  while (p && p.type !== 'PAGE') p = p.parent;
  if (p && p.type === 'PAGE') {
    await p.loadAsync();
    return p;
  }
  return null;
}

async function findLibraryContainers(): Promise<BaseNode[]> {
  const saved = figma.root.getPluginData(ROOT_SOURCE_KEY);
  if (saved) {
    const n = await figma.getNodeByIdAsync(saved);
    if (n) return [n];
  }
  const out: BaseNode[] = [];
  for (const id of DEFAULT_LOGO_SOURCE_IDS) {
    const n = await figma.getNodeByIdAsync(id);
    if (n && LOGO_SECTION_NAME_HINT.test(n.name)) out.push(n);
  }
  if (out.length) return out;
  // other files: look for a "...logo..." section/frame on the current page
  const onPage = figma.currentPage.findOne(
    (n) => (n.type === 'SECTION' || n.type === 'FRAME') && /logo/i.test(n.name),
  );
  return onPage ? [onPage] : [];
}

async function loadLogos(): Promise<{ logos: LogoEntry[]; source: string | null }> {
  logoNodes.clear();
  const containers = await findLibraryContainers();
  const seen = new Set<string>();
  const logos: LogoEntry[] = [];
  for (const container of containers) {
    if (!('findAll' in container)) continue;
    await pageOf(container);
    const candidates = (container as ChildrenMixin).findAll((n) => n.visible && imagePaintOf(n) !== null);
    for (const n of candidates) {
      const paint = imagePaintOf(n);
      if (!paint || !paint.imageHash || seen.has(paint.imageHash)) continue;
      seen.add(paint.imageHash);
      let thumb: Uint8Array;
      try {
        thumb = await n.exportAsync({ format: 'PNG', constraint: { type: 'HEIGHT', value: 64 } });
      } catch (_e) {
        continue;
      }
      const known = KNOWN_LOGOS[paint.imageHash];
      logoNodes.set(n.id, n as SceneNode & GeometryMixin);
      logos.push({
        key: n.id,
        name: known ? known.name : cleanName(n.name),
        dark: !!(known && known.dark),
        aspect: n.width / n.height,
        thumb,
      });
    }
  }
  logos.sort((a, b) => a.name.localeCompare(b.name) || Number(a.dark) - Number(b.dark));
  return { logos, source: containers.length ? containers.map((c) => c.name).join(' + ') : null };
}

async function sendLogos() {
  figma.ui.postMessage({ type: 'logos-loading' });
  const { logos, source } = await loadLogos();
  figma.ui.postMessage({ type: 'logos', logos, source });
}

// ---------- Card building ----------
function solid(c: RGB3, opacity = 1): SolidPaint {
  return { type: 'SOLID', color: c, opacity };
}

function makeText(chars: string, font: FontName, size: number, lh: number, color: RGB3, name: string): TextNode {
  const t = figma.createText();
  t.fontName = font;
  t.fontSize = size;
  t.lineHeight = { unit: 'PIXELS', value: lh };
  t.characters = chars;
  t.fills = [solid(color)];
  t.name = name;
  return t;
}

async function buildLogo(data: CardData): Promise<SceneNode | null> {
  if (!data.logoKey) return null;
  let src: BaseNode | null | undefined = logoNodes.get(data.logoKey);
  if (!src) src = await figma.getNodeByIdAsync(data.logoKey);
  if (!src || !('fills' in src)) return null;
  const paint = imagePaintOf(src as SceneNode);
  if (!paint) return null;

  const maxH = data.logoHeight;
  const aspect = (src as SceneNode).width / (src as SceneNode).height;
  let h = maxH;
  let w = h * aspect;
  if (w > INNER_W) {
    w = INNER_W;
    h = w / aspect;
  }
  const rect = figma.createRectangle();
  rect.name = 'Logo · ' + cleanName(src.name);
  rect.resize(Math.max(1, w), Math.max(1, h));
  rect.fills = [JSON.parse(JSON.stringify(paint)) as ImagePaint];
  return rect;
}

function autoLayout(): FrameNode {
  const f = figma.createFrame();
  f.layoutMode = 'VERTICAL';
  f.primaryAxisSizingMode = 'AUTO';
  f.counterAxisSizingMode = 'AUTO';
  return f;
}

async function fillCard(card: FrameNode, data: CardData, theme: Theme) {
  const t = THEMES[theme];
  card.fills = [solid(t.bg)];
  card.strokes = [solid(t.stroke, t.strokeOpacity)];
  card.strokeWeight = 1;
  card.strokeAlign = 'INSIDE';
  card.cornerRadius = RADIUS;

  for (const c of [...card.children]) c.remove();

  // 1) label
  const label = makeText(data.label || ' ', FONT_MEDIUM, 12, 16, LABEL_GREY, 'Label');
  label.textCase = data.uppercase ? 'UPPER' : 'ORIGINAL';
  card.appendChild(label);
  label.textAutoResize = 'HEIGHT';
  label.layoutSizingHorizontal = 'FILL';

  // 2) logo
  const logo = await buildLogo(data);
  if (logo) card.appendChild(logo);

  // 3) offer block
  const offer = autoLayout();
  offer.name = 'Offer';
  offer.itemSpacing = 0;
  offer.fills = [];
  card.appendChild(offer);
  offer.layoutSizingHorizontal = 'FILL';
  const headline = makeText(data.headline || ' ', FONT_SEMIBOLD, 14, 18, t.headline, 'Headline');
  const sub = makeText(data.subline || ' ', FONT_MEDIUM, 11, 14, t.sub, 'Subline');
  for (const tx of [headline, sub]) {
    offer.appendChild(tx);
    tx.textAutoResize = 'HEIGHT';
    tx.layoutSizingHorizontal = 'FILL';
  }
  if (!data.subline) sub.visible = false;

  // keep the 136px rail height, grow only if the content needs more
  card.layoutSizingVertical = 'HUG';
  if (card.height < CARD_MIN_H) {
    card.layoutSizingVertical = 'FIXED';
    card.resize(CARD_W, CARD_MIN_H);
  }

  card.name = `Promo ${theme === 'light' ? 'LM' : 'DM'} · ${(data.label || 'Card').replace(/\s+/g, ' ').trim()}`;
  card.setPluginData(PD_KEY, JSON.stringify({ data, theme }));
}

function newCardFrame(): FrameNode {
  const card = autoLayout();
  card.itemSpacing = GAP;
  card.paddingTop = card.paddingRight = card.paddingBottom = card.paddingLeft = PAD;
  card.primaryAxisAlignItems = 'MIN';
  card.counterAxisAlignItems = 'MIN';
  card.clipsContent = false;
  card.layoutSizingHorizontal = 'FIXED';
  card.resize(CARD_W, CARD_MIN_H);
  return card;
}

function placementOrigin(totalW: number): { x: number; y: number; parent: BaseNode & ChildrenMixin } {
  const sel = figma.currentPage.selection;
  if (sel.length) {
    // Drop the new cards just below the selection. If everything selected sits directly in the
    // same section, put them in that section too (coordinates are section-relative there).
    const p = sel[0].parent;
    const sameSection = p && p.type === 'SECTION' && sel.every((n) => n.parent === p);
    const parent = (sameSection ? p : figma.currentPage) as BaseNode & ChildrenMixin;
    let minX = Infinity;
    let maxY = -Infinity;
    for (const n of sel) {
      const box = sameSection ? { x: n.x, y: n.y, h: n.height } : (() => {
        const bb = n.absoluteBoundingBox;
        return bb ? { x: bb.x, y: bb.y, h: bb.height } : { x: n.x, y: n.y, h: n.height };
      })();
      minX = Math.min(minX, box.x);
      maxY = Math.max(maxY, box.y + box.h);
    }
    return { x: minX, y: maxY + 24, parent };
  }
  const c = figma.viewport.center;
  return { x: Math.round(c.x - totalW / 2), y: Math.round(c.y - CARD_MIN_H / 2), parent: figma.currentPage };
}

function readCard(node: SceneNode): { card: FrameNode; data: CardData; theme: Theme } | null {
  let n: BaseNode | null = node;
  while (n && n.type !== 'PAGE') {
    if (n.type === 'FRAME') {
      const raw = n.getPluginData(PD_KEY);
      if (raw) {
        try {
          const parsed = JSON.parse(raw) as { data: CardData; theme: Theme };
          return { card: n, data: parsed.data, theme: parsed.theme };
        } catch (_e) {
          return null;
        }
      }
    }
    n = n.parent;
  }
  return null;
}

function selectedCards() {
  const out: { card: FrameNode; data: CardData; theme: Theme }[] = [];
  const ids = new Set<string>();
  for (const s of figma.currentPage.selection) {
    const r = readCard(s);
    if (r && !ids.has(r.card.id)) {
      ids.add(r.card.id);
      out.push(r);
    }
  }
  return out;
}

function sendSelection() {
  const cards = selectedCards();
  figma.ui.postMessage({
    type: 'selection',
    count: cards.length,
    data: cards.length ? cards[0].data : null,
    themes: cards.map((c) => c.theme),
  });
}

// ---------- Actions ----------
async function createCards(msg: CreateMsg) {
  await ensureFonts();
  const themes: Theme[] = msg.theme === 'both' ? ['light', 'dark'] : [msg.theme];
  const totalW = themes.length * CARD_W + (themes.length - 1) * PAIR_GAP;
  const { x, y, parent } = placementOrigin(totalW);

  const created: FrameNode[] = [];
  for (let i = 0; i < themes.length; i++) {
    const card = newCardFrame();
    parent.appendChild(card);
    card.x = x + i * (CARD_W + PAIR_GAP);
    card.y = y;
    await fillCard(card, msg.data, themes[i]);
    created.push(card);
  }
  figma.currentPage.selection = created;
  figma.viewport.scrollAndZoomIntoView(created);
  figma.ui.postMessage({
    type: 'status',
    text: `Created ${created.length} card${created.length > 1 ? 's' : ''}` + (fontFallback ? ' (Be Vietnam Pro missing — used Inter)' : ''),
  });
}

async function updateCards(msg: UpdateMsg) {
  const cards = selectedCards();
  if (!cards.length) {
    figma.ui.postMessage({ type: 'status', text: 'Select a generated promo card first', error: true });
    return;
  }
  await ensureFonts();
  for (const c of cards) await fillCard(c.card, msg.data, c.theme);
  figma.ui.postMessage({ type: 'status', text: `Updated ${cards.length} card${cards.length > 1 ? 's' : ''}` });
}

async function useSelectionAsLibrary() {
  const sel = figma.currentPage.selection;
  if (!sel.length) {
    figma.ui.postMessage({ type: 'status', text: 'Select a frame/section that contains logo images', error: true });
    return;
  }
  const target = sel.length === 1 && 'children' in sel[0] ? sel[0] : sel[0].parent;
  if (!target) return;
  figma.root.setPluginData(ROOT_SOURCE_KEY, target.id);
  await sendLogos();
}

// ---------- Boot ----------
figma.showUI(__html__, { width: 360, height: 680, themeColors: true, title: 'Dining Promo' });

figma.ui.onmessage = async (msg: UIMsg) => {
  try {
    switch (msg.type) {
      case 'init':
        await sendLogos();
        sendSelection();
        break;
      case 'refresh-logos':
        await sendLogos();
        break;
      case 'use-selection-as-library':
        await useSelectionAsLibrary();
        break;
      case 'reset-library':
        figma.root.setPluginData(ROOT_SOURCE_KEY, '');
        await sendLogos();
        break;
      case 'create':
        await createCards(msg);
        break;
      case 'update':
        await updateCards(msg);
        break;
    }
  } catch (e) {
    figma.ui.postMessage({ type: 'status', text: 'Error: ' + (e instanceof Error ? e.message : String(e)), error: true });
  }
};

figma.on('selectionchange', sendSelection);
figma.on('currentpagechange', () => {
  sendSelection();
});
