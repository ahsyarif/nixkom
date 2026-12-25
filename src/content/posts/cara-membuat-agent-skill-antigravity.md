---
title: "Cara Membuat Agent Skill (SKILL.md) di Antigravity agar Agent Ikut Standar Tim"
date: 2026-12-25T23:25:00+07:00
categories:
  - AI Engineering
tags:
  - antigravity
  - ai-harness
  - skills
  - context-engineering
  - pemula
description: "Tutorial membuat Agent Skill (SKILL.md) di .agents/skills/ untuk Google Antigravity: progressive disclosure, folder references & scripts, plus cara verifikasi."
---

Bayangkan kamu punya prosedur kerja yang rutin diulang di proyekmu: misalnya cara memeriksa *Pull Request*, standar menulis dokumentasi, atau urutan aman saat menjalankan migrasi database. Jika kamu terus mengetik instruksi itu berulang-ulang di setiap percakapan, waktu habis dan hasilnya sering tidak konsisten.

Sebaliknya, jika semua prosedur panjang itu langsung kamu tempel ke `AGENTS.md`, jendela konteks (*context window*) agen cepat penuh oleh aturan yang tidak selalu dipakai. Di sinilah **Agent Skill** di Google Antigravity berperan.

Setelah mengikuti panduan ini, kamu akan memahami cara kerja *progressive disclosure* (pemuatan bertahap) pada *Agent Skill*, struktur folder standarnya di `.agents/skills/`, dan bisa langsung membangun satu *skill* siap pakai lengkap dengan skrip pembantu dan dokumen referensi.

---

## 1. Analogi Sederhana: Agent Skill = Lemari Arsip SOP Bertahap

Bayangkan kamu memimpin tim operasional yang menangani puluhan jenis pekerjaan, mulai dari audit keamanan server sampai rilis aplikasi. Kamu tidak menempelkan seluruh isi 50 buku SOP di meja setiap staf, karena meja akan penuh dan staf justru pusing mencari halaman yang benar.

Sebagai gantinya, kamu menaruh **satu lembar daftar isi tipis** di meja, lalu menyimpan buku SOP tebal beserta formulirnya di lemari arsip di belakang.

Supaya lebih mudah dipetakan ke Google Antigravity:

- **Daftar isi 1 lembar di meja** sama seperti **metadata `name` dan `description` di frontmatter `SKILL.md`** — hanya bagian pendek ini yang selalu dimasukkan ke konteks awal agen.
- **Buku SOP khusus di lemari** sama seperti **isi utama `SKILL.md`** — baru dibuka oleh agen ketika tugas pengguna cocok dengan `description`.
- **Lampiran tebal dan tabel aturan detail** sama seperti **folder `references/`** — dibaca agen hanya jika langkah di `SKILL.md` membutuhkannya.
- **Alat kerja siap pakai di dalam map** sama seperti **folder `scripts/`** — skrip Bash atau Python yang langsung dieksekusi agen agar tidak perlu mengarang perintah dari nol.

> **Catatan penting (batas analogi):** Berbeda dengan staf manusia yang bisa mencari dokumen dengan intuisi luas, *AI agent* sangat bergantung pada kejelasan kalimat di kolom `description` untuk memutuskan apakah sebuah *skill* perlu dibuka. Jika deskripsinya kabur, *skill* bagus pun tidak akan pernah terpanggil.

---

## 2. Alur Progressive Disclosure Saat Skill Dipakai

Diagram urutan berikut memperlihatkan bagaimana Antigravity menjaga konteks tetap hemat dengan memuat *skill* secara bertahap hanya saat dibutuhkan.

```mermaid
sequenceDiagram
    participant U as Pengguna
    participant A as Agen Antigravity
    participant IDX as Daftar Skill (name + description)
    participant S as SKILL.md
    participant R as references/ dan scripts/

    U->>A: "Tolong review perubahan sebelum bikin PR"
    A->>IDX: "Cek skill mana yang deskripsinya cocok"
    IDX-->>A: "Skill pr-review-id cocok untuk review PR"
    A->>S: "Baca instruksi lengkap SKILL.md"
    S-->>A: "Ikuti 3 langkah dan cek references/checklist-keamanan.md"
    A->>R: "Jalankan scripts/cek-diff.sh dan baca checklist"
    R-->>A: "Output diff dan kriteria audit"
    A-->>U: "Ringkasan temuan review sesuai standar tim"
```

Poin penting dari alur di atas:

