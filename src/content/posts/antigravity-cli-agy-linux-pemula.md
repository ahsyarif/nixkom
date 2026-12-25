---
title: "Panduan Praktis Antigravity CLI (agy) di Terminal Linux untuk Pemula"
date: 2026-12-25T23:30:00+07:00
categories:
  - AI Engineering
  - Linux
tags:
  - antigravity
  - cli
  - linux
  - ai-harness
  - pemula
description: "Panduan instalasi dan pemakaian Antigravity CLI (agy) di terminal Linux: login SSH --no-browser, mode plan & sandbox, slash command harian, dan mode headless."
---

Jika kamu terbiasa bekerja di terminal Linux—entah di laptop lokal, di dalam `tmux`, atau terhubung ke server lewat SSH—bolak-balik membuka aplikasi antarmuka grafis (*GUI*) hanya untuk bertanya ke asisten AI sering memutus fokus.

**Antigravity CLI (`agy`)** hadir khusus untuk alur kerja berbasis terminal (*terminal-first*). Kamu bisa menjalankan agen langsung di dalam folder proyekmu, meninjau *diff* kode tanpa meninggalkan shell, hingga memanggil agen secara otomatis di dalam skrip Bash memakai mode *headless* (tanpa antarmuka interaktif).

Setelah mengikuti panduan ini, kamu akan bisa memasang `agy` di Linux, login dengan aman (termasuk di server SSH tanpa browser), memilih mode eksekusi dan *sandbox* yang tepat, serta memakai perintah harian paling berguna di terminal.

---

## 1. Analogi Sederhana: `agy` CLI = Asisten Teknis via Walkie-Talkie di Ruang Mesin

Bayangkan kamu sedang memperbaiki mesin di ruang kerja yang serba cepat. Ada dua cara meminta bantuan asisten: kamu keluar ruangan ke kantor depan setiap kali mau bertanya (mirip pindah ke aplikasi web atau GUI), atau kamu memakai **walkie-talkie langsung di samping mesin**.

Supaya lebih mudah dipetakan ke Antigravity CLI di Linux:

- **Walkie-talkie di tanganmu** sama seperti **TUI (*Terminal User Interface*) `agy`** — kamu langsung bicara dengan agen di folder proyek yang sama tanpa berpindah jendela.
- **Tombol kunci pengaman pada alat mesin** sama seperti **mode eksekusi (`plan` / `default`) dan `--sandbox`** — memastikan asisten tidak asal memutar tuas atau mengubah file sebelum kamu mengizinkannya.
- **Perintah otomatis terjadwal** sama seperti **mode *headless* (`agy -p`)** — kamu mengirim satu tugas terukur lewat skrip, lalu menerima output teks atau JSON bersih untuk diproses alat Linux lain seperti `jq`.

> **Catatan penting (batas analogi):** Berbeda dengan percakapan walkie-talkie biasa yang langsung hilang begitu selesai, `agy` menyimpan riwayat percakapan secara lokal sehingga kamu selalu bisa melanjutkannya kapan saja dengan `agy -c` atau `/resume`, serta memutar balik perubahan lewat `/rewind`.

---

## 2. Alur Kerja Antigravity CLI: Interaktif, Sandbox, dan Headless

Diagram berikut menunjukkan tiga cara utama menjalankan `agy` dari terminal Linux dan di mana batas keamanannya berada.

```mermaid
flowchart LR
    SH["Terminal Linux / SSH / tmux"] -->|"agy"| TUI["Mode Interaktif (TUI + Slash Commands)"]
    SH -->|"agy -p"| HEAD["Mode Headless (Output Teks / JSON)"]
    TUI --> MODE["Mode Eksekusi (default, plan, accept-edits, auto)"]
    HEAD --> MODE
    MODE -->|"--sandbox"| SBX["Terminal Sandbox (Isolasi OS)"]
    SBX --> WS["Workspace Proyek & Git"]
```

Ada tiga hal utama yang perlu kamu tangkap dari alur di atas:

1. **Satu binary untuk dua gaya kerja:** Jalankan `agy` tanpa argumen untuk sesi interaktif (*TUI*), atau pakai `agy -p "..."` saat butuh output satu kali di dalam skrip shell.
2. **Mode eksekusi menentukan tingkat otonomi:** Kamu bisa mengganti mode kapan saja di dalam TUI dengan menekan `Shift+Tab` atau saat meluncurkan CLI lewat flag `--mode`.
3. **Isolasi tambahan lewat `--sandbox`:** Mengaktifkan *terminal sandbox* membatasi perintah shell agen di dalam lapisan isolasi sistem operasi agar kesalahan perintah tidak menyebar ke sistem utama.

---

## 3. Memahami Mode Eksekusi `agy`

Sebelum mulai menjalankan sesi pertama, kenali empat mode eksekusi agar kamu tahu seberapa jauh izin yang diberikan ke agen:

