# Reference Blueprint for Developing & Creating Content (`nixkom.id`)

This document captures the 6 benchmark websites selected as product, UX, and editorial references for growing **nixkom.id** — from a static Indonesian engineering blog into a structured, practical, beginner-to-admin learning platform for Linux, systems, networking, DevOps, security, and system design.

Every pattern below is adapted to `nixkom.id`'s core constraints:
- **Language & audience:** Bahasa Indonesia, ramah pemula namun tetap akurat secara teknis (follow [`.agents/skills/technical-writer-id/SKILL.md`](./.agents/skills/technical-writer-id/SKILL.md)).
- **Architecture:** Static-first Astro 7 (`src/content/`, `src/pages/`, `src/scripts/client.ts`, `public/style.css`), fast on mobile, zero login walls, client-side state via `localStorage`.
- **Design identity:** Clean, purposeful typography (`Plus Jakarta Sans` + `JetBrains Mono`), high-contrast light/dark mode, hand-crafted UI — avoid generic "AI-generated" card bloat or unnecessary gradients.

---

## 1. Benchmark Sites & What to Adopt

| Site | Core Focus | Key Strengths to Adopt | Guardrails / What to Avoid |
| --- | --- | --- | --- |
| [**MY TECH BLOG**](https://mytech-blog.com/) | Practical infrastructure, networking, server, cloud, security & AI blog (Japanese) | - **Domain-clustered homepage hubs** (Network, Server & Cloud, Security, AI) with sub-topics.<br>- **Problem/task-first grouping** (e.g., grouping guides by *"what you want to configure"* or *"what broke"*).<br>- **Built-in utility tools** (*Network Lab*: Subnet/CIDR, MTU/MSS, DNS lookup).<br>- **Practical security/CVE response format** (impact check → temporary mitigation → permanent fix). | Keep homepage scannable; avoid cluttered ad slots or overly long homepage lists. |
| [**how did i not know about this?**](https://how-did-i-not-know.vercel.app/) | Curated hidden-gem directory for CS students & developers | - **High-signal curated directory**: underrated debugging labs, systems explainers, open-source alternatives to paid apps, free student/dev resources, local AI tools.<br>- **Zero signup, zero ads, instant filter/search**.<br>- Opinionated 1–2 sentence *why this matters* blurb per resource. | Don't turn it into an uncurated link dump; every entry must explain *when* and *why* to use it. |
| [**Learn System Design (sysdojo)**](https://learnsystem.design/) | Hands-on interactive system design course | - **"Learn by running it" browser playgrounds** (load balancing queues, LRU cache eviction, consistent hashing ring) where tweaking parameters shows live behavior.<br>- **Browser-saved progress (`localStorage`)** without requiring an account.<br>- **Structured modules** with reading time, difficulty badges (*Pemula / Menengah / Lanjut*), glossary, and quick-check questions.<br>- **Filterable interview Q&A** by topic and seniority. | Keep interactive widgets lightweight vanilla TS/SVG/Canvas inside Astro islands/scripts rather than shipping heavy SPA frameworks. |
| [**Edufly**](https://edufly.dev/) | Free structured DevOps & Cloud engineer learning path | - **Guided Learning Paths / Roadmaps** chaining ordered tracks (Linux → Networking → Scripting → Git → Docker → Kubernetes → CI/CD → IaC → Cloud → Observability → DevSecOps → SRE).<br>- **Side-by-side "Tech Concepts Compared"** (`TCP vs UDP`, `Docker vs Kubernetes`, `Monolith vs Microservices`).<br>- **Hands-on mini projects** & **flip-card interview questions** with "mastered" toggle. | Skip login-gated leaderboards/certificates initially; focus on self-paced local progress first. |
| [**CloudCaptain**](https://cloudcaptain.io/) | Open-source Cloud, DevOps & AIOps curriculum | - **3-step practical loop ("Build It → Use It → Ship It")**: start from a real production problem, explain the underlying mechanism, then map every flag to the real tool.<br>- **Explore-by-Technology hubs** uniting guides, cheatsheets, labs, and Q&A per tool (Linux, Docker, Kubernetes, Terraform, CI/CD, Observability, Security, AI Infra).<br>- **Agent/AI-friendly structure**: clean docs and reusable skills/workflows. | Maintain a clear, non-gimmicky visual hierarchy; terminal motifs should enhance clarity, not hurt readability. |
| [**CS-Verse**](https://csverse.alttab.live/) | Free no-signup all-in-one CS & software engineering hub | - **Broad interconnected CS + systems map** (OS, Networking, Databases, System Design, Distributed Systems, Docker/K8s/Cloud, Security) with visualizers, code examples, structured paths, and checkpoints.<br>- **Zero-barrier access**: 100% free, no signup required. | Community feedback specifically warned against generic AI-slop aesthetics; preserve `nixkom.id`'s restrained editorial craft. |

---

## 2. Site Development Reference (Feature Blueprints)

All new features should fit naturally into `nixkom.id`'s static Astro architecture (`src/content.config.ts`, `src/pages/`, `src/components/`, `src/scripts/client.ts`, `public/style.css`).

### A. Jalur Belajar / Learning Paths (`/jalur-belajar/`)
*Inspired by: Edufly, CloudCaptain, Learn System Design, CS-Verse*
- **Goal:** Turn `nixkom.id`'s existing 80+ posts and cheatsheets into ordered, beginner-to-production curricula.
- **Implementation pattern:**
  - Add a `roadmaps` (or `paths`) content collection or structured data module (`src/data/roadmaps.ts`) referencing existing post slugs and cheatsheet slugs.
  - Display ordered tracks with estimated time, level badge (`Pemula`, `Menengah`, `Lanjut`), prerequisites, and next-lesson navigation at the bottom of posts belonging to a path.
  - Track completion per lesson in `localStorage` (`nixkom:progress:v1`) with a progress bar — no account needed.
- **Starter tracks using existing content:**
  1. **Dasar Linux & Administrasi Server Debian** (`linux-cli-*`, `debian-*`, `troubleshoot-*`, `cheatsheet/linux-shell`)
  2. **Jaringan & Protokol untuk Developer & Sysadmin** (`protokol-*`, `net-dev-*`, `tips-perintah-jaringan-linux`)
  3. **Git & Workflow Kolaborasi Modern** (`git-*`, `git-troubleshoot-*`, `cheatsheet/git`)
  4. **Docker, Container & CI/CD ke VPS** (`docker-*`, `cheatsheet/docker`)
  5. **Keamanan Server & Tailscale Zero-Trust** (`debian-server-keamanan-awal`, `debian-firewall-ufw`, `debian-fail2ban-ssh`, `tailscale-*`)

### B. Lab & Alat Interaktif Browser (`/lab/` atau `/tools/`)
*Inspired by: MY TECH BLOG (Network Lab) & Learn System Design (Playground)*
- **Goal:** Provide practical, zero-backend tools that engineers bookmark and revisit, plus visual simulators embedded in or linked from articles.
- **Category 1 — Practical Sysadmin & Network Utilities (100% client-side):**
  - **Kalkulator Subnet & CIDR** (IP, netmask, wildcard, network/broadcast, usable host range, binary view) — pairs directly with `net-dev-ip-cidr-subnetting`.
  - **Kalkulator MTU & MSS** (Ethernet, PPPoE, WireGuard/Tailscale, VXLAN overhead breakdown).
  - **Kalkulator Permission Linux (`chmod`)** (visual r/w/x checkboxes → octal `755`/`640` + symbolic + explanation of why to avoid `777`) — pairs with `debian-permission-tanpa-777`.
  - **Builder Ekspresi Cron & Systemd Timer** (interactive schedule builder with human-readable Indonesian preview & next 5 run times) — pairs with `linux-cli-otomatis-cron-systemd-timer`.
- **Category 2 — Interactive System & Network Simulators:**
  - **Simulator Load Balancing** (Round Robin vs Least Connections vs Weighted, live request queue visualization) — pairs with `net-dev-reverse-proxy-load-balancer`.
  - **Simulator Cache & Eviction (LRU / FIFO / TTL)** (send keys, watch hit/miss ratio and eviction).
  - **Visualisasi Consistent Hashing Ring** (add/remove nodes and watch which keys migrate).
  - **Visualisasi DNS & TTL / TCP 3-Way Handshake** (step-through packet flow).

### C. Perbandingan Konsep (`/perbandingan/`)
*Inspired by: Edufly (Compare)*
- **Goal:** Capture high-intent Indonesian search queries (`X vs Y`) with crisp, scannable side-by-side comparisons instead of burying them inside long articles.
- **Implementation pattern:**
  - New content collection `src/content/comparisons/*.md` (or structured frontmatter with `itemA`, `itemB`, `category`, `verdict`, `matrix`) rendered with a dedicated comparison table, "Kapan pakai A vs B" decision cards, and links to deeper posts.
- **Priority comparison topics:**
  - `TCP vs UDP` · `Docker vs Kubernetes` · `iptables vs nftables` · `Reverse Proxy vs Load Balancer`
  - `git fetch vs git pull` · `git merge vs git rebase` · `Cron vs Systemd Timer`
  - `SSH Tunnel vs Tailscale VPN` · `Monolith vs Microservices` · `SQL vs NoSQL` · `Container vs Virtual Machine`

### D. Katalog Resource Terkurasi (`/resource/`)
*Inspired by: how did i not know about this?*
- **Goal:** A curated, ad-free Indonesian directory of underrated developer, sysadmin, networking, and CS resources.
- **Implementation pattern:**
  - Data-driven page (`src/data/resources.ts` or collection) with instant client-side category tabs + keyword filter (reusing the UX pattern from `src/scripts/client.ts` cheatsheet filter).
  - Categories: *Interactive Labs & Simulators*, *Debugging & Networking Tools*, *Open-Source Self-Hosted Alternatives*, *Dokumentasi & Bacaan Sistem*, *Gratis untuk Mahasiswa/Developer*, *Local AI & Dev Tools*.
  - Each item includes: title, URL, tags (free / open-source / browser-based), and a concise Indonesian note explaining *kenapa wajib tahu*.

### E. Latihan Soal & Persiapan Interview (`/latihan/`)
*Inspired by: Learn System Design, Edufly, CS-Verse*
- **Goal:** Active recall for readers preparing for Sysadmin, DevOps, Backend, or Cloud interviews.
- **Implementation pattern:**
  - Curated Q&A cards grouped by topic (`Linux`, `Networking`, `Git`, `Docker`, `Kubernetes`, `System Design`, `Security`) and level (`Junior`, `Mid`, `Senior`).
  - Interactive reveal-answer toggle, filter by topic/level, "Sudah dikuasai" checkbox persisted in `localStorage`, and "Baca panduan lengkap" links back to `nixkom.id` articles.

### F. Homepage Hub & Mermaid Diagram Support
*Inspired by: MY TECH BLOG, CloudCaptain, and `technical-writer-id`*
- **Homepage evolution:** Keep the clean editorial masthead, and add scannable **Explore by Technology / Domain Hubs** (Linux & Server, Networking, Git, Docker & DevOps, Security & Tailscale, Cheatsheet & Lab) plus a **"Mulai dari mana?"** shortcut strip (Jalur Belajar, Cheatsheet, Lab Interaktif, Troubleshooting).
- **Mermaid rendering:** Enable automatic rendering for ```` ```mermaid ```` code blocks (supporting light/dark theme switching via `color-scheme`) so architecture, sequence, and troubleshooting flowcharts written with `technical-writer-id` render visually instead of as raw text.
- **Search index enrichment (`src/pages/index.json.ts`):** Index cheatsheets, comparisons, learning paths, and lab tools alongside posts so `Ctrl+K` / `/` acts as a unified site-wide command palette.

---

## 3. Content Strategy & Editorial Reference

### A. Content Formats
When creating new content for `nixkom.id`, choose the format that best matches reader intent:

1. **Panduan Konsep + Praktik (Deep-Dive Guide)** — Follows `technical-writer-id` 7-part blueprint (real problem → everyday analogy → Mermaid diagram → technical explanation → copy-paste steps with verification → pitfalls → summary).
2. **Troubleshooting Berbasis Gejala (Symptom-First Runbook)** — Inspired by *MY TECH BLOG* and existing `troubleshoot-*` / `git-troubleshoot-*` series: exact error message in title/intro → fast diagnosis checklist → root cause → temporary workaround vs permanent fix → prevention.
3. **Perbandingan Side-by-Side (`X vs Y`)** — Inspired by *Edufly*: 1-sentence TL;DR → comparison table → real-world decision rules → common misconceptions.
4. **Cheatsheet Cepat (`src/content/cheatsheets/`)** — Grouped `| Perintah | Kegunaan |` tables with copyable commands and topic-specific filter placeholder.
5. **Mini Lab / Proyek Praktik ("Build It → Use It → Ship It")** — Inspired by *CloudCaptain* & *Edufly*: concrete local/VPS scenario (e.g., spin up Nginx + app + Prometheus + Loki with Docker Compose, simulate failure, diagnose from logs/metrics).
6. **Quick Check / Soal Interview** — Concise question, key reasoning points, and realistic production trade-offs.

### B. Topic Expansion Backlog (Building on Current Coverage)
`nixkom.id` already has strong coverage in **Linux CLI, Debian Server, Troubleshooting, Git, Docker & CI/CD, Networking/Protocols, and Tailscale**. To match the breadth of our benchmark sites, prioritize filling these next pillars:

| Pillar | Inspiration | High-Value Indonesian Content Ideas |
| --- | --- | --- |
| **Kubernetes & Orchestration** | Edufly, CloudCaptain | Complete beginner series matching the existing `kubernetes.md` cheatsheet: Pod/Deployment/Service/Ingress, ConfigMap & Secret, Troubleshooting `CrashLoopBackOff` & `ImagePullBackOff`, k3s di VPS kecil. |
| **Observability & SRE** | Edufly, CloudCaptain, MY TECH BLOG | Monitoring server praktis (Prometheus + Grafana + Node Exporter), central logging dengan Loki + Docker Compose, membaca metrik CPU/Load/I/O, merancang alert yang tidak berisik, dasar SLO/SLI. |
| **System Design Praktis** | Learn System Design, CS-Verse | Load balancing & antrean, strategi caching (Cache-Aside, TTL, LRU, Stampede), rate limiting, message queue & async jobs, replikasi & indexing database, consistent hashing. |
| **Infrastructure as Code & Automasi** | Edufly, CloudCaptain | Dasar Ansible untuk otomasi konfigurasi VPS Debian, dasar Terraform/OpenTofu, GitOps ringan untuk homelab/tim kecil. |
| **Database Ops untuk Developer** | CS-Verse, MY TECH BLOG | Backup & restore PostgreSQL yang aman, connection pooling, membaca `EXPLAIN ANALYZE`, migrasi skema tanpa downtime. |
| **Keamanan & Respons Insiden** | MY TECH BLOG, CloudCaptain | Audit keamanan server berkala, memahami CVE & prioritas patching, hardening Nginx/Caddy, manajemen secret tanpa bocor ke Git, dasar DevSecOps di GitHub Actions. |
| **Cheatsheet Baru** | MY TECH BLOG, CloudCaptain | `systemd` & `journalctl`, `networking` (`ss`, `ip`, `dig`, `curl`, `tcpdump`), `nginx` / `caddy`, `postgresql` (`psql`), `tmux` & `vim`, `terraform` / `ansible`. |

### C. Quality Checklist for Every Feature & Piece of Content
Before shipping new features or articles:
- [ ] **Beginner-friendly Indonesian:** Uses `"kamu"`, explains jargon on first mention, includes concrete analogies and verifiable commands (per `technical-writer-id`).
- [ ] **Zero unnecessary friction:** Works without login, fast static HTML, keyboard accessible, responsive on mobile, respects light/dark mode and `prefers-reduced-motion`.
- [ ] **Connected knowledge graph:** New posts link to relevant cheatsheets, tools, comparisons, and related posts; frontmatter uses active categories (`Linux`, `Server`, `Networking`, `Security`, `DevOps`, `Git`, plus new ones only when intentional).
- [ ] **SEO & build hygiene:** Unique `title` and `description` (120–160 chars), valid ISO `+07:00` date, no numeric-only post slugs, and `npm run build` succeeds cleanly.

---

## 4. Recommended Implementation Phases

1. **Phase 1 — Foundation & Quick Wins (High Impact, Low Complexity)**
   - Add Mermaid diagram rendering with light/dark theme support.
   - Launch `/jalur-belajar/` organizing the existing 81 posts + 4 cheatsheets into 5 structured tracks with `localStorage` progress tracking.
   - Expand `src/pages/index.json.ts` so search covers cheatsheets and new sections.
   - Add 2–3 high-demand cheatsheets (`networking`, `systemd`, `postgresql`).

2. **Phase 2 — Interactive Tools & Side-by-Side Comparisons**
   - Launch `/lab/` starting with 3 practical client-side tools: Subnet/CIDR Calculator, Linux `chmod` Calculator, and Cron Schedule Builder.
   - Launch `/perbandingan/` with the first 6–8 core `X vs Y` comparisons (`TCP vs UDP`, `Docker vs Kubernetes`, `iptables vs nftables`, `Reverse Proxy vs Load Balancer`, `git fetch vs git pull`, `Cron vs Systemd Timer`).
   - Add domain hub cards & "Mulai dari mana?" section on the homepage.

3. **Phase 3 — Interactive Simulators, Curated Resources & Active Recall**
   - Add visual system-design playgrounds in `/lab/` (Load Balancing simulator, LRU Cache simulator, Consistent Hashing ring).
   - Launch `/resource/` curated Indonesian directory of hidden-gem dev/CS tools.
   - Launch `/latihan/` filterable interview Q&A & quick checks tied to existing tracks.
   - Roll out new content series (Kubernetes, Observability, System Design Praktis, Database Ops).
