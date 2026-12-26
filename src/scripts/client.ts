const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T | null;
const reducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const announce = (msg: string) => {
  const el = $('live-announcer');
  if (el) el.textContent = msg;
};

/* ---------- 1. Theme toggle (two-state, meta color-scheme driven) ---------- */
const metaScheme = document.querySelector<HTMLMetaElement>('meta[name="color-scheme"]');
const systemScheme = () => (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
const storedScheme = () => {
  try { return localStorage.getItem('color-scheme'); } catch { return null; }
};
const applyStored = () => {
  const s = storedScheme();
  if (metaScheme) metaScheme.content = s === 'light' || s === 'dark' ? s : 'light dark';
};
const resolvedScheme = (): 'light' | 'dark' => {
  const c = metaScheme?.content;
  return c === 'light' || c === 'dark' ? c : systemScheme();
};
const schemeListeners = new Set<() => void>();
const notifyScheme = () => schemeListeners.forEach((fn) => fn());
$('theme-toggle')?.addEventListener('click', () => {
  const stored = storedScheme();
  const rendered = stored === 'light' || stored === 'dark' ? stored : systemScheme();
  const target = rendered === 'dark' ? 'light' : 'dark';
  try {
    if (target === systemScheme()) localStorage.removeItem('color-scheme');
    else localStorage.setItem('color-scheme', target);
    localStorage.removeItem('theme'); // drop legacy key
  } catch { /* storage unavailable */ }
  // Reverting to system means clearing the override entirely, not pinning `target`.
  if (metaScheme) metaScheme.content = target === systemScheme() ? 'light dark' : target;
  notifyScheme();
  announce(target === 'dark' ? 'Mode gelap aktif' : 'Mode terang aktif');
});
window.addEventListener('storage', (e) => {
  if (e.key === 'color-scheme' || e.key === null) {
    applyStored();
    notifyScheme();
  }
});
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => {
  if (metaScheme?.content === 'light dark') notifyScheme();
});

/* ---------- 2. Search dialog ---------- */
type Hit = { title: string; permalink: string; date: string; summary: string; tags: string[]; categories: string[] };
const searchDialog = $('search-dialog') as HTMLDialogElement | null;
const searchInput = $('search-input') as HTMLInputElement | null;
const searchResults = $('search-results');
const searchDefault = $('search-default');
const searchStatus = $('search-status');
let searchIndex: Hit[] | null = null;
let searchLoading = false;
let searchFailed = false;
let activeHit = -1;
let hits: Hit[] = [];
let announceTimer: ReturnType<typeof setTimeout> | undefined;
const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]!));

const setStatus = (msg: string) => {
  clearTimeout(announceTimer);
  announceTimer = setTimeout(() => { if (searchStatus) searchStatus.textContent = msg; }, 150);
};

const renderHits = () => {
  if (!searchResults) return;
  if (!hits.length) {
    searchResults.innerHTML = '<p class="search-empty">Tidak ada artikel yang cocok. Coba kata kunci lain.</p>';
    setStatus('Tidak ada hasil');
    return;
  }
  searchResults.innerHTML = hits.map((h, i) =>
    `<a href="${h.permalink}" class="search-hit${i === activeHit ? ' is-active' : ''}"${i === activeHit ? ' aria-current="true"' : ''}>
      <strong>${esc(h.title)}</strong>
      <span class="search-hit-meta">${h.date}${h.categories.length ? ` · ${esc(h.categories.join(', '))}` : ''}</span>
      <span class="search-hit-sum">${esc(h.summary)}</span>
    </a>`).join('');
  setStatus(`${hits.length} hasil ditemukan`);
};

const loadIndex = async () => {
  if (searchIndex || searchLoading) return;
  searchLoading = true;
  searchFailed = false;
  if (searchResults && searchInput?.value.trim()) {
    searchResults.hidden = false;
    searchResults.innerHTML = '<p class="search-state">Memuat indeks pencarian…</p>';
  }
  try {
    const res = await fetch('/index.json');
    if (!res.ok) throw new Error(String(res.status));
    searchIndex = await res.json();
  } catch {
    searchFailed = true;
    if (searchResults && searchInput?.value.trim()) {
      searchResults.innerHTML = '<p class="search-state">Gagal memuat indeks. <button type="button" class="btn btn-ghost" data-search-retry>Coba lagi</button></p>';
      setStatus('Gagal memuat indeks pencarian');
    }
  } finally {
    searchLoading = false;
  }
};

