---
title: "Prompt Engineering"
date: 2026-12-26T10:00:00+07:00
tags: ["prompt-engineering", "ai-engineering", "llm", "agents", "cheatsheet"]
description: "Cheatsheet pola dan template prompt engineering siap pakai: anatomi prompt, few-shot, JSON schema, debugging log Linux, review kode, hingga keamanan."
placeholder: "Contoh: debug, log, json, few-shot, system, review, refactor, injection..."
order: 6
---

Kumpulan pola, template *prompt* siap salin, perintah terminal pendamping, dan *checklist* keamanan berikut dirancang untuk tugas rekayasa harian: *coding*, *review*, *debugging* server Linux, ekstraksi JSON, hingga pertahanan *prompt injection*. Ganti bagian di dalam tanda kurung sudut seperti `<bahasa>`, `<versi>`, atau `<error>` dengan konteks proyekmu.

## Anatomi prompt 4-komponen

Gunakan kerangka empat blok ini setiap kali jawaban AI terasa terlalu umum atau sering melenceng dari kebutuhanmu.

| Komponen | Peran & Contoh Singkat |
| --- | --- |
| **Tujuan (`<goal>`)** | Hasil spesifik yang diinginkan — misal *"Cari akar penyebab error 502 dan beri 2 perintah cek read-only"* |
| **Konteks (`<context>`)** | Lingkungan teknis nyata — misal *"Debian 12, Nginx 1.22, Node.js 22, baru saja mengubah unit systemd"* |
| **Batasan (`<constraints>`)** | Larangan & batas keamanan — misal *"Tanpa dependensi baru, jangan sarankan `chmod 777`, sebutkan asumsi jika kurang data"* |
| **Format (`<output_format>`)** | Bentuk jawaban yang diinginkan — misal *"Tabel 3 kolom (Masalah, Dampak, Perbaikan) diikuti kode final"* |

## Teknik inti prompting

Pilih teknik paling sederhana yang sudah cukup menyelesaikan masalah sebelum menambah kompleksitas.

| Teknik | Kapan Dipakai & Catatan |
| --- | --- |
| **Zero-Shot** | Tugas sudah jelas tanpa contoh; cocok untuk ringkasan, terjemahan, atau perbaikan syntax sederhana |
| **Few-Shot (1–3 contoh)** | Output harus mengikuti pola, gaya, atau klasifikasi ketat; 2 contoh nyata sering lebih efektif daripada 3 paragraf aturan |
| **XML / Heading Delimiters** | Memisahkan instruksi dan data mentah (`<context>`, `<constraints>`, `<code_input>`, `<untrusted_document>`) |
| **Prompt Chaining** | Memecah tugas besar menjadi langkah berurutan (rencana → review → implementasi per modul → tes) |
| **Role & Audience Framing** | Mengatur kedalaman penjelasan (misal *"jelaskan untuk pemula Linux dengan satu analogi sehari-hari"*) |
| **Anti-Hallucination Clause** | Tambahkan *"Jika informasi tidak ada di konteks, jawab tidak tahu dan sebutkan data yang dibutuhkan"* |
| **Prompt Caching Order** | Taruh bagian statis (*system prompt*, dokumentasi, contoh *few-shot*) di awal, dan input dinamis di paling akhir |

## Template prompt coding, review, dan refactor

Klik tombol salin di samping template lalu ganti bagian `<...>` sesuai kode yang sedang kamu kerjakan.

| Perintah | Kegunaan |
| --- | --- |
| `Tinjau kode <bahasa> berikut khusus untuk bug logic, edge case, dan celah keamanan. Sajikan maksimal 5 temuan dalam tabel (Baris, Masalah, Perbaikan) tanpa menulis ulang bagian yang sudah benar.` | Meminta *code review* fokus dan terstruktur tanpa mengubah kode yang tidak perlu |
| `Refactor fungsi berikut agar lebih mudah dibaca tanpa mengubah perilaku publik (input/output). Jelaskan perubahan utamanya dalam 3 poin singkat dan berikan unit test verifikasi.` | Merapikan kode secara aman sambil menjaga kompatibilitas |
| `Buat rencana implementasi bertahap untuk fitur <fitur> di proyek <stack>. Jangan tulis kode dulu; daftar file yang akan diubah, risiko utama, dan cara mengujinya.` | Memaksa tahap perencanaan (*plan-first*) sebelum eksekusi perubahan besar |
| `Jelaskan cara kerja potongan kode <bahasa> ini langkah demi langkah untuk pemula, mulai dari input, proses utama, hingga potensi kegagalan yang perlu diwaspadai.` | Memahami kode warisan (*legacy code*) atau repositori baru dengan cepat |
| `Ubah pesan error atau spesifikasi berikut menjadi 5 kasus unit test (termasuk 2 edge case dan 1 input tidak valid) memakai <framework-test>.` | Menyusun *test cases* yang mencakup kasus normal dan kasus gagal |

## Template prompt debugging Linux, log, dan server

Selalu sertakan versi OS, perubahan terakhir, dan potongan 30–50 baris log yang sudah disensor rahasianya.