| Mode | Flag Startup | Perilaku Utama | Kapan Dipakai? |
| :--- | :--- | :--- | :--- |
| **Default** | *(bawaan)* | Meminta konfirmasi setiap kali agen akan mengedit file atau menjalankan perintah berisiko. | Pemakaian harian yang aman dan terkendali. |
| **Plan** | `--mode plan` | Agen hanya meneliti kode dan menyusun rencana (*Implementation Plan*) tanpa langsung mengubah file. | Refactor besar, arsitektur baru, atau saat pertama kali masuk ke repositori asing. |
| **Accept Edits** | `--mode accept-edits` | Otomatis menyetujui edit file di dalam workspace, tetapi tetap meminta izin untuk perintah shell tertentu. | Iterasi cepat saat kamu fokus mengedit kode dan tetap ingin mengawasi perintah terminal. |
| **Auto** | `--mode auto` | Menjalankan perintah di dalam *terminal sandbox* secara bawaan dan otomatis mengizinkan aksi aman yang bisa dibalik (*reversible*), sementara aksi berisiko tetap minta izin *(tersedia di akun personal, tidak aktif pada akun bisnis/enterprise)*. | Pengembangan lokal yang cepat dengan pengaman *sandbox* aktif. |

---

## 4. Praktik: Instalasi dan Pemakaian Harian `agy` di Linux

Mari pasang `agy` di mesin Linux-mu, atur konfigurasi keamanan awal, lalu coba alur kerja interaktif dan *headless*.

### Prasyarat

Sebelum mulai, pastikan kamu sudah menyiapkan:

- Sistem **Linux** (Ubuntu, Debian, Fedora, Arch, atau **WSL 2**) dengan `curl` dan `bash`.
- Koneksi internet dan akun Google (personal, Google Workspace yang diizinkan, atau *Gemini API key*).

### Langkah 1: Pasang Antigravity CLI

Jalankan skrip pemasang resmi berikut di terminal:

```bash
curl -fsSL https://antigravity.google/cli/install.sh | bash
```

- `-f`: gagal cepat jika server mengembalikan error HTTP.
- `-sS`: menyembunyikan bar progres agar rapi, tetapi tetap menampilkan pesan error jika gagal.
- `-L`: mengikuti pengalihan (*redirect*) URL secara otomatis.

Skrip ini memasang *binary* `agy` ke `~/.local/bin/agy`.

**Cara verifikasi:** periksa versi `agy` yang terpasang:

```bash
agy --version
```

Contoh output sukses:

```text
agy version 1.6.x
```

*(Jika muncul `command not found`, lihat bagian Troubleshooting di bawah untuk menambahkan `~/.local/bin` ke `PATH`.)*

### Langkah 2: Login (Lokal atau Lewat Server SSH Tanpa Browser)

Jika kamu memakai Linux desktop dengan browser, cukup jalankan:

```bash
agy login
```

Jika kamu terhubung ke VPS atau server Linux lewat **SSH tanpa browser lokal**, tambahkan flag `--no-browser`:

```bash
agy login --no-browser
```

- `--no-browser`: mencetak tautan login di terminal agar bisa kamu buka dari browser laptop, lalu kamu tempelkan kode otorisasi kembali ke terminal SSH.

**Cara verifikasi:** pastikan status login sudah aktif (mengembalikan exit code `0`):

```bash
agy login --status
```

Contoh output sukses:

```text
Authenticated as <email-kamu>
```

### Langkah 3: Atur Keamanan Awal di `settings.json`

Antigravity CLI menyimpan pengaturan di `~/.gemini/antigravity-cli/settings.json`. Kamu bisa mengaturnya lewat menu interaktif `/config` di dalam TUI, atau menulis konfigurasi aman langsung seperti berikut:

```bash
mkdir -p ~/.gemini/antigravity-cli
cat <<'EOF' > ~/.gemini/antigravity-cli/settings.json
{
  "$schema": "https://antigravity.google/schemas/v1/settings.json",
  "agentMode": "plan",
  "toolPermission": "proceed-in-sandbox",
  "enableTerminalSandbox": true,
  "colorScheme": "terminal",
  "notifications": true
}
EOF
```

- `$schema`: mengaktifkan *autocomplete* dan validasi otomatis jika file dibuka di VS Code atau editor modern.
- `enableTerminalSandbox: true`: mengaktifkan pembatasan *sandbox* OS untuk perintah shell yang dijalankan agen.
- `toolPermission: "proceed-in-sandbox"`: perintah aman yang berjalan di dalam *sandbox* bisa langsung jalan tanpa mengganggumu terus-menerus, sedangkan perintah di luar *sandbox* tetap meminta persetujuan.

> **Peringatan sebelum mencoba flag berbahaya:** `agy` memiliki flag `--dangerously-skip-permissions` yang otomatis menyetujui **semua** permintaan tool tanpa bertanya. **Jangan pernah** memakai flag ini di laptop utama atau server produksi — gunakan hanya di *container* atau VM sekali pakai yang benar-benar terisolasi.

### Langkah 4: Jalankan Sesi Harian di Folder Proyek

Masuk ke salah satu repositori Git milikmu lalu luncurkan `agy` dalam mode `plan` dengan *sandbox* aktif:

```bash
cd <folder-proyek-kamu>
agy --mode plan --sandbox
```