const runSearch = async () => {
  if (!searchInput || !searchResults || !searchDefault) return;
  const q = searchInput.value.trim().toLowerCase();
  activeHit = -1;
  if (!q) {
    searchResults.hidden = true;
    searchDefault.hidden = false;
    setStatus('');
    return;
  }
  searchDefault.hidden = true;
  searchResults.hidden = false;
  await loadIndex();
  if (searchFailed || !searchIndex) return;
  hits = searchIndex.filter((p) =>
    p.title.toLowerCase().includes(q) ||
    p.summary.toLowerCase().includes(q) ||
    p.tags.some((t) => t.toLowerCase().includes(q)) ||
    p.categories.some((c) => c.toLowerCase().includes(q))
  ).slice(0, 8);
  renderHits();
};

const openSearch = () => {
  if (!searchDialog || searchDialog.open) return;
  searchDialog.showModal();
  searchInput?.focus();
  searchInput?.select();
  void loadIndex();
};

if (searchDialog && searchInput) {
  $('search-trigger')?.addEventListener('click', openSearch);
  document.querySelectorAll('[data-search-trigger]').forEach((b) => b.addEventListener('click', openSearch));
  $('search-close')?.addEventListener('click', () => searchDialog.close());
  searchInput.addEventListener('input', () => void runSearch());
  searchResults?.addEventListener('click', (e) => {
    if ((e.target as Element).closest('[data-search-retry]')) {
      searchIndex = null;
      void loadIndex().then(runSearch);
    }
  });
  searchDialog.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      const links = [...(searchResults?.querySelectorAll<HTMLAnchorElement>('.search-hit') ?? [])];
      if (!links.length) return;
      e.preventDefault();
      activeHit = e.key === 'ArrowDown'
        ? Math.min(activeHit + 1, links.length - 1)
        : Math.max(activeHit - 1, 0);
      renderHits();
      searchResults?.querySelectorAll<HTMLAnchorElement>('.search-hit')[activeHit]
        ?.scrollIntoView({ block: 'nearest' });
      setStatus(`${activeHit + 1} dari ${links.length}: ${hits[activeHit]?.title ?? ''}`);
    } else if (e.key === 'Enter' && activeHit >= 0 && hits[activeHit]) {
      e.preventDefault();
      window.location.href = hits[activeHit].permalink;
    }
  });
  // closedby="any" fallback for browsers without it (Safari)
  if (!('closedBy' in HTMLDialogElement.prototype)) {
    const outside = (e: PointerEvent, d: HTMLDialogElement) => {
      const r = d.getBoundingClientRect();
      return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    };
    let pressedOutside = false;
    searchDialog.addEventListener('pointerdown', (e) => { pressedOutside = outside(e, searchDialog); });
    searchDialog.addEventListener('pointerup', (e) => {
      if (pressedOutside && outside(e, searchDialog)) searchDialog.close();
    });
  }
}

window.addEventListener('keydown', (e) => {
  const tag = (document.activeElement?.tagName ?? '').toLowerCase();
  const typing = tag === 'input' || tag === 'textarea' || tag === 'select';
  if ((e.key === '/' && !typing) || ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k')) {
    e.preventDefault();
    openSearch();
  }
});