1. **Hemat token di percakapan biasa:** Saat kamu hanya bertanya soal CSS atau memperbaiki typo kecil, isi `SKILL.md` untuk *review* PR tidak pernah membebani konteks agen.
2. **Modular dan mudah dirawat:** Mengubah standar tim cukup dilakukan di satu folder *skill* lalu di-commit ke Git, sehingga seluruh anggota tim langsung memakai prosedur terbaru.
3. **Bisa langsung mengeksekusi skrip:** Agen tidak hanya membaca teks, tetapi dapat menjalankan skrip verifikasi di `scripts/` untuk hasil yang konsisten.

---

## 3. Anatomi Folder Skill & Perbandingan Tiap Bagian

Di Antigravity, *skill* proyek diletakkan di dalam `.agents/skills/<nama-skill>/` (atau secara global di `~/.gemini/config/skills/<nama-skill>/`). Hanya `SKILL.md` yang wajib ada; subdirektori lain bersifat opsional sesuai kebutuhan.

```text
.agents/skills/<nama-skill>/
├── SKILL.md          # Wajib: frontmatter YAML (name, description) + instruksi utama
├── references/       # Opsional: panduan panjang, daftar aturan, contoh output
├── scripts/          # Opsional: skrip pembantu (Bash/Python/Node) siap jalankan
├── examples/         # Opsional: contoh implementasi referensi
└── resources/        # Opsional: template atau aset pendukung lain
```

Agar tidak bingung membagi isi antara aturan proyek dan bagian-bagian *skill*, gunakan panduan berikut:

| Komponen | Kapan Dibaca Agen? | Isi yang Ideal |
| :--- | :--- | :--- |
| **`AGENTS.md`** | Selalu aktif di awal sesi. | Aturan singkat yang berlaku untuk semua tugas di repositori. |
| **`SKILL.md`** | Hanya saat *skill* diaktifkan. | Alur langkah kerja ringkas, prasyarat, tautan ke `references/` & `scripts/`, serta cara verifikasi. |
| **`references/`** | Hanya saat dirujuk dari `SKILL.md`. | Daftar panjang, gaya penulisan detail, tabel error, atau panduan domain yang tebal. |
| **`scripts/`** | Saat dieksekusi oleh agen. | Urutan perintah rumit atau cek deterministik agar agen tidak salah mengetik flag. |

---

## 4. Praktik: Membuat Skill `pr-review-id` Langkah demi Langkah

Sekarang kita akan membuat satu *Agent Skill* nyata bernama `pr-review-id` di repositori Git lokal. *Skill* ini mengajari agen cara memeriksa perubahan kode sebelum kamu membuat *Pull Request*, lengkap dengan skrip pengecek diff dan *checklist* keamanan.

### Prasyarat

Sebelum mulai, pastikan kamu sudah menyiapkan:

- Terminal Linux, macOS, atau WSL dengan **Git** dan **Bash**.
- Satu repositori Git lokal (bisa memakai repositori proyekmu atau folder latihan baru). Di contoh ini kita gunakan `<repo-kamu>` (ganti dengan lokasi foldermu, misalnya `~/proyek-ku`).

### Langkah 1: Buat Struktur Folder Skill

Jalankan perintah berikut untuk membuat folder *skill* beserta subdirektori `references/` dan `scripts/`:

```bash
mkdir -p <repo-kamu>/.agents/skills/pr-review-id/references \
         <repo-kamu>/.agents/skills/pr-review-id/scripts
```

- `mkdir -p`: membuat seluruh tingkatan direktori dalam satu perintah.
- Nama folder `pr-review-id`: memakai huruf kecil dan tanda hubung agar seragam dengan kolom `name` di frontmatter.

**Cara verifikasi:** pastikan folder sudah terbentuk di dalam `.agents/skills/`:

```bash
ls -la <repo-kamu>/.agents/skills/pr-review-id
```

Contoh output sukses:

```text
total 16
drwxr-xr-x 4 user user 4096 Dec 25 23:25 .
drwxr-xr-x 3 user user 4096 Dec 25 23:25 ..
drwxr-xr-x 2 user user 4096 Dec 25 23:25 references
drwxr-xr-x 2 user user 4096 Dec 25 23:25 scripts
```

### Langkah 2: Buat Skrip Pembantu di `scripts/cek-diff.sh`

Skrip kecil ini mengumpulkan daftar file berubah dan memeriksa apakah ada file `.env` atau kata kunci kredensial yang ikut masuk ke *staging*.

