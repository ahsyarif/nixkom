---
title: "Prompt Engineering untuk Pemula: Anatomi Prompt yang Jelas agar Jawaban AI Tidak Ngawur"
date: 2026-12-26T09:45:00+07:00
categories:
  - AI Engineering
tags:
  - prompt-engineering
  - llm
  - context-engineering
  - pemula
description: "Pelajari anatomi prompt yang jelas (Tujuan, Konteks, Batasan, Format) untuk pemula: contoh sebelum vs sesudah, tabel teknik, dan latihan verifikasi lokal."
---

Pernahkah kamu meminta AI membantu membuat skrip atau menjelaskan error, lalu jawabannya terlalu panjang, memakai versi library yang sudah usang, atau malah melenceng dari masalahmu? Sering kali penyebabnya bukan karena model AI-nya kurang pintar, melainkan instruksi yang kita kirim terlalu kabur.

Di dunia pengembangan perangkat lunak, **Prompt Engineering** bukan soal menghafal "mantra rahasia" agar AI menjadi jenius. Intinya jauh lebih sederhana: menyusun instruksi yang jelas, terstruktur, dan minim ambiguitas agar *Large Language Model* (LLM, model bahasa besar seperti Gemini atau Claude) menghasilkan jawaban yang konsisten dan bisa langsung dipakai.

Setelah membaca panduan ini, kamu akan memahami empat komponen inti sebuah *prompt* yang efektif, mengetahui kapan teknik *few-shot* lebih ampuh daripada aturan panjang, serta bisa mempraktikkan template *prompt* yang mudah diuji dan digunakan ulang.

---

## 1. Analogi Sederhana: Menulis Prompt = Membuat Tiket Tugas untuk Rekan Baru

Bayangkan seorang developer baru baru saja bergabung di timmu. Ia sangat mahir coding, tetapi belum tahu apa pun tentang proyekmu, aturan timmu, ataupun masalah yang sedang terjadi di server.

Jika kamu hanya mengirim pesan singkat *"Tolong perbaiki skrip backup"*, rekan barumu pasti menebak-nebak: skrip yang mana, server apa, bahasanya Bash atau Python, dan bolehkah ia menghapus file lama?

Supaya lebih mudah dipetakan ke dunia *prompt engineering*:

- **Judul tiket yang spesifik** sama seperti **Tujuan (*Goal*)** — menjelaskan hasil akhir apa yang benar-benar kamu inginkan.
- **Latar belakang sistem & cuplikan kode** sama seperti **Konteks (*Context*)** — memberi tahu OS, bahasa pemrograman, versi paket, dan kode yang sedang dikerjakan.
- **Aturan "jangan lakukan X"** sama seperti **Batasan (*Constraints*)** — mencegah AI mengganti library seenaknya, menulis kode tidak aman, atau mengarang jawaban saat data kurang.
- **Contoh bentuk laporan yang diminta** sama seperti **Format Output** — menentukan apakah hasilnya berupa tabel, langkah bernomor, *diff* kode, atau JSON.

> **Catatan penting (batas analogi):** Berbeda dengan rekan kerja manusia yang biasanya langsung bertanya balik jika tiketnya kurang jelas, *LLM* secara bawaan cenderung tetap menjawab dengan nada sangat percaya diri—bahkan sampai mengarang flag perintah atau fungsi yang tidak ada (*hallucination*)—jika konteksnya bolong.

---

## 2. Alur Anatomi Prompt dalam Satu Diagram

Diagram berikut merangkum bagaimana empat komponen utama *prompt* saling melengkapi sebelum diproses oleh model AI dan diperiksa hasilnya.

```mermaid
flowchart LR
    T["1. Tujuan Spesifik"] --> P["Prompt Terstruktur"]
    K["2. Konteks Relevan (OS, Versi, Kode)"] --> P
    B["3. Batasan & Larangan Jelas"] --> P
    F["4. Format Output & Contoh"] --> P
    P --> LLM["Model AI (LLM)"]
    LLM --> CEK["Verifikasi Hasil (Uji / Baca Ulang)"]
    CEK -->|"Belum sesuai"| P
    CEK -->|"Sesuai kebutuhan"| DONE["Siap Dipakai"]
```