Di dalam TUI, cobalah perintah harian paling berguna berikut:

- Ketik `@` diikuti nama file untuk memasukkan file proyek sebagai konteks dengan *autocomplete*.
- Ketik `!git status -sb` (awalan tanda seru `!`) untuk menjalankan perintah shell langsung tanpa memakai giliran agen.
- Ketik `/plan` agar agen meriset kode dan menyusun rencana kerja sebelum mengedit apa pun.
- Ketik `/diff` untuk melihat perubahan kode secara layar penuh, lalu `/compact` jika percakapan mulai panjang agar konteks tetap segar.
- Ketik `/usage` untuk mengecek sisa kuota model, dan `/exit` (atau `Ctrl+D`) untuk keluar.

Jika kamu perlu memantau banyak sesi paralel atau lebih nyaman melihat tampilan web lokal, `agy` juga menyediakan dua perintah berguna:

```bash
agy agentview
agy --hub
```

- `agy agentview`: membuka *Agent View* untuk memantau dan menyetujui beberapa sesi paralel sekaligus.
- `agy --hub`: menjalankan antarmuka Web UI lokal pada port `4400` (`http://localhost:4400`).

### Langkah 5: Jalankan Satu Tugas Cepat dengan Mode Headless (`-p`)

Untuk otomasi di skrip shell atau pipeline CI, pakai flag `-p` (*print mode*) agar `agy` menyelesaikan satu permintaan lalu langsung keluar:

```bash
agy -p "Ringkas struktur direktori repositori ini dalam 3 poin singkat" --sandbox --output-format text
```

- `-p`: menjalankan satu *prompt* secara non-interaktif lalu mencetak jawabannya ke `stdout`.
- `--output-format text`: bisa diganti ke `json` atau `stream-json` jika output akan diolah lanjut dengan `jq`.

**Cara verifikasi:** `agy` mencetak ringkasan langsung di terminal lalu mengembalikan prompt shell milikmu tanpa masuk ke TUI.

---

## 5. Jebakan Umum & Troubleshooting di Linux

### 1. Error `agy: command not found` Setelah Instalasi
- **Gejala:** Skrip instalasi berhasil, tetapi terminal tetap tidak mengenali perintah `agy`.
- **Solusi:** Direktori `~/.local/bin` belum masuk ke variabel `PATH`. Tambahkan baris berikut ke `~/.bashrc` (atau `~/.zshrc`), lalu muat ulang shell:

```bash
echo 'export PATH="$HOME/.local/bin:$PATH"' >> ~/.bashrc
source ~/.bashrc
```

### 2. Gagal Login Saat Menjalankan `agy` Lewat SSH di VPS
- **Gejala:** `agy login` mencoba membuka browser lokal yang tidak tersedia di server *headless*.
- **Solusi:** Gunakan `agy login --no-browser`, buka URL yang muncul di browser laptopmu, lalu tempel kode otorisasi kembali ke sesi SSH.

### 3. Gambar Inline atau Warna Tidak Rapi di Dalam `tmux`
- **Gejala:** Saat menjalankan `agy` di dalam `tmux`, tampilan grafis *inline* atau *scrollback* terasa berantakan.
- **Solusi:** Untuk `tmux` 3.3+, aktifkan *passthrough* di `~/.tmux.conf` dengan `set -g allow-passthrough on`, lalu jalankan dengan `AGY_CLI_GRAPHICS=kitty agy`. Jika masih terganggu oleh *alternate screen*, ubah `"altScreenMode": "default"` di `~/.gemini/antigravity-cli/settings.json` atau lewat `/config`.

---

## 6. Ringkasan & Referensi

Checklist cepat untuk memastikan fondasi `agy` CLI-mu di Linux sudah beres:

- [ ] `agy` terpasang di `~/.local/bin/agy` dan lolos cek `agy --version`.
- [ ] Sudah login dengan `agy login` (atau `agy login --no-browser` untuk sesi SSH).
- [ ] Sudah menyiapkan `~/.gemini/antigravity-cli/settings.json` dengan `enableTerminalSandbox: true`.
- [ ] Mengenal perbedaan mode `default`, `plan`, `accept-edits`, `auto`, serta cara memakai `agy -p` untuk skrip *headless*.

**Bacaan terkait di nixkom.id:**
- Simpan halaman [Cheatsheet Antigravity CLI](/cheatsheet/antigravity/) sebagai referensi cepat perintah, flag, dan pintasan keyboard.
- Lanjutkan mengatur standar proyek di [Kustomisasi Antigravity: Beda Rules, Skills, Hooks, Plugins, dan MCP](/posts/kustomisasi-antigravity-rules-skills-hooks-mcp/) dan [Cara Membuat Agent Skill (`SKILL.md`)](/posts/cara-membuat-agent-skill-antigravity/).

**Referensi resmi:**
- [Google Antigravity Docs — Get Started (CLI)](https://antigravity.google/docs/getting-started)
- [Google Antigravity Docs — CLI Setup & Quick Tips](https://antigravity.google/docs/cli/using)
- [Google Antigravity Docs — CLI Commands Reference](https://antigravity.google/docs/cli/reference)
