// Dining Promo — creates Bank Rail and Crystal cards for District and Zomato.

// ---------- Design tokens (read from the reference cards in the Promo page) ----------
type RGB3 = { r: number; g: number; b: number };
type Theme = 'light' | 'dark';
type Brand = 'district' | 'zomato';
type CardFormat = 'rail' | 'crystal';
const BRANDS = ['district', 'zomato'] as const;
const THEMES = ['light', 'dark'] as const;
const BRAND_NAMES: Record<Brand, string> = { district: 'District', zomato: 'Zomato' };
const FORMAT_NAMES: Record<CardFormat, string> = { rail: 'Bank Rail', crystal: 'Crystal' };

const CARD_W = 120;
const CARD_H = 136; // fixed card height
const PAD = 12;
const GAP = 12;
const INNER_W = CARD_W - PAD * 2; // 96
const RADIUS = 16;
const TIGHT_PAD_RIGHT = 8; // used when the label would otherwise wrap past 2 lines
const LABEL_MAX_H = 32; // 2 lines × 16px
const COLUMN_GAP = 40;
const ROW_GAP = 24;
const CRYSTAL_W = 280;
const CRYSTAL_H = 70;
const CRYSTAL_LOGO_W = 48;
const CRYSTAL_LOGO_H = 32;
const CRYSTAL_COPY_X = 60;

interface Palette {
  bg: string;
  stroke?: string;
  strokeOpacity?: number;
  bottomShadow?: string;
  label: string;
  headline: string;
  sub: string;
}

// Zomato Bank Rail refs 4081:7057 / 4081:7075, Crystal refs 4081:8040 / 4081:8330.
const RAIL_PALETTES: Record<Brand, Record<Theme, Palette>> = {
  district: {
    light: { bg: '#ffffff', stroke: '#000000', strokeOpacity: .24, label: '#77777e', headline: '#131316', sub: '#545459' },
    dark: { bg: '#131316', stroke: '#ffffff', strokeOpacity: .08, label: '#77777e', headline: '#f7f7f7', sub: '#a5a5ac' },
  },
  zomato: {
    light: { bg: '#ffffff', stroke: '#f2f4f7', bottomShadow: '#f2f4f7', label: '#9197a6', headline: '#293142', sub: '#596378' },
    dark: { bg: '#2f2f37', stroke: '#202027', label: '#62626a', headline: '#f4f4f5', sub: '#cacace' },
  },
};

function cardSpec(format: CardFormat, brand: Brand, theme: Theme) {
  const palette = RAIL_PALETTES[brand][theme];
  if (format === 'crystal') {
    return {
      width: CRYSTAL_W, height: CRYSTAL_H, logoWidth: CRYSTAL_LOGO_W, logoHeight: CRYSTAL_LOGO_H,
      palette: {
        bg: brand === 'zomato' && theme === 'dark' ? '#202027' : palette.bg,
        label: palette.label, headline: palette.headline, sub: brand === 'zomato' ? '#a5a5ac' : palette.sub,
      } satisfies Palette,
    };
  }
  return {
    width: CARD_W, height: brand === 'zomato' ? 134 : CARD_H, logoWidth: INNER_W, logoHeight: 24,
    palette,
  };
}

function promoPreviews() {
  return (['rail', 'crystal'] as const).map((format) => ({
    format,
    cards: BRANDS.flatMap((brand) => THEMES.map((theme) => ({
      brand, theme, name: BRAND_NAMES[brand], ...cardSpec(format, brand, theme),
    }))),
  }));
}

// Reference logo section in the "1-Nidhi-Workspace" file. Other files fall back to name search.
// Logos are collected from both the "Normal Logo" section and the existing "District - Bank Rail" cards.
const DEFAULT_LOGO_SOURCE_IDS = ['4081:7013', '4081:5955'];
const LOGO_SECTION_NAME_HINT = /logo|bank rail/i;
// Use the actual artwork layers from the Crystal cards. A layer's filename or the
// adjacent offer copy can describe a different logo, so use the verified node IDs.
const CRYSTAL_LOGOS: readonly (readonly [name: string, light: string, dark?: string])[] = [
  ['American Express', '4081:8072', '4081:8362'],
  ['AU Small Finance Bank', '4081:8086', '4081:8377'],
  ['CRED', '4081:8096', '4081:8386'],
  ['DBS Bank', '4081:8101', '4081:8392'],
  ['Google Pay', '4081:8041', '4081:8331'],
  ['HDFC Bank', '4081:8212', '4081:8503'],
  ['HSBC', '4081:8049', '4081:8341'],
  ['IDBI Bank', '4081:8106', '4081:8397'],
  ['IDFC FIRST Bank', '4081:8110', '4081:8401'],
  ['IndusInd Bank', '4081:8227', '4081:8519'],
  ['Kotak 811', '4081:8235', '4081:8529'],
  ['Kotak Mahindra Bank', '4081:8132', '4081:8424'],
  ['Kotak Private', '4081:8243', '4081:8517'],
  ['Kotak Solitaire', '4081:8130', '4081:8420'],
  ['MobiKwik', '4081:8154', '4081:8445'],
  ['PNB', '4081:8175', '4081:8467'],
  ['RBL Bank', '4081:8157', '4081:8448'],
  ['RuPay', '4081:8310', '4081:8588'],
  ['Salary SE', '4081:8286', '4081:8568'],
  ['Tide', '4081:8193', '4081:8485'],
  ['Visa Infinite Privilege', '4081:8302', '4081:8580'],
];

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
const ROOT_UPLOADS_KEY = 'diningPromoUploads';
const ROOT_REMOVED_LOGOS_KEY = 'diningPromoRemovedLogos';
const UPLOADED_ARTWORK_KEY = 'diningPromoUploadedArtwork';