Ada tiga hal penting dari alur di atas:

1. **Mulai dari empat blok, bukan paragraf acak:** Memisahkan tujuan, konteks, batasan, dan format memudahkan kamu melihat bagian mana yang kurang jika jawaban AI meleset.
2. **Satu contoh sering mengalahkan tiga paragraf aturan:** Menyertakan 1–2 contoh input-output (*few-shot prompting*) jauh lebih cepat dipahami model dibanding menjelaskan aturan gaya secara abstrak.
3. **Prompt adalah proses iterasi:** Jika hasil pertama kurang pas, perbaiki bagian konteks atau batasannya—jangan hanya menekan *regenerate* berkali-kali dengan prompt yang sama.

---

## 3. Sebelum vs Sesudah & Kapan Prompt Saja Tidak Cukup

Perhatikan bedanya hasil yang biasa muncul dari prompt kabur dibandingkan prompt yang mengikuti anatomi 4 komponen:

| Aspek | Prompt Kabur (Kurang Efektif) | Prompt Terstruktur (Efektif) |
| :--- | :--- | :--- |
| **Tujuan** | *"Bantu rapikan skrip Bash ini."* | *"Tinjau skrip Bash berikut khusus untuk mencegah kegagalan diam-diam dan kesalahan spasi pada nama file."* |
| **Konteks** | *(Tidak disebut sama sekali)* | *"Dijalankan di Debian 12 dengan Bash 5.2 sebagai cron job non-interaktif."* |
| **Batasan** | *(Bebas, AI bisa menulis ulang semuanya)* | *"Jangan menambah dependensi eksternal baru; pertahankan nama variabel utama; jika ada bagian yang tidak pasti, sebutkan asumsinya."* |
| **Format Output** | *(Teks panjang tak terstruktur)* | *"Sajikan maksimal 3 temuan dalam tabel (Baris, Masalah, Perbaikan), lalu tampilkan kode final yang sudah diperbaiki."* |

### Kapan Cukup Prompt, Kapan Butuh Lebih?

Penting untuk jujur soal batas *prompt engineering* agar kamu tidak terjebak menambal masalah sistem hanya dengan kalimat panjang:

| Masalah yang Dihadapi | Solusi yang Tepat |
| :--- | :--- |
| Jawaban terlalu umum, format berantakan, atau gaya bahasa tidak pas. | **Prompt Engineering** — rapikan tujuan, batasan, format, dan tambahkan contoh (*few-shot*). |
| AI tidak tahu isi repositori, dokumentasi internal, atau riwayat keputusan tim. | **Context Engineering** — lampirkan file relevan, pakai `AGENTS.md`, atau *Agent Skills* ([baca panduan Agent Skill](/posts/cara-membuat-agent-skill-antigravity/)). |
| AI sesekali tetap melanggar aturan meski sudah dilarang keras di prompt. | **Harness Engineering** — pasang verifikasi kode (*linter*, unit test, *hooks*) agar pemeriksaan bersifat pasti ([baca panduan AI Harness](/posts/apa-itu-ai-harness-pemula/)). |

---

## 4. Praktik: Merakit dan Menguji Template Prompt Reusable

Alih-alih menulis ulang prompt bagus dari nol setiap hari, kamu bisa menyimpannya sebagai template teks terstruktur di lokal, lalu memakainya baik lewat antarmuka chat AI maupun langsung dari terminal.

### Prasyarat

Sebelum mulai, pastikan kamu sudah menyiapkan:

- Terminal Linux, macOS, atau WSL (Windows Subsystem for Linux).
- Akses ke chat AI favoritmu (Gemini, Claude, ChatGPT) atau [Antigravity CLI (`agy`)](/posts/antigravity-cli-agy-linux-pemula/) jika ingin menguji langsung dari terminal.

### Langkah 1: Buat File Contoh Skrip yang Akan Ditinjau

