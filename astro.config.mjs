import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { satteri } from '@astrojs/markdown-satteri';
import { defineHastPlugin } from 'satteri';
import Slugger from 'github-slugger';

const LANG_LABELS = {
  bash: 'Shell', sh: 'Shell', zsh: 'Shell', shell: 'Shell', console: 'Shell',
  ts: 'TypeScript', tsx: 'TSX', js: 'JavaScript', jsx: 'JSX', mjs: 'JavaScript',
  css: 'CSS', html: 'HTML', json: 'JSON', yaml: 'YAML', yml: 'YAML', toml: 'TOML',
  py: 'Python', python: 'Python', go: 'Go', rust: 'Rust', c: 'C', cpp: 'C++',
  nix: 'Nix', sql: 'SQL', diff: 'Diff', text: 'Text', md: 'Markdown',
};
const langLabel = (lang) => LANG_LABELS[(lang || 'text').toLowerCase()] ?? lang;

const text = (value) => ({ type: 'text', value });
const el = (tagName, properties, children) => ({ type: 'element', tagName, properties, children });

const makeCopyIcon = () => el('svg', {
  viewBox: '0 0 24 24', width: '14', height: '14', fill: 'none', stroke: 'currentColor',
  'stroke-width': '1.75', 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'aria-hidden': 'true',
}, [
  el('rect', { x: '9', y: '9', width: '13', height: '13', rx: '2', ry: '2' }, []),
  el('path', { d: 'M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1' }, []),
]);

const shikiCodeBlock = {
  name: 'code-block',
  root(node) {
    const label = langLabel(this.options.lang);
    const i = node.children.findIndex((c) => c.type === 'element' && c.tagName === 'pre');
    if (i === -1) return;
    const pre = node.children[i];
    node.children[i] = el('div', { className: ['code-block'] }, [
      el('div', { className: ['code-header'] }, [
        el('span', { className: ['code-lang'] }, [text(label)]),
        el('button', { type: 'button', className: ['copy-btn'], 'aria-label': `Salin kode ${label}` }, [
          makeCopyIcon(),
          el('span', { className: ['copy-label'] }, [text('Salin')]),
        ]),
      ]),
      pre,
    ]);
  },
};

// Wraps tables in a scrollable .table-wrap region, scopes header cells,
// and makes h2/h3 targets focusable with a build-time anchor link.
// Factory form keeps the slugger per-compile, mirroring Astro's heading-ids
// plugin so preassigned `id`s match exactly. Runs before heading-ids, so we
// set the `id` ourselves (existing ids are respected).
const contentTransforms = () => {
  const slugger = new Slugger();
  return defineHastPlugin({
  name: 'nixkom-content-transforms',
  element: [
    {
      filter: ['table'],
      visit(node, ctx) {
        ctx.wrapNode(node, el('div', {
          className: ['table-wrap'], tabindex: '0', role: 'region', 'aria-label': 'Tabel',
        }, []));
      },
    },
    {
      filter: ['pre'],
      visit(node, ctx) {
        const code = node.children?.find((c) => c.type === 'element' && c.tagName === 'code');
        const classes = Array.isArray(code?.properties?.className) ? code.properties.className : [];
        if (!code || !classes.includes('language-mermaid')) return;
        ctx.setProperty(node, 'className', ['mermaid-source']);
        ctx.wrapNode(node, el('figure', {
          className: ['mermaid-diagram'],
          'data-mermaid': '',
          tabindex: '0',
          role: 'region',
          'aria-label': 'Diagram',
        }, []));
      },
    },
    {
      filter: ['th'],
      visit(node, ctx) {
        const row = ctx.parent(node);
        const head = row && ctx.parent(row);
        if (row?.tagName === 'tr' && head?.tagName === 'thead') {
          ctx.setProperty(node, 'scope', 'col');
        }
      },
    },
    {
      filter: ['h2', 'h3'],
      visit(node, ctx) {
        const id = typeof node.properties?.id === 'string' && node.properties.id
          ? node.properties.id
          : slugger.slug(ctx.textContent(node));
        ctx.setProperty(node, 'id', id);
        ctx.setProperty(node, 'tabindex', '-1');
        ctx.appendChild(node, el('a', {
          className: ['heading-anchor'], href: `#${id}`,
          'aria-label': 'Tautan langsung ke bagian ini',
        }, []));
      },
    },
  ],
  });
};

export default defineConfig({
  site: 'https://nixkom.id',
  integrations: [sitemap()],
  markdown: {
    processor: satteri({ hastPlugins: [contentTransforms] }),
    syntaxHighlight: {
      type: 'shiki',
      excludeLangs: ['mermaid'],
    },
    shikiConfig: {
      themes: { light: 'github-light', dark: 'github-dark' },
      defaultColor: false,
      transformers: [shikiCodeBlock],
    },
  },
});