// ---------- Types shared with the UI ----------
interface CardData {
  label: string;
  headline: string;
  subline: string;
  logoKey: string | null; // id of the logo source node
  logoHeight: number;
  uppercase: boolean;
}
interface CreateMsg { type: 'create'; data: CardData; format: CardFormat }
interface UpdateMsg { type: 'update'; data: CardData }
type LogoUpload = { name: string } & ({ svg: string } | { bytes: Uint8Array });
type UIMsg =
  | { type: 'init' }
  | { type: 'refresh-logos' }
  | { type: 'use-selection-as-library' }
  | { type: 'reset-library' }
  | { type: 'upload-logos'; files: LogoUpload[]; unreadable: string[]; format: CardFormat }
  | { type: 'delete-logo'; key: string }
  | { type: 'connect-shared-library' }
  | { type: 'poll-shared-sign-in' }
  | { type: 'disconnect-shared-library' }
  | { type: 'refresh-shared-library' }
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
  format?: CardFormat; // uploads are available in both layouts
  alternateKey?: string;
  crystalBox?: CrystalBox;
  shared?: boolean;
  canDelete?: boolean;
  hiddenFromPicker?: boolean;
  sharedReplacement?: string;
}

type CrystalBox = { x: number; y: number; width: number; height: number };
type LogoAsset = { width: number; height: number; png: string };
type SharedLogo = LogoAsset & { id: string; name: string; format: CardFormat; canDelete: boolean; version?: string };
type SharedLibrary = { logos: SharedLogo[]; canUpload: Record<CardFormat, boolean> };

// ---------- Fonts ----------
let FONT_MEDIUM: FontName = { family: 'Be Vietnam Pro', style: 'Medium' };
let FONT_SEMIBOLD: FontName = { family: 'Be Vietnam Pro', style: 'SemiBold' };
let fontsReady = false;
let fontFallback = false;

let zomatoFamily: string | undefined;
async function ensureZomatoFonts() {
  if (zomatoFamily) return;
  for (const family of ['Our Lexend', 'Lexend', 'Inter']) {
    try {
      await Promise.all(['Light', 'Regular', 'Medium', 'SemiBold'].map((style) =>
        figma.loadFontAsync({ family, style: family === 'Inter' && style === 'SemiBold' ? 'Semi Bold' : style }),
      ));
      zomatoFamily = family;
      return;
    } catch (_e) {
      if (family === 'Inter') throw _e;
    }
  }
}

function zomatoFont(style: string): FontName {
  const family = zomatoFamily || 'Inter';
  return { family, style: family === 'Inter' && style === 'SemiBold' ? 'Semi Bold' : style };
}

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
const discoveredSignatures = new Map<string, string>();
const logoEntries = new Map<string, LogoEntry>();
const packagedArtwork = new Map<string, LogoAsset>();
const SHARED_KEY_STORAGE = 'diningPromoGoogleSession';
let sharedKey = '';
let sharedEmail = '';
let googleTicket = '';
let sharedLogos: SharedLogo[] = [];
let sharedReady = false;
let sharedError = '';
let canUploadShared = { rail: false, crystal: false };

function sendSharedStatus() {
  figma.ui.postMessage({
    type: 'shared-library', configured: Boolean(SHARED_LIBRARY_ORIGIN), connected: Boolean(sharedKey),
    signingIn: Boolean(googleTicket), email: sharedEmail, canUpload: canUploadShared,
    ready: sharedReady, error: sharedError,
  });
}

async function libraryRequest(path: string, options: FetchOptions = {}, accessKey = sharedKey) {
  if (!SHARED_LIBRARY_ORIGIN) throw new Error('The Google Drive library has not been configured.');
  const url = SHARED_LIBRARY_ORIGIN + path;
  let response: FetchResponse;
  try {
    response = await fetch(url, {
      ...options, redirect: 'error',
      headers: accessKey ? { ...options.headers, Authorization: 'Bearer ' + accessKey } : options.headers,
    });
  } catch {
    throw new Error('Dining Promo could not reach the team Drive service.');
  }
  let payload;
  try {
    payload = await response.json();
  } catch {
    throw new Error('The team Drive service returned an unexpected response. Check the deployed address.');
  }
  if (response.ok) return payload;
  if (response.status === 401 && accessKey && accessKey === sharedKey) {
    await forgetSharedSession();
    await sendLogos();
  }
  throw new Error(payload.error || 'The Google Drive library could not complete the request.');
}

async function readSharedLogos(accessKey = sharedKey): Promise<SharedLibrary> {
  return libraryRequest('/logos', {}, accessKey);
}

function applySharedLibrary(result: SharedLibrary) {
  sharedLogos = result.logos;
  canUploadShared = result.canUpload;
  sharedReady = true;
  sharedError = '';
  sendSharedStatus();
}

async function refreshSharedLogos() {
  if (!sharedKey) return;
  const result = await readSharedLogos();
  const changed = !sharedReady || JSON.stringify(result.canUpload) !== JSON.stringify(canUploadShared) ||
    result.logos.length !== sharedLogos.length || result.logos.some((logo, i) => {
      const before = sharedLogos[i];
      return logo.id !== before.id || logo.name !== before.name || logo.version !== before.version ||
        logo.format !== before.format || logo.canDelete !== before.canDelete;
    });
  if (changed) {
    applySharedLibrary(result);
    await sendLogos();
  } else if (sharedError) {
    sharedError = '';
    sendSharedStatus();
  }
}

