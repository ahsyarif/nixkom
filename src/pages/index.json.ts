import { getPosts, getCheatsheets, postUrl, cheatsheetUrl, fmtDate, lastUpdated, summary } from '../lib/site';

export async function GET() {
  const [posts, cheatsheets] = await Promise.all([getPosts(), getCheatsheets()]);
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
