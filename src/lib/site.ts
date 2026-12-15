import { getCollection, type CollectionEntry } from 'astro:content';

export const SITE = {
  title: 'nixkom.id',
  tagline: 'Catatan sistem, Linux/Nix, dan jaringan',
  description: 'Panduan praktis berbahasa Indonesia tentang server Linux, Debian, NixOS, Docker, Git, Tailscale, dan jaringan, dari pemula sampai admin server.',
  author: 'Ahmad',
  github: 'https://github.com/nixkom',
  pageSize: 10,
};

export const MENU = [
  { id: 'home', name: 'Beranda', url: '/' },
  { id: 'posts', name: 'Artikel', url: '/posts/' },
  { id: 'notes', name: 'Catatan Ringkas', url: '/catatan-ringkas/' },
  { id: 'cheatsheet', name: 'Cheatsheet', url: '/cheatsheet/' },
  { id: 'categories', name: 'Kategori', url: '/categories/' },
  { id: 'tags', name: 'Tag', url: '/tags/' },
  { id: 'about', name: 'Tentang', url: '/about/' },
];

export type Post = CollectionEntry<'posts'>;
export type Note = CollectionEntry<'notes'>;
export type Cheatsheet = CollectionEntry<'cheatsheets'>;
type ContentEntry = Post | Note | Cheatsheet;

/** Newest last-updated first. */
export async function getPosts(): Promise<Post[]> {
  return (await getCollection('posts')).sort((a, b) => +lastUpdated(b) - +lastUpdated(a));
}

/** Newest first. */
export async function getNotes(): Promise<Note[]> {
  return (await getCollection('notes')).sort((a, b) => +b.data.date - +a.data.date);
}

/** Ordered by `order` ascending, then newest last-updated first. */
export async function getCheatsheets(): Promise<Cheatsheet[]> {
  return (await getCollection('cheatsheets')).sort(
    (a, b) => a.data.order - b.data.order || +lastUpdated(b) - +lastUpdated(a),
  );
}

/** Hugo `urlize`: lowercase, spaces to dashes. */
export const slug = (s: string) => s.trim().toLowerCase().replace(/\s+/g, '-');

export const postUrl = (p: Post) => `/posts/${p.id}/`;
export const noteUrl = (n: Note) => `/catatan-ringkas/${n.id}/`;
export const cheatsheetUrl = (c: Cheatsheet) => `/cheatsheet/${c.id}/`;

export const fmtDate = (d: Date) =>
  d.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Asia/Jakarta' });
export const isoDate = (d: Date) => d.toLocaleDateString('sv-SE', { timeZone: 'Asia/Jakarta' });
export const isUpdated = (published: Date, updated?: Date): updated is Date =>
  Boolean(updated && isoDate(updated) > isoDate(published));

/** Last-updated date, falling back to published date if `updated` is absent or not newer. */
export const lastUpdated = (p: ContentEntry): Date =>
  p.data.updated && +p.data.updated > +p.data.date ? p.data.updated : p.data.date;

const words = (body = '') => body.split(/\s+/).filter(Boolean).length;
export const wordCount = (p: ContentEntry) => words(p.body);
export const readingTime = (p: ContentEntry) => Math.max(1, Math.ceil(words(p.body) / 212));

export const summary = (p: ContentEntry, n: number) => {
  const t = p.data.description ?? (p.body ?? '').replace(/^\s*(?:[-+]\s+|-{3,}\s*$)/gm, '').replace(/[#`*>_\[\]]/g, '').replace(/\s+/g, ' ').trim();
  return t.length > n ? t.slice(0, n - 1).trimEnd() + '…' : t;
};

/** Terms of a taxonomy with their posts, alphabetical. */
export function terms(posts: Post[], key: 'tags' | 'categories') {
  const m = new Map<string, { slug: string; name: string; posts: Post[] }>();
  for (const p of posts)
    for (const name of p.data[key]) {
      const s = slug(name);
      (m.get(s) ?? m.set(s, { slug: s, name, posts: [] }).get(s)!).posts.push(p);
    }
  return [...m.values()].sort((a, b) => a.name.localeCompare(b.name));
}