async function beginGoogleSignIn() {
  const start = await libraryRequest('/auth/start', { method: 'POST' }, '') as { url: string; ticket: string };
  if (!start.url.startsWith(SHARED_LIBRARY_ORIGIN + '/auth/browser?state=')) throw new Error('Invalid Google sign-in address.');
  figma.openExternal(start.url);
  googleTicket = start.ticket;
  sharedError = '';
  sendSharedStatus();
}

async function pollGoogleSignIn() {
  if (!googleTicket) return;
  try {
    const result = await libraryRequest('/auth/poll', { method: 'POST' }, googleTicket) as
      { pending: true } | { token: string; email: string };
    if ('pending' in result) return;
    const library = await readSharedLogos(result.token);
    await figma.clientStorage.setAsync(SHARED_KEY_STORAGE + SHARED_LIBRARY_ORIGIN, result.token);
    googleTicket = '';
    sharedKey = result.token;
    sharedEmail = result.email;
    applySharedLibrary(library);
    await sendLogos();
    logoActionStatus('Signed in to the team logo library');
  } catch (error) {
    googleTicket = '';
    sendSharedStatus();
    throw error;
  }
}

async function forgetSharedSession() {
  await figma.clientStorage.deleteAsync(SHARED_KEY_STORAGE + SHARED_LIBRARY_ORIGIN);
  sharedKey = '';
  sharedEmail = '';
  googleTicket = '';
  sharedLogos = [];
  sharedReady = false;
  sharedError = '';
  canUploadShared = { rail: false, crystal: false };
  sendSharedStatus();
}

async function disconnectSharedLibrary() {
  try {
    if (sharedKey) await libraryRequest('/auth/logout', { method: 'POST' });
  } finally {
    await forgetSharedSession();
    await sendLogos();
  }
}

async function findUploads(): Promise<FrameNode | null> {
  const id = figma.root.getPluginData(ROOT_UPLOADS_KEY);
  const node = id ? await figma.getNodeByIdAsync(id) : null;
  if (!node || node.type !== 'FRAME') return null;
  await pageOf(node);
  return node;
}

function createUploads(): FrameNode {
  const right = figma.currentPage.children.reduce((edge, node) => {
    const bounds = node.absoluteBoundingBox;
    return bounds ? Math.max(edge, bounds.x + bounds.width) : edge;
  }, figma.viewport.center.x);
  const frame = autoLayout();
  frame.name = 'Dining Promo Uploads';
  frame.fills = [];
  frame.itemSpacing = 16;
  frame.paddingTop = frame.paddingBottom = frame.paddingLeft = frame.paddingRight = 16;
  frame.x = right + 80;
  frame.y = figma.viewport.center.y;
  figma.root.setPluginData(ROOT_UPLOADS_KEY, frame.id);
  return frame;
}

function removedSignatures(): Set<string> {
  const saved = figma.root.getPluginData(ROOT_REMOVED_LOGOS_KEY);
  return new Set<string>(saved ? JSON.parse(saved) : []);
}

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