| Perintah | Kegunaan |
| --- | --- |
| `Lingkungan: <OS/versi>. Gejala: <error>. Perubahan terakhir: <perubahan>. Berdasarkan log berikut, urutkan 3 hipotesis akar masalah dan berikan 1 perintah diagnosa READ-ONLY per hipotesis sebelum langkah perbaikan.` | Diagnosa error server/aplikasi secara aman dengan perintah *read-only* lebih dulu |
| `Analisis 40 baris log systemd/Nginx berikut. Identifikasi baris error pertama yang menjadi pemicu (root cause), abaikan error turunan, dan jelaskan maknanya dengan bahasa sederhana.` | Memisahkan akar error asli dari rentetan error turunan di log |
| `Jelaskan fungsi setiap flag pada perintah Linux berikut dan sebutkan risiko jika dijalankan di server produksi: <perintah>` | Memeriksa keamanan perintah shell sebelum dijalankan dengan `sudo` |
| `Bandingkan konfigurasi lama dan baru berikut. Temukan perbedaan yang berpotensi memutus layanan atau membuka port yang tidak semestinya.` | Audit cepat perubahan konfigurasi Nginx, SSH, firewall, atau Docker Compose |

## Template structured output dan ekstraksi JSON

Gunakan pola berikut saat output AI akan dibaca otomatis oleh skrip, *backend*, atau `jq`.

| Perintah | Kegunaan |
| --- | --- |
| `Ekstrak data dari blok <input> dan kembalikan HANYA JSON valid tanpa markdown fence. Skema wajib: {"severity":"low|medium|high","summary":"string","action":"string"}. Jika field tidak ditemukan, isi null.` | Memaksa output JSON mentah dengan skema dan nilai *fallback* `null` yang jelas |
| `Klasifikasikan tiap baris log berikut ke kategori [auth, network, disk, app, unknown]. Contoh: "Failed password" -> auth; "No space left" -> disk. Kembalikan sebagai array JSON.` | Menggabungkan *few-shot* dan *structured output* untuk klasifikasi otomatis |
| `Konversi tabel Markdown berikut menjadi JSON array dengan key snake_case dan pastikan tipe angka tidak dibungkus tanda kutip.` | Mengubah data semi-terstruktur menjadi JSON bertipe bersih |

## Perintah terminal pendamping (redaksi log & uji headless)

Gunakan perintah Linux ini untuk membersihkan rahasia dari log sebelum ditempel ke AI, serta menguji prompt terstruktur langsung dari shell.

> **Peringatan:** Selalu baca cepat hasil redaksi sebelum mengirim log ke layanan AI eksternal dan hapus file sementara di `/tmp/` setelah selesai.

| Perintah | Kegunaan |
| --- | --- |
| `journalctl -u <service> -n 40 --no-pager` | Mengambil 40 baris log terakhir dari layanan `systemd` sebagai konteks debugging |
| `sed -E -e 's/(Bearer[[:space:]]+)[A-Za-z0-9._-]+/\1[REDACTED]/g' -e 's/([A-Za-z0-9_]*(PASSWORD|SECRET|TOKEN|API_KEY)[A-Za-z0-9_]*=)[^[:space:]"'\'']+/\1[REDACTED]/Ig' <file-log>` | Menyensor token Bearer, password, dan API key di log sebelum ditempel ke AI |
| `agy -p "$(cat <prompt.txt>)" --sandbox --output-format text` | Menguji file template prompt secara non-interaktif lewat Antigravity CLI dengan *sandbox* |
| `agy -p "<prompt>" --output-format json --json-schema <schema.json> \| jq .` | Menjalankan prompt dengan *JSON Schema* ketat lalu memvalidasi hasilnya dengan `jq` |

## Checklist keamanan & anti-prompt-injection

Terapkan prinsip pertahanan berlapis saat menghubungkan LLM ke data eksternal atau *tool* sistem.

| Lapisan | Praktik Wajib |
| --- | --- |
| **Pemisahan Data** | Bungkus input pengguna atau dokumen luar dengan tag khusus (`<untrusted_document>`) dan sterilkan tag penutup palsu |
| **Larangan Rahasia** | Jangan pernah menaruh *API key*, password, atau rahasia internal di dalam *system prompt* atau log mentah |
| **Least Privilege** | Berikan hanya *tool* yang benar-benar dibutuhkan tugas; alur peringkasan teks tidak perlu akses tulis atau shell |
| **Validasi Deterministik** | Tegakkan izin *tool* (*allowlist*), skema JSON, dan *linter* di lapisan kode/*harness*, bukan sekadar larangan teks di prompt |
| **Human-in-the-Loop** | Wajibkan persetujuan manusia sebelum agen menjalankan aksi berisiko tinggi (hapus data, ubah firewall, *push* ke produksi) |
| **Evaluasi Terukur** | Simpan 10–20 contoh kasus gagal nyata sebagai *test set* untuk menguji ulang setiap perubahan prompt (*prompt evals*) |
