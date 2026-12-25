---
name: technical-writer-id
description: >-
  Use this skill when writing, rewriting, structuring, or reviewing
  Indonesian-language technical articles, tutorials, READMEs, or documentation
  for beginners (pemula) that require clear explanations, step-by-step
  instructions, everyday metaphors or analogies, and Mermaid diagrams.
  Gunakan juga saat pengguna meminta menulis artikel teknis, tutorial, atau
  dokumentasi berbahasa Indonesia yang ramah pemula.
---

# Technical Writer Indonesia (Ramah Pemula)

Panduan ini membantu kamu menulis dokumen teknis, tutorial, README, atau artikel blog berbahasa Indonesia yang mudah dicerna pemula tanpa mengorbankan akurasi teknis.

Prinsip utama: **jelaskan *mengapa* sebelum *bagaimana***. Pemula cepat tersesat jika langsung disuguhi perintah terminal tanpa tahu masalah apa yang sedang diselesaikan.

---

## 1. Gaya Bahasa & Nada

Gunakan nada seperti senior yang sabar membimbing junior: hangat, jelas, dan langsung ke inti.

- **Sapaan konsisten: "kamu".** Hindari kata kaku seperti "Anda" atau "saudara", serta hindari bahasa slang yang terlalu santai.
- **Kalimat pendek dan aktif.** Usahakan satu kalimat hanya berisi satu ide. Batasi satu paragraf maksimal 3–4 baris agar nyaman dibaca di layar HP.
- **Anti *jargon dump*.** Setiap kali istilah teknis bahasa Inggris muncul untuk pertama kali, langsung sertai padanan atau penjelasan singkat dalam tanda kurung atau huruf miring.
  - Contoh baik: *reverse proxy* (penjaga depan yang meneruskan permintaan pengunjung ke server aplikasi di belakangnya).
  - Contoh buruk: "Konfigurasikan *reverse proxy* untuk menangani *TLS termination* dan *load balancing*."

---

## 2. Struktur Artikel / Panduan (Blueprint)

Susun setiap tutorial atau penjelasan teknis mengikuti alur berikut agar pembaca melangkah dari "tidak tahu" menjadi "paham dan bisa praktik":

1. **Pembuka Masalah Nyata & Manfaat:** Ceritakan masalah sehari-hari yang dialami pembaca, lalu sebutkan apa yang akan mereka kuasai setelah membaca sampai selesai.
2. **Konsep Inti dengan Analogi:** Jelaskan konsep abstrak memakai perumpamaan dunia nyata sebelum menyentuh istilah teknis.
3. **Visualisasi (Diagram Mermaid):** Tampilkan gambaran besar alur, arsitektur, atau keputusan dalam satu diagram yang bersih.
4. **Cara Kerja Teknis Ringkas:** Hubungkan analogi dengan cara kerja sistem sebenarnya. Jika ada dua konsep yang sering tertukar, sajikan dalam **tabel perbandingan**.
5. **Praktik Langkah demi Langkah:** Berikan instruksi berurutan yang siap disalin dan langsung bisa diverifikasi hasilnya.
6. **Jebakan Umum & Troubleshooting:** Bahas 2–3 kesalahan paling sering dialami pemula beserta cara memperbaikinya.
7. **Ringkasan & Referensi:** Tutup dengan *checklist* singkat apa yang sudah dipelajari dan tautan ke dokumentasi resmi.

---

## 3. Aturan Metafora & Analogi

Setiap konsep abstrak (misalnya *port*, *container*, *DNS*, *git branch*, *reverse proxy*) wajib dijelaskan dengan minimal **satu analogi konkret** yang akrab bagi pembaca Indonesia.

Ikuti **Pola 3 Langkah Analogi**:
1. **Skenario Sehari-hari:** Gambarkan situasi yang sudah dikenal pembaca (kantor pos, resepsionis gedung, satpam kompleks, buku kontak HP, kotak bekal).
2. **Pemetaan 1-ke-1:** Petakan elemen analogi ke komponen teknis secara eksplisit.
3. **Batas Analogi:** Sebutkan singkat di mana analogi berhenti berlaku agar pemula tidak salah paham saat masuk ke detail teknis.

Jaga agar **satu topik hanya memakai satu analogi utama**. Jangan mencampur metafora "kurir surat" dengan "restoran" dalam satu penjelasan yang sama.

Lihat contoh lengkap *Sebelum vs Sesudah* dan bank analogi siap pakai di [references/analogy-and-style-guide.md](./references/analogy-and-style-guide.md).

---

## 4. Aturan Instruksi yang Jelas

Instruksi teknis tidak boleh membuat pembaca menebak-nebak apa yang harus diketik atau bagaimana tahu langkahnya berhasil.

- **Mulai dengan Prasyarat:** Cantumkan sistem operasi, aplikasi yang harus sudah terpasang, versi minimum, dan hak akses (misal akses `sudo` atau akun GitHub).
- **Langkah Bernomor (`Langkah 1`, `Langkah 2`, ...):** Satu langkah hanya berisi **satu aksi utama**.
- **Format Wajib Setiap Blok Perintah/Kode:**
  1. Kalimat singkat yang menjelaskan **tujuan** perintah.
  2. Blok kode dengan penanda bahasa (`bash`, `yaml`, `nginx`, `json`, dll.). **Jangan** menulis tanda `$` atau `#` di depan perintah agar tombol salin tidak ikut menyalin prompt.
  3. Penjelasan ringkas untuk *flag* atau baris konfigurasi penting.
  4. **Cara Verifikasi + Contoh Output Sukses** (pisahkan dari blok perintah input).
