// Secret Santa core: names, draw, keys and encryption. Browser + Node 20+ (WebCrypto).

const MAX_NAME = 60;
export const MAX_WISH = 1000;

export function parseNames(text) {
  const names = String(text).split(/\r?\n/).map(s => s.trim().replace(/\s+/g, ' ')).filter(Boolean);
  const seen = new Set();
  for (const n of names) {
    if (n.length > MAX_NAME) throw new Error(`Ad çox uzundur: "${n.slice(0, 20)}…"`);
    const key = n.toLocaleLowerCase('az');
    if (seen.has(key)) throw new Error(`Ad təkrarlanır: "${n}"`);
    seen.add(key);
  }
  return names;
}

function randomInt(max) {
  const limit = Math.floor(0x100000000 / max) * max;
  const buf = new Uint32Array(1);
  do { crypto.getRandomValues(buf); } while (buf[0] >= limit);
  return buf[0] % max;
}

// Shuffle, then link everyone into one circle: nobody draws themselves.
export function draw(names) {
  if (names.length < 3) throw new Error('Püşk üçün ən azı 3 nəfər lazımdır');
  const order = [...names];
  for (let i = order.length - 1; i > 0; i--) {
    const j = randomInt(i + 1);
    [order[i], order[j]] = [order[j], order[i]];
  }
  return order.map((giver, i) => ({ giver, receiver: order[(i + 1) % order.length] }));
}

// ---------- encoding ----------
export const b64url = bytes => {
  let s = '';
  for (const b of bytes) s += String.fromCharCode(b);
  return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
};
export const unb64url = str => {
  if (typeof str !== 'string' || !/^[A-Za-z0-9_-]+$/.test(str)) throw new Error('Link pozulub');
  const s = atob(str.replace(/-/g, '+').replace(/_/g, '/'));
  return Uint8Array.from(s, c => c.charCodeAt(0));
};
const hex = bytes => [...bytes].map(b => b.toString(16).padStart(2, '0')).join('');
const enc = new TextEncoder();
const dec = new TextDecoder();

export const randomToken = n => b64url(crypto.getRandomValues(new Uint8Array(n)));

// ---------- usernames, passwords, event id ----------
const AZ = { 'ə': 'a', 'ş': 'sh', 'ç': 'ch', 'ğ': 'gh', 'ı': 'i', 'i̇': 'i', 'ö': 'o', 'ü': 'u' };
const OFFICIAL = { j: 'zh', c: 'j', q: 'g', x: 'kh' }; // Azerbaijani passport-style spelling
const latin = t => t
  .replace(/[əşçğıöü]|i̇/g, c => AZ[c])
  .normalize('NFD').replace(/[̀-ͯ]/g, '')
  .replace(/[^a-z0-9]+/g, '.').replace(/^\.+|\.+$/g, '');
const lower = t => String(t).toLocaleLowerCase('az').normalize('NFC');

// Official latin form of an Azerbaijani name: "Cavanşir Quliyev" -> "javanshir.guliyev"
export function normalizeUsername(text) {
  return latin(lower(text).replace(/[jcqx]/g, c => OFFICIAL[c]));
}
// What a typed username / first name may mean: as typed in latin, or the official form.
export function loginCandidates(text) {
  return [...new Set([latin(lower(text)), normalizeUsername(text)])].filter(Boolean);
}
export function usernameFor(name, taken) {
  const base = normalizeUsername(name) || 'user';
  let u = base, i = 2;
  while (taken.has(u)) u = `${base}${i++}`;
  taken.add(u);
  return u;
}
export function parseEvent(hash) {
  const ev = String(hash || '').replace(/^#/, '');
  if (!/^[A-Za-z0-9_-]{12}$/.test(ev)) throw new Error('Link pozulub');
  return ev;
}
// The person's secret comes from event + canonical username + password (slow hash against guessing).
export async function secretFromLogin(ev, username, password) {
  const key = await crypto.subtle.importKey('raw', enc.encode(String(password)), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', hash: 'SHA-256', iterations: 200000, salt: enc.encode(`cci-santa|${ev}|${String(username)}`) }, key, 128);
  return b64url(new Uint8Array(bits));
}

// ---------- everything a person needs comes from their link secret ----------
export async function deriveIdentity(secret) {
  const ikm = await crypto.subtle.importKey('raw', unb64url(secret), 'HKDF', false, ['deriveBits']);
  const bits = async (info, n) => new Uint8Array(await crypto.subtle.deriveBits(
    { name: 'HKDF', hash: 'SHA-256', salt: enc.encode('cci-santa-v1'), info: enc.encode(info) }, ikm, n * 8));
  return {
    email: `u${hex(await bits('id', 16))}@santa.example.com`,
    password: b64url(await bits('pw', 24)),
    assignKey: b64url(await bits('assign', 32)),
    wishKey: b64url(await bits('wish', 32)),
  };
}

// AES-GCM: output = b64url(iv | ciphertext)
export async function seal(keyB64, obj) {
  const key = await crypto.subtle.importKey('raw', unb64url(keyB64), 'AES-GCM', false, ['encrypt']);
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const ct = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, enc.encode(JSON.stringify(obj))));
  const out = new Uint8Array(12 + ct.length);
  out.set(iv); out.set(ct, 12);
  return b64url(out);
}
export async function open(keyB64, sealed) {
  const bytes = unb64url(sealed);
  const key = await crypto.subtle.importKey('raw', unb64url(keyB64), 'AES-GCM', false, ['decrypt']);
  const pt = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: bytes.slice(0, 12) }, key, bytes.slice(12));
  return JSON.parse(dec.decode(pt));
}