async function findLibraryContainers(uploads: FrameNode | null): Promise<BaseNode[]> {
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
    (n) => (n.type === 'SECTION' || n.type === 'FRAME') && /logo/i.test(n.name) &&
      !isUploadedArtwork(n, uploads),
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

function applyLogoVariants(light: string, dark: string) {
  const variant = { light, dark };
  if (!logoVariants.has(light)) logoVariants.set(light, variant);
  if (!logoVariants.has(dark)) logoVariants.set(dark, variant);
}

function fitCrystalLogo(width: number, height: number): CrystalBox {
  const scale = Math.min(CRYSTAL_LOGO_W / width, CRYSTAL_LOGO_H / height);
  width *= scale;
  height *= scale;
  return { width, height, x: (CRYSTAL_COPY_X - width) / 2, y: (CRYSTAL_H - height) / 2 };
}

function loadCrystalLogos(removed: Set<string>): LogoEntry[] {
  return CRYSTAL_LOGOS.flatMap(([name, lightId, darkId]) => {
    const entries = [lightId, darkId].map((id, i): LogoEntry | null => {
      if (!id) return null;
      const asset = CRYSTAL_ASSETS[id];
      const signature = 'crystal:' + id;
      if (!asset || removed.has(signature)) return null;
      packagedArtwork.set(id, asset);
      discoveredSignatures.set(id, signature);
      return {
        key: id, name, aspect: asset.width / asset.height, dark: i === 1, labels: [],
        thumb: figma.base64Decode(asset.png), variantOf: null, format: 'crystal',
        crystalBox: fitCrystalLogo(asset.width, asset.height),
      };
    });
    const [light, dark] = entries;
    if (light && dark) {
      applyLogoVariants(light.key, dark.key);
      dark.variantOf = light.key;
    }
    return entries.filter((entry): entry is LogoEntry => entry !== null);
  });
}

function logoThumbnail(node: SceneNode): Promise<Uint8Array> {
  const constraint: ExportSettingsConstraints = { type: node.width > node.height ? 'WIDTH' : 'HEIGHT', value: 128 };
  return node.exportAsync({ format: 'PNG', constraint });
}

function isUploadedArtwork(node: BaseNode, uploads: FrameNode | null): boolean {
  for (let current: BaseNode | null = node; current && current.type !== 'PAGE'; current = current.parent) {
    if (current.id === uploads?.id || current.getPluginData(UPLOADED_ARTWORK_KEY)) return true;
  }
  return false;
}

async function loadLogos(): Promise<{ logos: LogoEntry[]; source: string | null }> {
  logoNodes.clear();
  logoVariants.clear();
  discoveredSignatures.clear();
  logoEntries.clear();
  packagedArtwork.clear();
  const uploads = await findUploads();
  const containers = await findLibraryContainers(uploads);
  const removed = removedSignatures();

  type Found = { unit: SceneNode; hashes: string[] };
  const bySig = new Map<string, Found>();
  const labelCounts = new Map<string, Map<string, number>>();
  // rail cards that carry a logo, for pairing light & dark versions
  type RailCard = { sig: string; dark: boolean; text: string; x: number; y: number };
  const railCards: RailCard[] = [];
  const usedOn = new Map<string, { lm: number; dm: number }>();

  for (const container of containers) {
    if (!('findAll' in container) || container.id === uploads?.id) continue;
    await pageOf(container);
    const imgs = (container as ChildrenMixin).findAll((n) =>
      n.visible && imagePaintOf(n) !== null && !isUploadedArtwork(n, uploads),
    );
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
    if (removed.has(sig)) continue;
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
    discoveredSignatures.set(unit.id, sig);
    keyOf.set(sig, unit.id);
    logos.push({ key: unit.id, name: unitName(unit, hashes), dark, labels, aspect: unit.width / unit.height, thumb, variantOf: null, format: 'rail' });
  }

  // variants learned from the rail
  for (const [lSig, dSig] of pairLM) {
    const lk = keyOf.get(lSig);
    const dk = keyOf.get(dSig);
    if (!lk || !dk) continue;
    applyLogoVariants(lk, dk);
  }
  // fallback: same bank name, one light artwork and one dark artwork
  const base = baseName;
  for (const d of logos) {
    if (!d.dark || logoVariants.has(d.key)) continue;
    const l = logos.find((o) => !o.dark && base(o.name) === base(d.name) && !logoVariants.has(o.key));
    if (!l) continue;
    applyLogoVariants(l.key, d.key);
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
  logos.push(...loadCrystalLogos(removed));
  const teamEntries: LogoEntry[] = [];
  for (const asset of sharedLogos) {
    const key = 'shared:' + asset.id;
    const suffix = / - (Light|Dark)(?: - (\d+))?$/i.exec(asset.name);
    const name = suffix ? asset.name.slice(0, suffix.index) + (suffix[2] ? ' (alt ' + suffix[2] + ')' : '') : asset.name;
    packagedArtwork.set(key, asset);
    teamEntries.push({
      key, name, dark: suffix?.[1].toLowerCase() === 'dark', labels: [], aspect: asset.width / asset.height,
      thumb: figma.base64Decode(asset.png), variantOf: null, shared: true, canDelete: asset.canDelete, format: asset.format,
      crystalBox: asset.format === 'crystal' ? fitCrystalLogo(asset.width, asset.height) : undefined,
    });
  }
  for (const dark of teamEntries.filter(logo => logo.dark)) {
    const candidates = teamEntries.filter(logo => logo.format === dark.format && !logo.dark && !logoVariants.has(logo.key));
    const light = candidates.find(logo => logo.name === dark.name)
      ?? candidates.find(logo => baseName(logo.name) === baseName(dark.name));
    if (light) {
      applyLogoVariants(light.key, dark.key);
      dark.variantOf = light.key;
      light.canDelete = light.canDelete && dark.canDelete;
    }
  }
  if (sharedReady) {
    for (const entry of logos) {
      if (!entry.format) continue;
      entry.hiddenFromPicker = true;
      const matches = teamEntries.filter(logo => logo.format === entry.format && !logo.variantOf);
      const replacement = matches.find(logo => logo.name === entry.name)
        ?? matches.find(logo => baseName(logo.name) === baseName(entry.name));
      entry.sharedReplacement = replacement?.key;
      if (replacement) replacement.labels = [...new Set([...replacement.labels, ...entry.labels])];
    }
  }
  logos.push(...teamEntries);
  for (const unit of uploads?.children ?? []) {
    if (!unit.visible || unit.width <= 0 || unit.height <= 0) continue;
    try {
      const thumb = await logoThumbnail(unit);
      logoNodes.set(unit.id, unit);
      logos.push({ key: unit.id, name: unit.name, dark: false, labels: [], aspect: unit.width / unit.height, thumb, variantOf: null });
    } catch (_e) {
      // A damaged upload should not prevent the other logos from loading.
    }
  }
  logos.sort((a, b) => a.name.localeCompare(b.name) || Number(a.dark) - Number(b.dark));
  for (const entry of logos) {
    logoEntries.set(entry.key, entry);
    if (!entry.format) continue;
    const otherFormat = logos.filter((logo) => logo.format && logo.format !== entry.format && !logo.variantOf && !logo.hiddenFromPicker);
    entry.alternateKey = (otherFormat.find((logo) => logo.name === entry.name)
      ?? otherFormat.find((logo) => baseName(logo.name) === baseName(entry.name)))?.key;
  }
  return { logos, source: containers.length ? containers.map((c) => c.name).join(' + ') : null };
}

async function sendLogos(selectKey?: string) {
  const { logos, source } = await loadLogos();
  figma.ui.postMessage({ type: 'logos', logos, source, selectKey });
  void sendSelectedArtwork();
}

async function logoFromUpload(file: LogoUpload): Promise<FrameNode | RectangleNode> {
  if ('svg' in file) return figma.createNodeFromSvg(file.svg);
  const image = figma.createImage(new Uint8Array(file.bytes));
  const { width, height } = await image.getSizeAsync();
  const node = figma.createRectangle();
  node.resize(width, height);
  node.fills = [{ type: 'IMAGE', imageHash: image.hash, scaleMode: 'FIT' }];
  return node;
}

function logoActionStatus(text: string, error = false) {
  figma.ui.postMessage({ type: 'status', text, error });
}

async function uploadLogos(files: LogoUpload[], unreadable: string[], format: CardFormat) {
  const teamUpload = Boolean(SHARED_LIBRARY_ORIGIN);
  if (teamUpload && !sharedKey) throw new Error('Connect to the team logo library to upload logos.');
  if (teamUpload && !canUploadShared[format]) throw new Error('You do not have permission to upload to this Drive folder.');
  let uploads = teamUpload ? null : await findUploads();
  let firstKey: string | undefined;
  let count = 0;
  const failed = [...unreadable];
  let firstError: string | undefined;
  for (const file of files) {
    let node: FrameNode | RectangleNode | undefined;
    try {
      node = await logoFromUpload(file);
      if (node.width <= 0 || node.height <= 0 || (node.type === 'FRAME' && !node.children.length)) {
        throw new Error('Empty artwork');
      }
      node.name = file.name.replace(/\.(png|jpe?g|svg)$/i, '').trim() || 'Uploaded logo';
      node.setPluginData(UPLOADED_ARTWORK_KEY, '1');
      if (teamUpload) {
        const png = await node.exportAsync({
          format: 'PNG', constraint: { type: node.width > node.height ? 'WIDTH' : 'HEIGHT', value: 256 },
        });
        const name = node.name;
        node.remove();
        const result = await libraryRequest('/logos', {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name, png: figma.base64Encode(png), format }),
        }) as { id: string };
        firstKey ??= 'shared:' + result.id;
      } else {
        const scale = Math.min(1, 160 / Math.max(node.width, node.height));
        if (scale < 1) node.rescale(scale);
        await logoThumbnail(node);
        uploads ??= createUploads();
        uploads.appendChild(node);
        firstKey ??= node.id;
      }
      count++;
    } catch (error) {
      if (node && !node.removed) node.remove();
      if (error instanceof Error) firstError ??= error.message;
      failed.push(file.name);
    }
  }
  if (count) {
    if (teamUpload) applySharedLibrary(await readSharedLogos());
    await sendLogos(firstKey);
  }
  if (failed.length) {
    const prefix = count ? `Uploaded ${count}. ` : '';
    logoActionStatus(prefix + `Could not upload ${failed.length} file${failed.length === 1 ? '' : 's'}: ${failed[0]}` +
      (failed.length > 1 ? ' and others.' : '.') + (firstError ? ' ' + firstError : ' Use a valid PNG, JPG or SVG.'), true);
  } else {
    logoActionStatus(`Uploaded ${count} logo${count === 1 ? '' : 's'}` + (teamUpload ? ' to the team library' : ' to this file'));
  }
}