```bash
cat <<'EOF' > <repo-kamu>/.agents/skills/pr-review-id/scripts/cek-diff.sh
#!/usr/bin/env bash
set -euo pipefail

echo "=== File Berubah (git status -sb) ==="
git status -sb

echo ""
echo "=== Statistik Perubahan (git diff --stat) ==="
git diff --stat

echo ""
echo "=== Cek Cepat Indikasi Rahasia di Perubahan ==="
if git diff | grep -iE '(API_KEY|SECRET_KEY|PRIVATE KEY|PASSWORD\s*=)' >/dev/null 2>&1; then
  echo "PERINGATAN: Ditemukan pola yang mirip kredensial di git diff!"
  exit 2
else
  echo "AMAN: Tidak ditemukan pola kredensial umum di diff saat ini."
fi
EOF
chmod +x <repo-kamu>/.agents/skills/pr-review-id/scripts/cek-diff.sh
```

- `git diff --stat`: menampilkan ringkasan file dan jumlah baris yang ditambah atau dihapus.
- `exit 2`: memberi sinyal tegas ke agen jika skrip menemukan indikasi kebocoran rahasia.

**Cara verifikasi:** jalankan skrip tersebut di dalam direktori repositori Git-mu:

```bash
cd <repo-kamu> && ./.agents/skills/pr-review-id/scripts/cek-diff.sh
```

Contoh output sukses:

```text
=== File Berubah (git status -sb) ===
## main

=== Statistik Perubahan (git diff --stat) ===

=== Cek Cepat Indikasi Rahasia di Perubahan ===
AMAN: Tidak ditemukan pola kredensial umum di diff saat ini.
```

### Langkah 3: Tulis Kriteria Detail di `references/checklist-keamanan.md`

Simpan kriteria panjang di folder `references/` agar `SKILL.md` tetap ringkas dan cepat dibaca.

```bash
cat <<'EOF' > <repo-kamu>/.agents/skills/pr-review-id/references/checklist-keamanan.md
# Checklist Review Kode & Keamanan

Periksa poin berikut pada setiap perubahan kode sebelum Pull Request:

1. **Kredensial & Konfigurasi:** Tidak ada token, password, file `.env`, atau private key yang ter-commit.
2. **Validasi Input:** Input dari pengguna, query parameter, dan payload API divalidasi sebelum dipakai.
3. **Penanganan Error:** Error tidak ditelan diam-diam dan tidak membocorkan stack trace sensitif ke pengguna akhir.
4. **Cakupan Perubahan:** Perubahan tetap fokus pada satu tujuan tanpa modifikasi file yang tidak relevan.
EOF
```

### Langkah 4: Tulis File Utama `SKILL.md`

Sekarang tulis `SKILL.md` dengan frontmatter YAML wajib (`name` dan `description`). Tulis `description` secara spesifik dalam sudut pandang orang ketiga, menjelaskan **apa** fungsinya dan **kapan** agen harus memakainya.

```bash
cat <<'EOF' > <repo-kamu>/.agents/skills/pr-review-id/SKILL.md
---
name: pr-review-id
description: >-
  Use this skill when the user asks to review code changes, audit git diff,
  or prepare a Pull Request checklist in Indonesian before committing or merging.
  Gunakan juga saat pengguna meminta review perubahan sebelum PR.
---

# Review Perubahan & Persiapan Pull Request

Ikuti langkah berikut secara berurutan setiap kali pengguna meminta review perubahan di repositori ini:

1. Jalankan skrip ringkasan diff terlebih dahulu:
   `./.agents/skills/pr-review-id/scripts/cek-diff.sh`
2. Baca kriteria audit lengkap di [references/checklist-keamanan.md](./references/checklist-keamanan.md).
3. Periksa isi perubahan dengan `git diff` dan kelompokkan temuan menjadi tiga bagian:
   - **Wajib Diperbaiki (Blocker):** bug, risiko keamanan, atau rahasia yang bocor.
   - **Saran Perbaikan:** keterbacaan kode, duplikasi, atau *edge case*.
   - **Ringkasan PR Siap Pakai:** 2–3 poin ringkas untuk deskripsi Pull Request.
4. Pastikan tidak ada temuan *Blocker* sebelum menyatakan perubahan siap di-commit atau dibuat PR.
EOF
```