Mari buat satu skrip Bash kecil yang sengaja memiliki dua celah klasik (tanpa `set -euo pipefail` dan variabel tanpa tanda kutip) di folder latihan:

```bash
mkdir -p ~/latihan-prompt
cat <<'EOF' > ~/latihan-prompt/arsip.sh
#!/usr/bin/env bash
TARGET_DIR=$1
cp -r $TARGET_DIR /tmp/backup-harian
echo "Selesai arsip $TARGET_DIR"
EOF
```

- `mkdir -p`: membuat folder latihan baru secara aman.
- `cat <<'EOF' > ...`: menyimpan isi skrip persis seperti yang ditulis tanpa menafsirkan variabel `$1` atau `$TARGET_DIR`.

**Cara verifikasi:** pastikan file sudah tersimpan dengan benar:

```bash
ls -lh ~/latihan-prompt/arsip.sh
```

Contoh output sukses:

```text
-rw-r--r-- 1 user user 113 Dec 26 09:45 /home/user/latihan-prompt/arsip.sh
```

### Langkah 2: Susun Template Prompt 4-Komponen

Simpan template prompt dengan pemisah (*delimiter*) tag XML sederhana seperti `<context>`, `<constraints>`, dan `<output_format>`. Pemisah eksplisit ini membantu model membedakan mana instruksi dan mana bahan kode yang harus dianalisis.

```bash
cat <<'EOF' > ~/latihan-prompt/prompt-review-bash.txt
<goal>
Tinjau skrip Bash pada blok <code_input> untuk menemukan risiko bug operasional (error handling, quoting variabel, dan validasi argumen).
</goal>

<context>
Skrip akan dijalankan di server Debian 12 dengan Bash 5.2 secara otomatis lewat cron.
</context>

<constraints>
- Jangan menambah paket atau alat eksternal di luar utilitas bawaan Linux.
- Jika ada informasi yang belum pasti, tulis di bagian "Asumsi" — jangan mengarang.
- Fokus maksimal pada 3 temuan paling penting agar mudah dibaca pemula.
</constraints>

<output_format>
1. Tabel ringkas berisi kolom: Masalah | Dampak | Perbaikan.
2. Versi skrip Bash final yang siap dijalankan.
3. Satu perintah untuk memverifikasi syntax skrip tersebut.
</output_format>
EOF
```

- Tag `<goal>`, `<context>`, `<constraints>`, `<output_format>`: bukan kode HTML yang dieksekusi, melainkan penanda struktur yang sangat mudah dikenali oleh hampir semua LLM modern.

### Langkah 3: Gabungkan Prompt dan Kode, Lalu Uji

Kamu bisa menggabungkan template prompt dengan isi `arsip.sh` ke satu teks siap salin (atau langsung kirim ke `agy -p` jika sudah memasang Antigravity CLI):

```bash
{
  cat ~/latihan-prompt/prompt-review-bash.txt
  printf '\n<code_input>\n'
  cat ~/latihan-prompt/arsip.sh
  printf '</code_input>\n'
} > ~/latihan-prompt/prompt-final.txt
cat ~/latihan-prompt/prompt-final.txt
```

- Blok `{ ... } > file`: menyatukan beberapa output teks menjadi satu file rapi siap tempel ke chat AI.

Jika kamu memakai Antigravity CLI (`agy`), kamu juga bisa langsung mengujinya dari terminal:

```bash
agy -p "$(cat ~/latihan-prompt/prompt-final.txt)" --output-format text
```

**Cara verifikasi:** periksa tiga hal pada jawaban AI yang keluar:
1. Apakah formatnya benar-benar mengikuti 3 bagian yang diminta (tabel maksimal 3 temuan, kode final, dan perintah cek syntax seperti `bash -n`)?
2. Apakah temuan utamanya menangkap kurangnya `set -euo pipefail`, kurangnya validasi `$1`, dan variabel `$TARGET_DIR` yang tidak diberi tanda kutip ganda?
3. Apakah kode finalnya bebas dependensi tambahan dan lolos cek `bash -n`?