async function deleteLogo(key: string) {
  const entry = logoEntries.get(key);
  if (!entry) throw new Error('This logo is no longer available.');
  if (entry.shared) {
    if (!entry.canDelete) throw new Error('You do not have permission to delete this logo in Drive.');
    const variant = logoVariants.get(key);
    try {
      for (const k of variant ? [variant.light, variant.dark] : [key]) {
        const id = k.slice('shared:'.length);
        await libraryRequest('/logos/' + encodeURIComponent(id), { method: 'DELETE' });
        sharedLogos = sharedLogos.filter(logo => logo.id !== id);
      }
    } finally {
      await sendLogos();
    }
    logoActionStatus('Moved the logo to Google Drive trash');
    return;
  } else if (discoveredSignatures.has(key)) {
    const removed = removedSignatures();
    const variant = logoVariants.get(key);
    for (const k of variant ? [variant.light, variant.dark] : [key]) {
      const signature = discoveredSignatures.get(k);
      if (signature) removed.add(signature);
    }
    figma.root.setPluginData(ROOT_REMOVED_LOGOS_KEY, JSON.stringify([...removed]));
  } else {
    const node = logoNodes.get(key);
    const uploads = await findUploads();
    if (!node || node.removed || !uploads || node.parent?.id !== uploads.id) throw new Error('This logo is no longer in the upload library.');
    node.remove();
  }
  await sendLogos();
  logoActionStatus('Deleted logo from the picker');
}

// ---------- Card building ----------
function solid(c: RGB3, opacity = 1): SolidPaint {
  return { type: 'SOLID', color: c, opacity };
}

function rgb(hex: string): RGB3 {
  const value = parseInt(hex.slice(1), 16);
  return { r: (value >> 16) / 255, g: ((value >> 8) & 255) / 255, b: (value & 255) / 255 };
}

function makeText(chars: string, font: FontName, size: number, lh: number, color: string, name: string): TextNode {
  const t = figma.createText();
  t.fontName = font;
  t.fontSize = size;
  t.lineHeight = { unit: 'PIXELS', value: lh };
  t.characters = chars;
  t.fills = [solid(rgb(color))];
  t.name = name;
  return t;
}

