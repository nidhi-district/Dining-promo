// Dining Promo — generates District "bank rail" promo cards (120×136) in light / dark mode,
// using logo images that already live in the file (the "Normal Logo" section by default).

// ---------- Design tokens (read from the reference cards in the Promo page) ----------
type RGB3 = { r: number; g: number; b: number };
type Theme = 'light' | 'dark';

const CARD_W = 120;
const CARD_H = 136; // fixed card height
const PAD = 12;
const GAP = 12;
const INNER_W = CARD_W - PAD * 2; // 96
const RADIUS = 16;
const TIGHT_PAD_RIGHT = 8; // used when the label would otherwise wrap past 2 lines
const LABEL_MAX_H = 32; // 2 lines × 16px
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

interface LogoEntry {
  key: string;
  name: string;
  aspect: number;
  dark: boolean;
  labels: string[];
  thumb: Uint8Array;
  variantOf: string | null; // set on a dark artwork that is the twin of another (light) logo
}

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
const logoNodes = new Map<string, SceneNode>(); // key -> source node (an image layer or a group of logo parts)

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

// Some logos are built from several layers (e.g. Salary SE = icon crop + wordmark crop in a group,
// HSBC = image hexagon + vector "HSBC" text, Visa Privilege on dark = logo inside a white box frame).
// The outermost group / logo-only frame inside a card is treated as one logo.
const GROUP_LOGO_NAMES: Record<string, string> = {
  '0c683ae21fb7e197cae1130c5105a65c0f558ba9': 'Salary SE',
  '54de498b02239b0700fbb01f12db9584e8a5180d': 'Kotak 811',
  'e8e08f303adaa32a5cd8fa108a8e762382d30caf': 'HSBC',
  '57b45b53c7dc5802a8722967dcc332c23edf1a4e': 'IndusInd Bank',
};

const isWrapper = (n: SceneNode) => n.type === 'GROUP' || n.type === 'FRAME';

function logoUnit(n: SceneNode, container: BaseNode): SceneNode {
  let u: SceneNode = n;
  for (;;) {
    const p = u.parent;
    // stop at the card (a direct child of the container) or the container itself
    if (!p || p === container || p.type === 'PAGE' || p.parent === container) break;
    const ps = p as SceneNode;
    if (!isWrapper(ps)) break;
    if ((ps as ChildrenMixin).findOne((x) => x.type === 'TEXT')) break; // a wrapper with text is layout, not a logo
    // a frame only counts as part of the logo when it draws a box behind it (e.g. Visa Privilege white box);
    // plain layout frames are skipped
    if (ps.type === 'FRAME' && !boxFill(ps)) break;
    u = ps;
  }
  return u;
}

function unitHashes(u: SceneNode): string[] {
  const nodes: SceneNode[] = isWrapper(u) ? (u as ChildrenMixin).findAll(() => true) : [u];
  const hashes: string[] = [];
  for (const n of nodes) {
    const p = imagePaintOf(n);
    if (p && p.imageHash) hashes.push(p.imageHash);
  }
  return hashes;
}

function hasWhiteVector(u: SceneNode): boolean {
  if (!isWrapper(u)) return false;
  return (u as ChildrenMixin).findAll((n) => n.type !== 'RECTANGLE' && 'fills' in n).some((n) => {
    const f = (n as GeometryMixin).fills;
    if (f === figma.mixed) return false;
    return (f as readonly Paint[]).some((p) => p.type === 'SOLID' && p.visible !== false && p.color.r > 0.9 && p.color.g > 0.9 && p.color.b > 0.9);
  });
}

function boxFill(u: SceneNode): string {
  if (u.type !== 'FRAME') return '';
  const f = u.fills;
  if (f === figma.mixed) return '';
  const solidFill = (f as readonly Paint[]).find((p) => p.type === 'SOLID' && p.visible !== false) as SolidPaint | undefined;
  return solidFill ? Math.round(solidFill.color.r * 9) + '' + Math.round(solidFill.color.g * 9) + Math.round(solidFill.color.b * 9) : '';
}

function unitSignature(u: SceneNode, hashes: string[]): string {
  if (!isWrapper(u)) return hashes.join('+');
  return hashes.join('+') + '|' + u.type[0] + (u as ChildrenMixin).children.length + (hasWhiteVector(u) ? 'w' : '') + boxFill(u);
}

function unitName(u: SceneNode, hashes: string[]): string {
  const groupName = isWrapper(u) ? hashes.map((h) => GROUP_LOGO_NAMES[h]).find(Boolean) : undefined;
  const known = KNOWN_LOGOS[hashes[0]];
  const name = groupName || (known ? known.name : cleanName(u.name));
  return u.type === 'FRAME' && boxFill(u) ? name + ' (boxed)' : name;
}