/* ---------- 3. Mobile navigation drawer ---------- */
const drawer = $('nav-drawer') as HTMLDialogElement | null;
const drawerOpen = $('drawer-open');
const drawerClose = $('drawer-close');
if (drawer) {
  const scroller = drawer.querySelector<HTMLElement>('.drawer-scroller');
  const sheet = drawer.querySelector<HTMLElement>('.drawer-sheet');
  if (scroller && sheet && drawerOpen) {
    const openDrawer = async () => {
      drawer.showModal();
      if (!CSS.supports('scroll-initial-target', 'nearest')) {
        scroller.scrollTo({ left: scroller.offsetWidth, behavior: 'instant' as ScrollBehavior });
        await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
      }
      scroller.scrollTo({ left: 0, behavior: 'auto' });
    };
    const closeDrawer = () => {
      scroller.scrollTo({ left: scroller.offsetWidth, behavior: 'auto' });
    };
    const threshold = 1 / window.innerWidth;
    let hasOpened = false;
    const observer = new IntersectionObserver((entries) => {
      const entry = entries.at(-1)!;
      if (hasOpened && entry.intersectionRatio < threshold) {
        drawer.close();
      }
      if (entry.intersectionRatio >= 0.98) {
        hasOpened = true;
        drawerOpen.setAttribute('aria-expanded', 'true');
      }
    }, { root: drawer, threshold: [threshold, 0.98] });
    observer.observe(sheet);
    drawer.addEventListener('close', () => {
      hasOpened = false;
      drawerOpen.setAttribute('aria-expanded', 'false');
    });
    drawerOpen.addEventListener('click', () => void openDrawer());
    drawerClose?.addEventListener('click', closeDrawer);
    drawer.addEventListener('click', (e) => {
      if (!sheet.contains(e.target as Node)) closeDrawer();
    });
    drawer.addEventListener('cancel', (e) => {
      if (e.cancelable) {
        e.preventDefault();
        closeDrawer();
      }
    });
    if (!CSS.supports('animation-timeline', 'scroll()')) {
      scroller.addEventListener('scroll', () => {
        const ratio = 1 - scroller.scrollLeft / sheet.offsetWidth;
        drawer.style.setProperty('--drawer-backdrop', String(Math.max(0, Math.min(1, ratio))));
      }, { passive: true });
    }
  }
}

/* ---------- 4 & 5. Copy buttons (event delegation) ---------- */
const flashCopied = (btn: HTMLElement, label: string | null) => {
  btn.classList.add('copied');
  const l = label ? btn.querySelector(label) : null;
  const prev = l?.textContent;
  if (l) l.textContent = 'Disalin';
  setTimeout(() => {
    btn.classList.remove('copied');
    if (l && prev !== undefined) l.textContent = prev;
  }, 1600);
};
document.addEventListener('click', async (e) => {
  const copyBtn = (e.target as Element).closest<HTMLElement>('.copy-btn');
  const shareBtn = (e.target as Element).closest<HTMLElement>('[data-copy-url]');
  const btn = copyBtn ?? shareBtn;
  if (!btn) return;
  const text = copyBtn
    ? copyBtn.closest('.code-block')?.querySelector('pre')?.innerText ?? ''
    : window.location.href;
  try {
    await navigator.clipboard.writeText(text);
    flashCopied(btn, copyBtn ? '.copy-label' : 'span');
    announce(copyBtn ? 'Kode disalin ke clipboard' : 'Tautan disalin ke clipboard');
  } catch {
    announce('Gagal menyalin ke clipboard');
  }
});

/* ---------- 6. Reading progress fallback ---------- */
const progress = $('reading-progress');
if (progress && !CSS.supports('animation-timeline', 'scroll()')) {
  const update = () => {
    if (reducedMotion()) {
      progress.style.transform = 'scaleX(0)';
      return;
    }
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const p = max > 0 ? Math.min(1, window.scrollY / max) : 0;
    progress.style.transform = `scaleX(${p})`;
  };
  window.addEventListener('scroll', update, { passive: true });
  update();
}

/* ---------- 7. TOC scrollspy ---------- */
const tocNav = $('toc-nav');
if (tocNav) {
  const links = [...tocNav.querySelectorAll<HTMLAnchorElement>('a[href^="#"]')];
  const mark = (id: string | null) => {
    links.forEach((l) => {
      const on = l.getAttribute('href') === `#${id}`;
      l.classList.toggle('target-current', on);
      if (on) l.setAttribute('aria-current', 'true');
      else l.removeAttribute('aria-current');
    });
  };
  if (CSS.supports('scroll-target-group: auto')) {
    const sync = () => {
      const cur = tocNav.querySelector('a:target-current');
      links.forEach((l) => {
        if (l === cur) l.setAttribute('aria-current', 'true');
        else l.removeAttribute('aria-current');
      });
    };
    sync();
    document.addEventListener('scrollend', sync);
    window.addEventListener('hashchange', sync);
  } else {
    const heads = [...document.querySelectorAll<HTMLElement>('.prose h2[id], .prose h3[id]')];
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting) mark(en.target.id);
      });
    }, { rootMargin: '-45% 0px -50% 0px', threshold: 0 });
    heads.forEach((h) => io.observe(h));
  }
}