// light cards get the light artwork and dark cards the dark artwork, when the file has both
function logoForFormat(key: string | null, format: CardFormat): LogoEntry | undefined {
  let entry = logoEntries.get(key ?? '');
  if (entry?.sharedReplacement) entry = logoEntries.get(entry.sharedReplacement) ?? entry;
  if (!entry?.format || entry.format === format) return entry;
  return entry.alternateKey ? logoEntries.get(entry.alternateKey) : undefined;
}

function logoKeyFor(key: string, theme: Theme): string {
  const v = logoVariants.get(key);
  return v ? v[theme] : key;
}

function copyLogo(node: SceneNode, height: number, maxWidth: number): SceneNode {
  // copy the logo exactly as it is (keeps image crops and multi-part groups), then scale it to fit
  const isUpload = node.getPluginData(UPLOADED_ARTWORK_KEY) || node.parent?.id === figma.root.getPluginData(ROOT_UPLOADS_KEY);
  const picked = logoEntries.get(node.id);
  const name = node.name.startsWith('Logo · ')
    ? node.name
    : 'Logo · ' + (picked?.name || (isUpload ? node.name : unitName(node, unitHashes(node))));
  const copy = node.clone();
  const scale = Math.min(height / node.height, maxWidth / node.width);
  if ('rescale' in copy && scale !== 1) copy.rescale(scale);
  copy.name = name;
  if (node.getPluginData(UPLOADED_ARTWORK_KEY)) copy.setPluginData(UPLOADED_ARTWORK_KEY, '1');
  if ('locked' in copy) copy.locked = false;
  copy.visible = true;
  return copy;
}

function makePackagedLogo(asset: LogoAsset, name: string, height: number, maxWidth: number): RectangleNode {
  const image = figma.createImage(figma.base64Decode(asset.png));
  const scale = Math.min(height / asset.height, maxWidth / asset.width);
  const logo = figma.createRectangle();
  logo.resize(asset.width * scale, asset.height * scale);
  logo.fills = [{ type: 'IMAGE', imageHash: image.hash, scaleMode: 'FIT' }];
  logo.name = 'Logo · ' + name;
  logo.setPluginData(UPLOADED_ARTWORK_KEY, '1');
  return logo;
}

function autoLayout(): FrameNode {
  const f = figma.createFrame();
  f.layoutMode = 'VERTICAL';
  f.primaryAxisSizingMode = 'AUTO';
  f.counterAxisSizingMode = 'AUTO';
  return f;
}

function makeDistrictRail(card: FrameNode, data: CardData, t: Palette, logo: SceneNode | null) {
  card.layoutMode = 'VERTICAL';
  card.itemSpacing = GAP;
  card.paddingTop = card.paddingBottom = card.paddingLeft = PAD;
  card.primaryAxisAlignItems = 'MIN';
  card.counterAxisAlignItems = 'MIN';
  card.layoutSizingHorizontal = 'FIXED';
  card.layoutSizingVertical = 'FIXED';

  const label = makeText(data.label || ' ', FONT_MEDIUM, 12, 16, t.label, 'Label');
  label.textCase = data.uppercase ? 'UPPER' : 'ORIGINAL';
  card.appendChild(label);
  label.textAutoResize = 'HEIGHT';
  label.layoutSizingHorizontal = 'FILL';
  // exception: long labels (e.g. "VISA PRIVILEGE") get 8px right padding instead of 12 to stay on 2 lines
  card.paddingRight = PAD;
  if (label.height > LABEL_MAX_H) card.paddingRight = TIGHT_PAD_RIGHT;

  if (logo) card.appendChild(logo);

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
}

function positionText(card: FrameNode, node: TextNode, x: number, y: number, width: number, lines: number) {
  card.appendChild(node);
  node.resize(width, node.height);
  node.textAutoResize = 'HEIGHT';
  node.textTruncation = 'ENDING';
  node.maxLines = lines;
  node.x = x;
  node.y = y;
}

function makeZomatoRail(card: FrameNode, data: CardData, t: Palette, theme: Theme, logo: SceneNode | null) {
  const label = makeText(data.label || ' ', zomatoFont(theme === 'light' ? 'Medium' : 'SemiBold'), 12, 14, t.label, 'Label');
  label.textCase = data.uppercase ? 'UPPER' : 'ORIGINAL';
  positionText(card, label, 12, 12, 96, 2);
  if (logo) {
    card.appendChild(logo);
    logo.x = 12;
    logo.y = (theme === 'light' ? 55 : 51) + (24 - logo.height) / 2;
  }
  const offerY = theme === 'light' ? 92 : 88;
  positionText(card, makeText(data.headline, zomatoFont('Regular'), 14, 20, t.headline, 'Headline'), 12, offerY, 96, 1);
  if (data.subline) {
    positionText(card, makeText(data.subline, zomatoFont('Light'), 11, 14, t.sub, 'Subline'), 12, offerY + 20, 96, 1);
  }
}

