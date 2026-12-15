import { getPosts, getNotes, getCheatsheets, postUrl, noteUrl, cheatsheetUrl, fmtDate, lastUpdated, summary } from '../lib/site';

export async function GET() {
  const [posts, notes, cheatsheets] = await Promise.all([getPosts(), getNotes(), getCheatsheets()]);
  const items = [
    ...posts.map((p) => {
      const d = lastUpdated(p);
      return {
        ts: +d,
        title: p.data.title,
        permalink: postUrl(p),
        date: `Diperbarui ${fmtDate(d)}`,
        summary: summary(p, 140),
        tags: p.data.tags,
        categories: p.data.categories,
      };
    }),
    ...notes.map((n) => ({
      ts: +n.data.date,
      title: n.data.title,
      permalink: noteUrl(n),
      date: fmtDate(n.data.date),
      summary: summary(n, 140),
      tags: n.data.tags,
      categories: ['Catatan Ringkas'],
    })),
    ...cheatsheets.map((c) => {
      const d = lastUpdated(c);
      return {
        ts: +d,
        title: c.data.title,
        permalink: cheatsheetUrl(c),
        date: `Diperbarui ${fmtDate(d)}`,
        summary: summary(c, 140),
        tags: c.data.tags,
        categories: ['Cheatsheet'],
      };
    }),
  ].sort((a, b) => b.ts - a.ts);

  return Response.json(items.map(({ ts: _ts, ...item }) => item));
}