Contoh potongan output yang ideal:

```text
| Masalah | Dampak | Perbaikan |
| --- | --- | --- |
| Tidak ada validasi argumen $1 | Skrip tetap jalan meski argumen kosong | Pakai ${1:?Masukkan direktori target} |
| Variabel $TARGET_DIR tanpa kutip | Gagal jika nama folder mengandung spasi | Bungkus menjadi "$TARGET_DIR" |
| Tanpa set -euo pipefail | Pesan "Selesai" tetap muncul meski cp gagal | Tambahkan set -euo pipefail di awal |
```

---

## 5. Jebakan Umum & Troubleshooting

### 1. Meminta Terlalu Banyak Hal Sekaligus dalam Satu Prompt
- **Gejala:** Kamu meminta AI sekaligus merancang arsitektur, menulis 6 file kode, membuat Dockerfile, dan menulis dokumentasi dalam satu giliran—hasilnya setengah matang dan banyak bagian terlewat.
- **Solusi:** Pecah menjadi 2–3 langkah berurutan (*prompt chaining*): minta rencana dan struktur dulu, koreksi bila perlu, baru minta implementasi per bagian kecil.

### 2. Aturan Saling Bertabrakan di Dalam Prompt
- **Gejala:** Di paragraf atas kamu menulis *"jelaskan selengkap mungkin dari nol"*, lalu di bawah menulis *"jawab singkat dalam 3 kalimat"*, sehingga hasil AI menjadi tidak konsisten.
- **Solusi:** Audit kembali bagian `<constraints>` dan pilih prioritas utama. Jika butuh ringkas sekaligus mendalam, pisahkan formatnya: misalnya *"mulai dengan ringkasan 3 poin, lalu jelaskan detail teknisnya"*.

### 3. Menganggap Prompt Bagus = Bebas Uji Coba
- **Gejala:** Kamu langsung menyalin perintah atau konfigurasi dari jawaban AI ke server tanpa memeriksanya karena penjelasannya terlihat sangat meyakinkan.
- **Solusi:** Selalu minta AI menyertakan langkah verifikasi (*dry-run*, `bash -n`, `nginx -t`, atau unit test), dan uji perintah di lingkungan lokal/staging terlebih dahulu.

---

## 6. Ringkasan & Referensi

Checklist singkat sebelum kamu mengirim prompt teknis berikutnya:

- [ ] Sudah menuliskan **Tujuan** yang spesifik (bukan sekadar "tolong perbaiki").
- [ ] Sudah menyertakan **Konteks** penting (OS, versi bahasa/tool, dan cuplikan kode relevan).
- [ ] Sudah memberi **Batasan** jelas termasuk izin bagi AI untuk mengakui ketidakpastian.
- [ ] Sudah menentukan **Format Output** (tabel, JSON, langkah bernomor, atau kode siap salin).
- [ ] Sudah tahu kapan cukup memperbaiki *prompt* dan kapan harus naik ke *context* atau *AI harness*.

**Bacaan terkait di nixkom.id:**
- [Prompting untuk Debugging Error, Log Server, dan Stack Trace](/posts/prompt-debugging-error-log-server-linux/)
- [Mengenal Prompt Injection dan Cara Melindungi Aplikasi AI](/posts/keamanan-prompt-injection-aplikasi-ai/)
- [Cheatsheet Prompt Engineering](/cheatsheet/prompt-engineering/)
- [Apa Itu AI Harness? Kenapa AI Agent yang Andal Bukan Cuma Soal Model](/posts/apa-itu-ai-harness-pemula/)

**Referensi resmi:**
- [Google Antigravity Docs — Prompting and Instructions](https://antigravity.google/docs/learn/prompting)
- [Anthropic Docs — Prompt Engineering Overview](https://docs.anthropic.com/en/docs/build-with-claude/prompt-engineering/overview)
- [OpenAI API Docs — Prompt Engineering Guide](https://developers.openai.com/api/docs/guides/prompt-engineering)