function makeCrystal(card: FrameNode, data: CardData, t: Palette, brand: Brand, logo: SceneNode | null, crystalBox?: CrystalBox) {
  if (logo) {
    card.appendChild(logo);
    logo.x = crystalBox?.x ?? (CRYSTAL_COPY_X - logo.width) / 2;
    logo.y = crystalBox?.y ?? (CRYSTAL_H - logo.height) / 2;
  }
  const x = logo ? CRYSTAL_COPY_X : PAD;
  const width = CRYSTAL_W - x - 15;
  const isZomato = brand === 'zomato';
  const headline = makeText(data.headline, isZomato ? zomatoFont('Regular') : FONT_SEMIBOLD, 14, 20, t.headline, 'Headline');
  positionText(card, headline, x, 16, width, 1);
  if (data.subline) {
    const subline = makeText(data.subline, isZomato ? zomatoFont('Regular') : FONT_MEDIUM, 12, 16, t.sub, 'Subline');
    positionText(card, subline, x, 40, width, 2);
    if (subline.height > 16) {
      headline.y -= 4;
      subline.y -= 4;
    }
  } else {
    headline.y = (CRYSTAL_H - headline.height) / 2;
  }
}

function fillCard(card: FrameNode, data: CardData, theme: Theme, brand: Brand, format: CardFormat, artwork?: SceneNode) {
  const { width, height, palette, logoWidth, logoHeight } = cardSpec(format, brand, theme);
  const entry = logoForFormat(data.logoKey, format);
  const key = entry && logoKeyFor(entry.key, theme);
  const asset = key ? packagedArtwork.get(key) : undefined;
  const crystalBox = key ? logoEntries.get(key)?.crystalBox
    : format === 'crystal' && artwork ? fitCrystalLogo(artwork.width, artwork.height) : undefined;
  const src = (key ? logoNodes.get(key) : undefined) ?? artwork;
  card.layoutMode = 'NONE';
  card.resize(width, height);
  card.fills = [solid(rgb(palette.bg))];
  card.strokes = palette.stroke ? [solid(rgb(palette.stroke), palette.strokeOpacity)] : [];
  card.strokeWeight = 1;
  card.strokeAlign = 'INSIDE';
  card.cornerRadius = RADIUS;
  card.clipsContent = format === 'crystal' || brand === 'zomato';
  card.effects = palette.bottomShadow ? [{
    type: 'DROP_SHADOW', color: { ...rgb(palette.bottomShadow), a: 1 },
    offset: { x: 0, y: 3 }, radius: 0, spread: 0, visible: true, blendMode: 'NORMAL',
  }] : [];
  const oldChildren = [...card.children];
  const targetHeight = crystalBox?.height ?? (format === 'crystal' ? logoHeight : data.logoHeight);
  const targetWidth = crystalBox?.width ?? logoWidth;
  const logo = asset && entry ? makePackagedLogo(asset, entry.name, targetHeight, targetWidth)
    : src && src.width > 0 && src.height > 0 ? copyLogo(src, targetHeight, targetWidth) : null;
  if (logo) card.appendChild(logo);
  for (const child of oldChildren) child.remove();

  if (format === 'crystal') makeCrystal(card, data, palette, brand, logo, crystalBox);
  else if (brand === 'zomato') makeZomatoRail(card, data, palette, theme, logo);
  else makeDistrictRail(card, data, palette, logo);

  card.resize(width, height);
  const name = (format === 'crystal' ? data.headline : data.label || data.headline).replace(/\s+/g, ' ').trim();
  card.name = `${BRAND_NAMES[brand]} · ${FORMAT_NAMES[format]} · ${theme === 'light' ? 'LM' : 'DM'} · ${name || 'Promo'}`;
  card.setPluginData(PD_KEY, JSON.stringify({ data: { ...data, logoKey: entry?.key ?? (artwork ? data.logoKey : null) }, theme, brand, format }));
}

function placementOrigin(totalW: number, totalH: number): { x: number; y: number; parent: BaseNode & ChildrenMixin } {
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
  return { x: Math.round(c.x - totalW / 2), y: Math.round(c.y - totalH / 2), parent: figma.currentPage };
}

interface SavedCard {
  card: FrameNode;
  data: CardData;
  theme: Theme;
  brand: Brand;
  format: CardFormat;
}