// the rail card (direct child of the container) that holds a node
function cardOf(n: BaseNode, container: BaseNode): FrameNode | null {
  let c: BaseNode | null = n;
  while (c && c.parent && c.parent !== container) c = c.parent;
  return c && c.parent === container && c.type === 'FRAME' ? c : null;
}

function cardIsDark(card: FrameNode): boolean | null {
  const f = card.fills;
  if (f === figma.mixed) return null;
  const bg = (f as readonly Paint[]).find((p) => p.type === 'SOLID') as SolidPaint | undefined;
  if (!bg) return null;
  return (bg.color.r + bg.color.g + bg.color.b) / 3 < 0.5;
}

function cardTexts(card: FrameNode): TextNode[] {
  return card.findAll((n) => n.type === 'TEXT') as TextNode[];
}

function cleanLabel(t: TextNode): string {
  return t.characters.split('\n').map((l) => l.trim()).filter(Boolean).join('\n');
}

// "Kotak Solitaire (navy)" -> "kotak solitaire"
const baseName = (n: string) => n.replace(/\s*\(.*\)\s*$/, '').toLowerCase();

// light/dark versions of the same logo: key -> { light, dark }
const logoVariants = new Map<string, { light: string; dark: string }>();

async function loadLogos(): Promise<{ logos: LogoEntry[]; source: string | null }> {
  logoNodes.clear();
  logoVariants.clear();
  const containers = await findLibraryContainers();

  type Found = { unit: SceneNode; hashes: string[] };
  const bySig = new Map<string, Found>();
  const labelCounts = new Map<string, Map<string, number>>();
  // rail cards that carry a logo, for pairing light & dark versions
  type RailCard = { sig: string; dark: boolean; text: string; x: number; y: number };
  const railCards: RailCard[] = [];
  const usedOn = new Map<string, { lm: number; dm: number }>();

  for (const container of containers) {
    if (!('findAll' in container)) continue;
    await pageOf(container);
    const imgs = (container as ChildrenMixin).findAll((n) => n.visible && imagePaintOf(n) !== null);
    const units = new Set<SceneNode>();
    for (const n of imgs) units.add(logoUnit(n, container));
    for (const u of units) {
      const hashes = unitHashes(u);
      if (!hashes.length) continue;
      const sig = unitSignature(u, hashes);
      if (!bySig.has(sig)) bySig.set(sig, { unit: u, hashes });

      const card = cardOf(u, container);
      if (!card || card === u) continue;
      const texts = cardTexts(card);
      if (!texts.length) continue;
      const label = cleanLabel(texts[0]);
      if (label) {
        const m = labelCounts.get(sig) || new Map<string, number>();
        m.set(label, (m.get(label) || 0) + 1);
        labelCounts.set(sig, m);
      }
      const dark = cardIsDark(card);
      if (dark === null) continue;
      const use = usedOn.get(sig) || { lm: 0, dm: 0 };
      if (dark) use.dm++; else use.lm++;
      usedOn.set(sig, use);
      railCards.push({
        sig, dark,
        text: texts.map((t) => t.characters.replace(/\s+/g, ' ').trim()).join('/'),
        x: card.absoluteTransform[0][2], y: card.absoluteTransform[1][2],
      });
    }
  }

  // pair each light card with the dark card next to it showing the same text; different logos = variants
  const pairLM = new Map<string, string>(); // light sig -> dark sig
  for (const l of railCards) {
    if (l.dark) continue;
    const d = railCards
      .filter((c) => c.dark && c.text === l.text && Math.abs(c.y - l.y) <= 40)
      .sort((a, b) => Math.abs(a.y - l.y) + Math.abs(a.x - l.x) / 10 - (Math.abs(b.y - l.y) + Math.abs(b.x - l.x) / 10))[0];
    if (d && d.sig !== l.sig && !pairLM.has(l.sig)) {
      const ln = bySig.get(l.sig), dn = bySig.get(d.sig);
      const sameBank = ln && dn && baseName(unitName(ln.unit, ln.hashes)) === baseName(unitName(dn.unit, dn.hashes));
      if (sameBank) pairLM.set(l.sig, d.sig);
    }
  }
  const darkSide = new Set(pairLM.values());

  const keyOf = new Map<string, string>(); // sig -> key
  const logos: LogoEntry[] = [];
  for (const [sig, { unit, hashes }] of bySig) {
    let thumb: Uint8Array;
    try {
      thumb = await unit.exportAsync({ format: 'PNG', constraint: { type: 'HEIGHT', value: 64 } });
    } catch (_e) {
      continue;
    }
    const known = KNOWN_LOGOS[hashes[0]];
    // dark artwork = the dark half of a rail pair, white vector text, or known white logo
    // ...or a boxed logo that the rail only ever uses on dark cards (e.g. Visa in a white box)
    const use = usedOn.get(sig);
    const onlyOnDark = !!use && use.dm > 0 && use.lm === 0 && unit.type === 'FRAME' && !!boxFill(unit);
    const dark = darkSide.has(sig) || hasWhiteVector(unit) || (!isWrapper(unit) && !!(known && known.dark)) || onlyOnDark;

    const counts = labelCounts.get(sig);
    const labels = counts
      ? [...counts.entries()].sort((a, b) => b[1] - a[1] || a[0].length - b[0].length).map((e) => e[0])
      : [];

    logoNodes.set(unit.id, unit);
    keyOf.set(sig, unit.id);
    logos.push({ key: unit.id, name: unitName(unit, hashes), dark, labels, aspect: unit.width / unit.height, thumb, variantOf: null });
  }

  // variants learned from the rail
  for (const [lSig, dSig] of pairLM) {
    const lk = keyOf.get(lSig);
    const dk = keyOf.get(dSig);
    if (!lk || !dk) continue;
    const v = { light: lk, dark: dk };
    if (!logoVariants.has(lk)) logoVariants.set(lk, v);
    if (!logoVariants.has(dk)) logoVariants.set(dk, v);
  }
  // fallback: same bank name, one light artwork and one dark artwork
  const base = baseName;
  for (const d of logos) {
    if (!d.dark || logoVariants.has(d.key)) continue;
    const l = logos.find((o) => !o.dark && base(o.name) === base(d.name) && !logoVariants.has(o.key));
    if (!l) continue;
    const v = { light: l.key, dark: d.key };
    logoVariants.set(l.key, v);
    logoVariants.set(d.key, v);
  }
  for (const l of logos) {
    const v = logoVariants.get(l.key);
    if (v && v.dark === l.key && v.light !== l.key) l.variantOf = v.light; // dark twin of another tile
  }
  // a bank's tile offers the labels used with either of its versions
  for (const d of logos) {
    if (!d.variantOf) continue;
    const l = logos.find((o) => o.key === d.variantOf);
    if (l) l.labels = [...new Set([...l.labels, ...d.labels])];
  }

  // logos that aren't on any card borrow labels from the same bank's other logo
  for (const l of logos) {
    if (l.labels.length) continue;
    const twin = logos.find((o) => o !== l && o.labels.length && base(o.name) === base(l.name));
    if (twin) l.labels = twin.labels.slice();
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

// light cards get the light artwork and dark cards the dark artwork, when the file has both
function logoKeyFor(key: string, theme: Theme): string {
  const v = logoVariants.get(key);
  return v ? v[theme] : key;
}

async function buildLogo(data: CardData, theme: Theme): Promise<SceneNode | null> {
  if (!data.logoKey) return null;
  const key = logoKeyFor(data.logoKey, theme);
  let src: BaseNode | null | undefined = logoNodes.get(key);
  if (!src) src = await figma.getNodeByIdAsync(key);
  if (!src || src.type === 'DOCUMENT' || src.type === 'PAGE') return null;
  const node = src as SceneNode;

  // copy the logo exactly as it is (keeps image crops and multi-part groups), then scale it to fit
  const aspect = node.width / node.height;
  let h = data.logoHeight;
  if (h * aspect > INNER_W) h = INNER_W / aspect;
  const copy = node.clone();
  if ('rescale' in copy) copy.rescale(h / node.height);
  copy.name = 'Logo · ' + unitName(node, unitHashes(node));
  if ('locked' in copy) copy.locked = false;
  copy.visible = true;
  return copy;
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
  // exception: long labels (e.g. "VISA PRIVILEGE") get 8px right padding instead of 12 to stay on 2 lines
  card.paddingRight = PAD;
  if (label.height > LABEL_MAX_H) card.paddingRight = TIGHT_PAD_RIGHT;

  // 2) logo
  const logo = await buildLogo(data, theme);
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

  // cards are always exactly 120 x 136, like the rail
  card.layoutSizingVertical = 'FIXED';
  card.resize(CARD_W, CARD_H);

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
  card.resize(CARD_W, CARD_H);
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
  return { x: Math.round(c.x - totalW / 2), y: Math.round(c.y - CARD_H / 2), parent: figma.currentPage };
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