/* ---------- 8. Back to top ---------- */
const backTop = $('back-to-top');
if (backTop) {
  const onScroll = () => { backTop.hidden = window.scrollY < 480; };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
  backTop.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: reducedMotion() ? 'auto' : 'smooth' });
  });
}

/* ---------- 9. Cheatsheet filter & command copy ---------- */
const csContent = document.querySelector<HTMLElement>('[data-cheatsheet-content]');
if (csContent) {
  const copySvg = '<svg class="cmd-icon-copy" viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>';
  const checkSvg = '<svg class="cmd-icon-check" viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg>';

  csContent.querySelectorAll<HTMLTableElement>('table').forEach((table) => {
    const headers = [...table.querySelectorAll('thead th')].map((th) => th.textContent?.trim() ?? '');
    const isCommandTable = headers[0] === 'Perintah';
    table.querySelectorAll<HTMLTableRowElement>('tbody tr').forEach((tr) => {
      const cells = [...tr.querySelectorAll<HTMLTableCellElement>('td')];
      cells.forEach((td, idx) => {
        if (headers[idx]) td.dataset.label = headers[idx];
      });
      if (!isCommandTable || !cells[0]) return;
      const code = cells[0].querySelector('code');
      const cmd = code?.textContent?.trim() ?? '';
      if (!cmd || /^Ctrl\+/i.test(cmd)) return;

      const wrap = document.createElement('div');
      wrap.className = 'cmd-cell';
      while (cells[0].firstChild) wrap.appendChild(cells[0].firstChild);

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'cmd-copy-btn';
      btn.setAttribute('aria-label', `Salin perintah ${cmd}`);
      btn.dataset.cmd = cmd;
      btn.innerHTML = `${copySvg}${checkSvg}`;
      wrap.appendChild(btn);
      cells[0].appendChild(wrap);
    });
  });

  csContent.addEventListener('click', async (e) => {
    const btn = (e.target as Element).closest<HTMLButtonElement>('.cmd-copy-btn');
    if (!btn) return;
    const cmd = btn.dataset.cmd ?? '';
    if (!cmd) return;
    try {
      await navigator.clipboard.writeText(cmd);
      btn.classList.add('copied');
      announce('Perintah disalin ke clipboard');
      setTimeout(() => btn.classList.remove('copied'), 1600);
    } catch {
      announce('Gagal menyalin ke clipboard');
    }
  });

  const filterInput = $('cheatsheet-filter') as HTMLInputElement | null;
  const clearBtn = $('cheatsheet-filter-clear') as HTMLButtonElement | null;
  const countEl = $('cheatsheet-filter-count');
  const emptyEl = $('cheatsheet-empty');
  const resetBtn = $('cheatsheet-reset');

  if (filterInput && countEl && emptyEl) {
    type RowEntry = { tr: HTMLTableRowElement; text: string };
    type TableEntry = { wrap: HTMLElement; rows: RowEntry[] };
    type SectionEntry = { heading: HTMLElement; nodes: HTMLElement[]; tables: TableEntry[]; rows: RowEntry[] };

    const preamble: HTMLElement[] = [];
    const sections: SectionEntry[] = [];
    let current: SectionEntry | null = null;

    [...csContent.children].forEach((child) => {
      const el = child as HTMLElement;
      if (el.tagName === 'H2') {
        current = { heading: el, nodes: [el], tables: [], rows: [] };
        sections.push(current);
      } else if (!current) {
        preamble.push(el);
      } else {
        current.nodes.push(el);
        const headingText = current.heading.textContent ?? '';
        el.querySelectorAll<HTMLTableElement>('table').forEach((table) => {
          const wrap = (table.closest('.table-wrap') as HTMLElement | null) ?? table;
          const rows = [...table.querySelectorAll<HTMLTableRowElement>('tbody tr')].map((tr) => ({
            tr,
            text: `${headingText} ${tr.textContent ?? ''}`.toLowerCase(),
          }));
          current!.tables.push({ wrap, rows });
          current!.rows.push(...rows);
        });
      }
    });

    const totalRows = sections.reduce((sum, s) => sum + s.rows.length, 0);
    let filterAnnounceTimer: ReturnType<typeof setTimeout> | undefined;

    const applyFilter = (shouldAnnounce = true) => {
      const raw = filterInput.value.trim().toLowerCase();
      const tokens = raw ? raw.split(/\s+/) : [];
      const filtering = tokens.length > 0;
      let visibleRows = 0;

      preamble.forEach((el) => { el.hidden = filtering; });

      sections.forEach((sec) => {
        if (sec.rows.length === 0) {
          sec.nodes.forEach((n) => { n.hidden = filtering; });
          return;
        }
        let secVisible = 0;
        sec.tables.forEach((tbl) => {
          let tblVisible = 0;
          tbl.rows.forEach((r) => {
            const match = !filtering || tokens.every((t) => r.text.includes(t));
            r.tr.hidden = !match;
            if (match) tblVisible++;
          });
          tbl.wrap.hidden = tblVisible === 0;
          secVisible += tblVisible;
        });
        visibleRows += secVisible;
        const hideSection = secVisible === 0;
        sec.nodes.forEach((n) => {
          if (n.classList.contains('table-wrap')) {
            if (hideSection) n.hidden = true;
          } else if (filtering && n !== sec.heading) {
            n.hidden = true;
          } else {
            n.hidden = hideSection;
          }
        });
      });

      if (clearBtn) clearBtn.hidden = !filtering;
      emptyEl.hidden = visibleRows > 0;
      const summaryText = filtering
        ? `Menampilkan ${visibleRows} dari ${totalRows} perintah`
        : `Menampilkan ${totalRows} perintah`;
      countEl.textContent = summaryText;

      if (shouldAnnounce) {
        clearTimeout(filterAnnounceTimer);
        filterAnnounceTimer = setTimeout(() => {
          announce(visibleRows > 0 ? summaryText : 'Tidak ada perintah yang cocok');
        }, 200);
      }
    };

    const clearFilter = () => {
      filterInput.value = '';
      applyFilter(true);
      filterInput.focus();
    };

    filterInput.addEventListener('input', () => applyFilter(true));
    filterInput.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && filterInput.value) {
        e.preventDefault();
        clearFilter();
      }
    });
    clearBtn?.addEventListener('click', clearFilter);
    resetBtn?.addEventListener('click', clearFilter);
    applyFilter(false);
  }
}