function readCard(node: SceneNode): SavedCard | null {
  let n: BaseNode | null = node;
  while (n && n.type !== 'PAGE') {
    if (n.type === 'FRAME') {
      const raw = n.getPluginData(PD_KEY);
      if (raw) {
        try {
          const { data, theme, brand = 'district', format = 'rail' } = JSON.parse(raw) as Omit<SavedCard, 'card'>;
          return { card: n, data, theme, brand, format };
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
  const out: SavedCard[] = [];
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

function cardArtwork(card: FrameNode): SceneNode | undefined {
  return card.children.find((node) => node.name.startsWith('Logo · '));
}

let artworkRequest = 0;
async function sendSelectedArtwork() {
  const request = ++artworkRequest;
  const cards = selectedCards();
  const key = cards[0]?.data.logoKey;
  const format = cards[0]?.format;
  if (!key || !format || logoForFormat(key, format)) return;
  const previews: Partial<Record<Theme, { aspect: number; thumb: Uint8Array; crystalBox?: CrystalBox }>> = {};
  for (const theme of THEMES) {
    const match = cards.find((c) => c.theme === theme && c.format === format && c.data.logoKey === key);
    const node = match && cardArtwork(match.card);
    if (!node) continue;
    try {
      previews[theme] = {
        aspect: node.width / node.height, thumb: await logoThumbnail(node),
        crystalBox: format === 'crystal' ? fitCrystalLogo(node.width, node.height) : undefined,
      };
    } catch (_e) {
      // The card can still be edited when its preview is unavailable.
    }
  }
  if (request === artworkRequest) figma.ui.postMessage({ type: 'selection-artwork', key, previews });
}

function sendSelection() {
  const cards = selectedCards();
  figma.ui.postMessage({
    type: 'selection',
    count: cards.length,
    data: cards.length ? cards[0].data : null,
    format: cards[0]?.format,
  });
  void sendSelectedArtwork();
}

// ---------- Actions ----------
async function createCards(msg: CreateMsg) {
  const format = msg.format === 'crystal' ? 'crystal' : 'rail';
  await Promise.all([ensureFonts(), ensureZomatoFonts()]);
  const page = figma.currentPage;
  const district = cardSpec(format, 'district', 'light');
  const zomato = cardSpec(format, 'zomato', 'light');
  const { x, y, parent } = placementOrigin(district.width * 2 + COLUMN_GAP, district.height + zomato.height + ROW_GAP);
  const existing = msg.data.logoKey && !logoForFormat(msg.data.logoKey, format)
    ? selectedCards().filter((c) => c.data.logoKey === msg.data.logoKey && c.format === format)
    : [];

  const created: FrameNode[] = [];
  try {
    for (const brand of BRANDS) {
      for (const theme of THEMES) {
        const card = figma.createFrame();
        created.push(card);
        parent.appendChild(card);
        const match = existing.find((c) => c.theme === theme && c.brand === brand)
          ?? existing.find((c) => c.theme === theme) ?? existing[0];
        fillCard(card, msg.data, theme, brand, format, match && cardArtwork(match.card));
        card.x = x + (theme === 'dark' ? district.width + COLUMN_GAP : 0);
        card.y = y + (brand === 'zomato' ? district.height + ROW_GAP : 0);
      }
    }
  } catch (error) {
    for (const card of created) card.remove();
    throw error;
  }
  if (figma.currentPage.id === page.id) {
    page.selection = created;
    figma.viewport.scrollAndZoomIntoView(created);
  }
  const fallback = [
    fontFallback && 'Be Vietnam Pro → Inter',
    zomatoFamily !== 'Our Lexend' && `Our Lexend → ${zomatoFamily}`,
  ].filter(Boolean);
  figma.ui.postMessage({
    type: 'status',
    text: `Created 4 ${FORMAT_NAMES[format]} cards` + (fallback.length ? ` (${fallback.join(', ')})` : ''),
  });
}

async function updateCards(msg: UpdateMsg) {
  const cards = selectedCards();
  if (!cards.length) {
    figma.ui.postMessage({ type: 'status', text: 'Select a generated promo card first', error: true });
    return;
  }
  await Promise.all([ensureFonts(), cards.some((c) => c.brand === 'zomato') && ensureZomatoFonts()]);
  for (const c of cards) {
    const entry = logoForFormat(msg.data.logoKey, c.format);
    const keep = msg.data.logoKey && !entry &&
      (msg.data.logoKey === c.data.logoKey || logoEntries.has(msg.data.logoKey));
    const data = keep ? { ...msg.data, logoKey: c.data.logoKey } : msg.data;
    fillCard(c.card, data, c.theme, c.brand, c.format, keep ? cardArtwork(c.card) : undefined);
  }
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
figma.showUI(__html__, { width: 640, height: 784, title: 'Dining Promo' });

async function handleMessage(msg: UIMsg) {
  try {
    switch (msg.type) {
      case 'init':
        figma.ui.postMessage({ type: 'promo-previews', formats: promoPreviews() });
        if (SHARED_LIBRARY_ORIGIN) {
          sharedKey = (await figma.clientStorage.getAsync(SHARED_KEY_STORAGE + SHARED_LIBRARY_ORIGIN)) || '';
        }
        sendSharedStatus();
        await sendLogos();
        sendSelection();
        if (sharedKey) {
          const session = await libraryRequest('/auth/session') as { email: string };
          sharedEmail = session.email;
        }
        await refreshSharedLogos();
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
      case 'upload-logos':
        await uploadLogos(msg.files, msg.unreadable, msg.format);
        break;
      case 'delete-logo':
        await deleteLogo(msg.key);
        break;
      case 'connect-shared-library':
        await beginGoogleSignIn();
        break;
      case 'poll-shared-sign-in':
        await pollGoogleSignIn();
        break;
      case 'disconnect-shared-library':
        await disconnectSharedLibrary();
        break;
      case 'refresh-shared-library':
        await refreshSharedLogos();
        break;
      case 'create':
        await createCards(msg);
        break;
      case 'update':
        await updateCards(msg);
        break;
    }
  } catch (e) {
    const message = e instanceof Error ? e.message : String(e);
    if (SHARED_LIBRARY_ORIGIN && (msg.type === 'init' || msg.type === 'refresh-shared-library' ||
      msg.type === 'connect-shared-library' || msg.type === 'poll-shared-sign-in')) {
      sharedError = message;
      sendSharedStatus();
    }
    figma.ui.postMessage({ type: 'status', text: message, error: true });
  } finally {
    if (msg.type === 'poll-shared-sign-in') figma.ui.postMessage({ type: 'sign-in-poll-done' });
    if (msg.type === 'upload-logos' || msg.type === 'delete-logo' ||
      msg.type === 'connect-shared-library' || msg.type === 'disconnect-shared-library') {
      figma.ui.postMessage({ type: 'logo-action-done' });
    }
  }
}

let pendingMessage = Promise.resolve();
figma.ui.onmessage = (msg: UIMsg) => {
  pendingMessage = pendingMessage.then(() => handleMessage(msg));
};

figma.on('selectionchange', sendSelection);
figma.on('currentpagechange', () => {
  sendSelection();
});