- `name`: wajib huruf kecil dengan tanda hubung (`pr-review-id`).
- `description`: pemicu utama agar Antigravity mengenali kapan *skill* harus diaktifkan.
- Tautan relatif `[references/checklist-keamanan.md](./references/checklist-keamanan.md)`: memudahkan agen menemukan dokumen referensi terkait.

### Langkah 5: Muat Ulang dan Verifikasi di Antigravity

Jika kamu sedang membuka proyek di **Antigravity CLI (`agy`)**, muat ulang daftar *skill* dari disk lalu periksa apakah `pr-review-id` sudah terdaftar:

```text
/skills reload
/skills
```

**Cara verifikasi:** nama `pr-review-id` beserta deskripsinya harus muncul di daftar *Agent Skills* lokal. Setelah itu, coba ketik permintaan seperti *"Tolong review perubahan kodeku sebelum buat PR"* — agen akan otomatis mengaktifkan `pr-review-id` dan menjalankan skrip `cek-diff.sh`.

> **Tip bonus:** Jika di tengah sesi kamu baru saja mengoreksi cara kerja agen dan ingin menyimpan perbaikan itu sebagai *skill* baru secara otomatis, cukup ketik `/learn` di Antigravity agar agen menyusun draf *skill* yang bisa kamu tinjau dulu sebelum disimpan.

---

## 5. Jebakan Umum & Troubleshooting

### 1. Skill Sudah Dibuat Tetapi Tidak Pernah Dipakai Agen
- **Gejala:** `SKILL.md` muncul di `/skills`, tetapi agen tetap mengabaikannya saat kamu meminta tugas terkait.
- **Solusi:** Perbaiki kolom `description` di frontmatter YAML. Hindari deskripsi kabur seperti *"Skill untuk membantu developer"*. Tulis pemicu spesifik: *"Use this skill when the user asks to review git diff or prepare a Pull Request..."* dan sertakan kata kunci bahasa Indonesia maupun Inggris yang sering kamu pakai.

### 2. Isi `SKILL.md` Terlalu Panjang dan Mengulang Pengetahuan Umum
- **Gejala:** `SKILL.md` mencapai ratusan baris berisi penjelasan dasar Git atau teori pemrograman umum.
- **Solusi:** Fokus hanya pada prosedur unik milik timmu. Pindahkan tabel panjang, template, atau bank contoh ke folder `references/` agar agen hanya membukanya saat memang diperlukan.

### 3. Frontmatter YAML Tidak Valid atau Jalur Skrip Gagal Ditemukan
- **Gejala:** *Skill* tidak muncul sama sekali di `/skills`, atau agen gagal menemukan file di `scripts/`.
- **Solusi:** Pastikan blok frontmatter diapit tepat oleh tiga tanda hubung `---` di baris paling awal file, gunakan tanda kutip atau `>-` untuk teks multi-baris yang mengandung titik dua `:`, dan pastikan skrip di `scripts/` sudah diberi izin eksekusi (`chmod +x`).

---

## 6. Ringkasan & Referensi

Checklist singkat dari materi yang sudah kamu pelajari:

- [ ] Memahami cara kerja *progressive disclosure* sehingga *skill* tidak membebani jendela konteks saat tidak dipakai.
- [ ] Mengetahui peran masing-masing folder: `SKILL.md`, `references/`, dan `scripts/`.
- [ ] Sudah membangun dan memverifikasi *skill* `pr-review-id` di `.agents/skills/` lengkap dengan skrip pengecek diff.
- [ ] Mengetahui cara menyegarkan daftar *skill* dengan `/skills reload` dan cara menulis `description` yang tepat sasaran.

**Bacaan terkait di nixkom.id:**
- [Kustomisasi Antigravity: Beda Rules, Skills, Hooks, Plugins, dan MCP](/posts/kustomisasi-antigravity-rules-skills-hooks-mcp/)
- [Panduan Praktis Antigravity CLI (`agy`) di Terminal Linux](/posts/antigravity-cli-agy-linux-pemula/)
- [Cheatsheet Antigravity CLI](/cheatsheet/antigravity/)

**Referensi resmi:**
- [Google Antigravity Docs — Agent Skills](https://antigravity.google/docs/skills)
- [Google Antigravity Docs — Customization Discovery](https://antigravity.google/docs/customization-discovery)
- [Anthropic — *Equipping agents for the real world with Agent Skills*](https://www.anthropic.com/research/equipping-agents-for-the-real-world-with-agent-skills)