/* ---------- 10. Lazy Mermaid diagrams ---------- */
const mermaidBlocks = [...document.querySelectorAll<HTMLElement>('[data-mermaid]')];
if (mermaidBlocks.length > 0) {
  type MermaidEntry = { source: string; sourceEl: HTMLElement; rendered: boolean };
  const entries = new Map<HTMLElement, MermaidEntry>();
  mermaidBlocks.forEach((block) => {
    const sourceEl = block.querySelector<HTMLElement>('.mermaid-source');
    const source = sourceEl?.textContent?.trim() ?? '';
    if (sourceEl && source) {
      entries.set(block, { source, sourceEl, rendered: false });
    }
  });

  const getMermaidThemeVars = (scheme: 'light' | 'dark') =>
    scheme === 'dark'
      ? {
          theme: 'base' as const,
          darkMode: true,
          themeVariables: {
            fontFamily: "'Plus Jakarta Sans', system-ui, -apple-system, sans-serif",
            fontSize: '14px',
            background: '#171a1f',
            primaryColor: '#132c24',
            primaryTextColor: '#eceef2',
            primaryBorderColor: '#34c796',
            secondaryColor: '#1e222a',
            secondaryTextColor: '#eceef2',
            secondaryBorderColor: '#38404d',
            tertiaryColor: '#111316',
            tertiaryTextColor: '#c3c8d2',
            tertiaryBorderColor: '#262b33',
            lineColor: '#8f97a6',
            textColor: '#eceef2',
            edgeLabelBackground: '#171a1f',
            clusterBkg: '#111316',
            clusterBorder: '#38404d',
            actorBkg: '#132c24',
            actorBorder: '#34c796',
            actorTextColor: '#eceef2',
            actorLineColor: '#38404d',
            signalColor: '#c3c8d2',
            signalTextColor: '#eceef2',
            noteBkgColor: '#1e222a',
            noteBorderColor: '#38404d',
            noteTextColor: '#eceef2',
          },
        }
      : {
          theme: 'base' as const,
          darkMode: false,
          themeVariables: {
            fontFamily: "'Plus Jakarta Sans', system-ui, -apple-system, sans-serif",
            fontSize: '14px',
            background: '#ffffff',
            primaryColor: '#e5f3ee',
            primaryTextColor: '#16181d',
            primaryBorderColor: '#0f6b50',
            secondaryColor: '#efece5',
            secondaryTextColor: '#16181d',
            secondaryBorderColor: '#cbc6ba',
            tertiaryColor: '#f7f6f2',
            tertiaryTextColor: '#3a3e48',
            tertiaryBorderColor: '#e4e1d9',
            lineColor: '#575c68',
            textColor: '#16181d',
            edgeLabelBackground: '#ffffff',
            clusterBkg: '#f7f6f2',
            clusterBorder: '#cbc6ba',
            actorBkg: '#e5f3ee',
            actorBorder: '#0f6b50',
            actorTextColor: '#16181d',
            actorLineColor: '#cbc6ba',
            signalColor: '#3a3e48',
            signalTextColor: '#16181d',
            noteBkgColor: '#efece5',
            noteBorderColor: '#cbc6ba',
            noteTextColor: '#16181d',
          },
        };

  let mermaidPromise: Promise<typeof import('mermaid').default> | null = null;
  const loadMermaid = () => (mermaidPromise ??= import('mermaid').then((m) => m.default));
  let initializedScheme: 'light' | 'dark' | null = null;
  let renderSeq = 0;
  let renderQueue = Promise.resolve();

  const renderBlocks = (targets: HTMLElement[]) => {
    renderQueue = renderQueue.then(async () => {
      if (targets.length === 0) return;
      const mermaid = await loadMermaid();
      const scheme = resolvedScheme();
      if (initializedScheme !== scheme) {
        mermaid.initialize({
          startOnLoad: false,
          securityLevel: 'strict',
          suppressErrorRendering: true,
          ...getMermaidThemeVars(scheme),
        });
        initializedScheme = scheme;
      }

      for (const block of targets) {
        const entry = entries.get(block);
        if (!entry) continue;
        const id = `mermaid-svg-${++renderSeq}`;
        try {
          const { svg, bindFunctions } = await mermaid.render(id, entry.source);
          let wrap = block.querySelector<HTMLElement>('.mermaid-svg');
          if (!wrap) {
            wrap = document.createElement('div');
            wrap.className = 'mermaid-svg';
            block.appendChild(wrap);
          }
          wrap.innerHTML = svg;
          bindFunctions?.(wrap);
          entry.sourceEl.hidden = true;
          entry.rendered = true;
          block.dataset.mermaidState = 'rendered';
        } catch {
          document.getElementById(`d${id}`)?.remove();
          block.querySelector('.mermaid-svg')?.remove();
          entry.sourceEl.hidden = false;
          block.dataset.mermaidState = 'error';
        }
      }
    }).catch(() => {});
  };

  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((obsEntries) => {
      const visible: HTMLElement[] = [];
      obsEntries.forEach((en) => {
        if (!en.isIntersecting) return;
        const block = en.target as HTMLElement;
        io.unobserve(block);
        visible.push(block);
      });
      if (visible.length > 0) renderBlocks(visible);
    }, { rootMargin: '250px 0px' });
    entries.forEach((_entry, block) => io.observe(block));
  } else {
    renderBlocks([...entries.keys()]);
  }

  schemeListeners.add(() => {
    if (!mermaidPromise || initializedScheme === resolvedScheme()) return;
    const toRerender = [...entries.entries()]
      .filter(([, entry]) => entry.rendered)
      .map(([block]) => block);
    if (toRerender.length > 0) renderBlocks(toRerender);
  });
}