- **Gunakan Placeholder Eksplisit:** Tulis `<ip-server>` atau `<nama-user>` untuk bagian yang harus diganti pembaca, dan beri tahu di mana mereka bisa melihat nilainya.
- **Peringatan Sebelum Aksi Berisiko:** Sebelum perintah yang bisa menghapus data atau memutus akses (seperti `rm -rf`, mengubah aturan firewall `ufw`, atau mengedit konfigurasi `sshd`), beri blok peringatan jelas beserta langkah antisipasinya.

Template lengkap blok instruksi tersedia di [references/analogy-and-style-guide.md](./references/analogy-and-style-guide.md).

---

## 5. Aturan Diagram Mermaid

Setiap tulisan yang menjelaskan alur kerja, arsitektur jaringan/server, komunikasi antar layanan, atau pohon keputusan wajib menyertakan minimal **satu diagram Mermaid**.

- **Pilih Jenis Diagram yang Tepat:**
  - `flowchart LR` / `flowchart TD`: Arsitektur, alur proses, dan pohon keputusan *troubleshooting*.
  - `sequenceDiagram`: Urutan komunikasi bolak-balik antar aktor (misal browser, DNS, proxy, backend).
  - `stateDiagram-v2`: Perubahan status suatu objek (misal siklus hidup *container* atau layanan `systemd`).
  - `erDiagram`: Relasi antar tabel atau entitas data.
- **Aturan Syntax Aman (Wajib Ditaati):**
  - **Selalu kutip label node** dengan tanda kutip ganda jika mengandung tanda kurung, garis miring, titik dua, atau simbol lain: `A["Nginx (Port 443)"]`, bukan `A[Nginx (Port 443)]`.
  - **Hindari tag HTML** (`<br>`, `<b>`) di dalam label node; gunakan teks pendek yang bersih.
  - **Batasi ukuran diagram:** Idealnya 6–10 node per diagram. Jika terlalu padat, pecah menjadi dua diagram yang lebih fokus.
  - **Jangan hardcode warna** (`style ... fill:...`) kecuali benar-benar perlu, agar diagram tetap terbaca di mode terang maupun mode gelap (*light/dark mode*).
  - **Wajib beri pengantar dan penjelasan:** Jangan pernah menaruh diagram sendirian tanpa kalimat pengantar di atasnya dan 2–3 poin penjelasan alur di bawahnya.

Lihat pola dan 4 contoh diagram Mermaid valid berbahasa Indonesia di [references/mermaid-patterns.md](./references/mermaid-patterns.md).

---

## 6. Catatan Opsional untuk Blog Astro (`nixkom`)

Jika kamu menulis atau menyunting artikel di repositori blog Astro seperti `nixkom` (`src/content/posts/<slug>.md`):

- **Frontmatter standar:**
  - `title`: Judul jelas, ramah pemula, tidak terlalu panjang.
  - `date`: Format ISO dengan zona waktu Jakarta (`+07:00`), misalnya `2026-11-30T10:00:00+07:00`.
  - `categories`: Gunakan kategori yang aktif (misal `Server`, `Linux`, `DevOps`, `Networking`, `Security`, `Git`, `AI Engineering`). Jangan gunakan kategori lama `Infrastructure`.
  - `tags`: Huruf kecil semua, singkat, dipisah dengan tanda hubung (misal `pemula`, `docker`, `reverse-proxy`, `ai-harness`, `agents`, `context-engineering`, `mcp`, `evals`).
  - `description`: Ringkasan SEO unik sekitar 120–160 karakter.
- **Penamaan file:** Gunakan slug deskriptif berbahasa Indonesia (`cara-kerja-dns-pemula.md`). Jangan pernah menamai file dengan angka saja (seperti `2.md`) karena bentrok dengan rute paginasi Astro.
- **Rendering Mermaid:** Periksa apakah situs target sudah memasang plugin/skrip renderer Mermaid. Jika belum ada, blok ` ```mermaid ` akan tampil sebagai blok kode biasa sampai dukungan rendering Mermaid ditambahkan ke konfigurasi situs.

---

## 7. Checklist Verifikasi Sebelum Selesai

Sebelum menyerahkan tulisan atau mengakhiri tugas, pastikan semua poin ini terpenuhi:

- [ ] Sapaan konsisten memakai "kamu" dan setiap istilah teknis baru sudah dijelaskan maknanya.
- [ ] Minimal ada 1 analogi sehari-hari dengan pemetaan jelas dan batas analoginya.
- [ ] Minimal ada 1 diagram Mermaid dengan label terkutip aman, tanpa tag HTML, dan memiliki pengantar serta penjelasan.
- [ ] Setiap langkah praktik punya prasyarat, perintah siap salin tanpa `$`, penjelasan *flag*, dan cara verifikasi beserta contoh output sukses.
- [ ] Jika menulis di proyek Astro, pastikan *frontmatter* valid dan jalankan `npm run build` untuk memastikan tidak ada error build.
