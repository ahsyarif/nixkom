---
title: "Antigravity CLI"
date: 2026-12-25T23:35:00+07:00
tags: ["antigravity", "ai-engineering", "ai-harness", "cli", "cheatsheet"]
description: "Cheatsheet perintah Google Antigravity CLI (agy), slash commands, flag mode headless & sandbox, pintasan keyboard TUI, serta lokasi file kustomisasi."
placeholder: "Contoh: plan, compact, sandbox, mcp, skills, hooks, headless, diff..."
order: 5
---

Kumpulan perintah Google Antigravity CLI (`agy`), *slash commands* di dalam TUI, pintasan keyboard, dan lokasi file kustomisasi berikut siap kamu pakai sebagai referensi harian di terminal Linux maupun macOS. Ganti bagian di dalam tanda kurung sudut seperti `<prompt>`, `<model>`, atau `<nama>` dengan nilai yang kamu pakai.

## Instalasi, autentikasi, dan pembaruan

Pasang binary `agy` ke `~/.local/bin/agy`, cek versi, lalu login lewat browser lokal maupun sesi SSH jarak jauh.

| Perintah | Kegunaan |
| --- | --- |
| `curl -fsSL https://antigravity.google/cli/install.sh \| bash` | Memasang Antigravity CLI (`agy`) di Linux, macOS, atau ChromeOS |
| `agy --version` | Memeriksa versi `agy` yang terpasang |
| `agy login` | Login ke akun Google lewat browser lokal tanpa membuka TUI |
| `agy login --no-browser` | Login di server SSH/VPS dengan mencetak URL dan menempelkan kode otorisasi |
| `agy login --status` | Mengecek status autentikasi (exit code `0` jika sudah login) |
| `agy logout` | Keluar dari akun dan menghapus token dari *keyring* |
| `agy update` | Memperbarui `agy` ke rilis terbaru |

## Menjalankan sesi dan mode eksekusi

Atur mode kerja agen, model, tingkat *reasoning*, *terminal sandbox*, hingga melanjutkan sesi lama langsung saat meluncurkan CLI.

| Perintah | Kegunaan |
| --- | --- |
| `agy` | Membuka sesi interaktif TUI di direktori aktif |
| `agy --mode plan` | Memulai sesi dalam mode *plan* (riset & rencana dulu sebelum edit file) |
| `agy --mode accept-edits` | Otomatis menyetujui edit file di dalam workspace |
| `agy --mode auto` | Menjalankan mode *auto* di dalam *terminal sandbox* (akun personal) |
| `agy --sandbox` | Membatasi eksekusi perintah agen di dalam isolasi *OS sandbox* |
| `agy --model <model>` | Memilih model khusus untuk sesi ini (cek daftar dengan `agy models`) |
| `agy --effort <level>` | Mengatur tingkat *reasoning effort* (`low` hingga `max`, sesuai model) |
| `agy -c` | Melanjutkan percakapan terakhir di direktori aktif |
| `agy --conversation <id>` | Melanjutkan percakapan tertentu berdasarkan ID sesi |
| `agy -i "<prompt>"` | Menjalankan prompt awal secara interaktif lalu tetap bertahan di TUI |
| `agy --add-dir <path>` | Menambahkan direktori tambahan ke cakupan workspace (bisa diulang) |
| `agy --project <nama-atau-id>` | Membuka sesi di dalam proyek tertentu |
| `agy --hub` | Membuka Antigravity Web UI lokal di port `4400` (`--hub-port <port>`) |
| `agy agentview` | Membuka *Agent View* untuk memantau dan menyetujui beberapa sesi paralel |

## Mode headless dan otomasi skrip

Gunakan *print mode* (`-p`) untuk menjalankan satu tugas non-interaktif di skrip shell, *pipeline* CI, atau integrasi dengan `jq`.

> **Peringatan:** Hindari flag `--dangerously-skip-permissions` di laptop utama atau server produksi karena flag tersebut otomatis menyetujui semua pemanggilan tool tanpa konfirmasi. Gunakan hanya di *container* atau VM sekali pakai yang terisolasi.

| Perintah | Kegunaan |
| --- | --- |
| `agy -p "<prompt>"` | Menjalankan satu prompt secara *headless* dan mencetak hasil ke `stdout` |
| `agy -p "<prompt>" --sandbox` | Menjalankan mode *headless* dengan isolasi *terminal sandbox* aktif |
| `agy -p "<prompt>" --output-format json` | Mengeluarkan hasil terstruktur dalam format JSON (`text`, `json`, `stream-json`) |
| `agy -p "<prompt>" --json-schema <file.json>` | Memaksa output *headless* mengikuti skema JSON tertentu |
| `agy -p "<prompt>" --print-timeout 60s` | Memberi batas waktu maksimal eksekusi *headless* |
| `agy -p "<prompt>" --disable-slash-commands` | Memperlakukan prompt berawalan `/` sebagai teks biasa di mode *headless* |

## Subcommand shell (`agy <subcommand>`)

Kelola model, kuota, server MCP, plugin, dan riwayat percakapan langsung dari terminal tanpa masuk ke TUI.

| Perintah | Kegunaan |
| --- | --- |
| `agy models` | Menampilkan daftar model yang tersedia |
| `agy usage` | Mengecek sisa kuota model dari shell (tambah `--json` untuk skrip) |
| `agy agents` | Menampilkan daftar *custom agents* yang tersedia |
| `agy mcp list` | Melihat daftar server MCP yang terdaftar (`add`, `remove`, `enable`, `disable`) |
| `agy plugin list` | Melihat daftar plugin (`install`, `uninstall`, `enable`, `disable`) |
| `agy conversations list` | Melihat daftar percakapan tersimpan (`clean`, `compact`) |
| `agy server status` | Mengelola server CLI lokal bersama (`start`, `stop`, `restart`, `run`) |
| `agy remote-control status` | Mengelola daemon *Remote Control* (`start`, `stop`, `status`) |
| `agy acp` | Menjalankan server *Agent Client Protocol* (ACP) via stdio untuk editor eksternal |
| `agy changelog` | Menampilkan catatan rilis dan pembaruan terbaru |

## Slash commands harian di dalam TUI

Ketik `/` di kotak prompt TUI untuk membuka menu perintah, `@` untuk menyebut file proyek, atau `!` di awal baris untuk menjalankan perintah shell langsung.

| Perintah | Kegunaan |
| --- | --- |
| `/plan <tugas>` | Meriset kode dan menyusun *Implementation Plan* sebelum mengedit file |
| `/grill-me <tugas>` | Meminta agen mewawancarai kebutuhanmu satu per satu sebelum mulai bekerja |
| `/goal <tujuan>` | Menjalankan agen secara otonom sampai target terverifikasi selesai |
| `/diff` | Membuka penampil diff layar penuh untuk meninjau perubahan dan commit |
| `/compact [pesan]` | Meringkas riwayat percakapan agar ruang *context window* kembali lega |
| `/context` | Melihat visualisasi pemakaian *context window* saat ini |
| `/resume` | Memilih dan melanjutkan sesi percakapan sebelumnya |
| `/fork` | Mencabangkan percakapan aktif ke sesi paralel baru |
| `/rewind` | Memutar balik riwayat percakapan (dan perubahan) ke giliran sebelumnya |
| `/btw <pertanyaan>` | Menanyakan pertanyaan sampingan tanpa mengganggu alur kerja utama |
| `/clear` | Membersihkan layar dan memulai konteks percakapan baru |
| `/usage` | Menampilkan sisa kuota model aktif |
| `/model` | Mengganti model bawaan, atau `/model <model> <prompt>` untuk sekali jalan |
| `/effort <level>` | Mengubah tingkat *reasoning effort* pada sesi aktif |
| `/config` | Membuka panel pengaturan interaktif (`settings.json`) |
| `/permissions` | Mengatur aturan izin *allow*, *ask*, dan *deny* untuk setiap tool |
| `/copy` | Menyalin respons terakhir agen ke clipboard |
| `/exit` | Menutup sesi TUI dan kembali ke shell |

## Kustomisasi, MCP, plugin, dan otomasi di TUI

Kelola *AI harness* milikmu (*skills*, *hooks*, *MCP*, *plugins*, dan *subagents*) langsung dari dalam sesi aktif.

| Perintah | Kegunaan |
| --- | --- |
| `/skills` | Melihat daftar *Agent Skills* lokal dan global yang dimuat |
| `/skills reload` | Memuat ulang daftar *Agent Skills* dari disk tanpa restart sesi |
| `/learn [instruksi]` | Mengubah koreksi di sesi menjadi draf *Rule* atau *Skill* permanen |
| `/hooks` | Melihat daftar *lifecycle hooks* aktif (`PreToolUse`, `PostToolUse`, dll.) |
| `/mcp` | Membuka pengelola server MCP untuk cek status, restart, atau autentikasi |
| `/plugin` | Membuka pengelola plugin (`install`, `uninstall`, `enable`, `disable`, `list`) |
| `/agents` | Membuka *Agent Manager* untuk berpindah agen dan memantau *subagents* |
| `/tasks` | Membuka *Task Manager* untuk memantau log proses shell di latar belakang |
| `/schedule <waktu> <tugas>` | Menjadwalkan tugas satu kali atau berulang (cron) di sesi agen |
| `/browser <tugas>` | Mendelegasikan inspeksi atau uji UI web ke *browser subagent* |
| `/swarm <tugas>` | Menjalankan beberapa pekerja paralel dan verifikator di papan bersama |
| `/migrate-agent-settings` | Mengimpor MCP, *skills*, dan aturan dari Claude Code, Codex, Cursor, atau Gemini CLI |

## Lokasi file konfigurasi dan kustomisasi

Antigravity menelusuri kustomisasi secara hierarkis dari direktori kerja naik hingga akar repositori Git (`.git`), lalu menggabungkannya dengan konfigurasi global (prioritas: *Workspace* > *Global* > *Built-in*).

| Lokasi | Kegunaan |
| --- | --- |
| `AGENTS.md` atau `GEMINI.md` | Aturan proyek (*Rules*) yang selalu aktif untuk direktori tersebut dan subfoldernya (maks. 24 KB/file) |
| `.agents/skills/<nama>/SKILL.md` | *Agent Skill* proyek dengan *progressive disclosure* (opsional: `references/`, `scripts/`, `examples/`) |
| `.agents/hooks.json` | *Lifecycle hooks* proyek (`SessionStart`, `PreToolUse`, `PostToolUse`, `PreInvocation`, `PostInvocation`, `Stop`) |
| `.agents/plugins/<nama>/plugin.json` | Bundel plugin proyek berisi `rules/`, `skills/`, `hooks.json`, dan `mcp_config.json` |
| `~/.gemini/config/mcp_config.json` | Konfigurasi global server MCP (*Stdio* lokal atau *Streamable HTTP*) |
| `~/.gemini/config/` | Direktori kustomisasi global (*rules*, *skills*, *plugins*) yang berlaku lintas proyek |
| `~/.gemini/antigravity-cli/settings.json` | Pengaturan utama Antigravity CLI (`agentMode`, `toolPermission`, `enableTerminalSandbox`, `colorScheme`) |
| `~/.gemini/antigravity-cli/keybindings.json` | Penyesuaian pintasan keyboard TUI kustom |

## Pintasan keyboard TUI

Pintasan bawaan di dalam Antigravity CLI (pada macOS, `Alt` otomatis dipetakan ke tombol `Option`).

| Pintasan | Kegunaan |
| --- | --- |
| `Shift+Tab` | Berpindah mode eksekusi (`default` → `accept-edits` → `auto` → `plan`) |
| `Esc` | Menghentikan giliran aktif atau menutup panel yang sedang terbuka |
| `Esc` (2x) | Membuka mode transkrip atau pemilih *rewind* saat kotak prompt kosong |
| `Ctrl+C` | Menginterupsi proses agen (tekan dua kali saat idle untuk keluar CLI) |
| `Ctrl+D` | Keluar dari sesi CLI saat kotak prompt kosong |
| `Ctrl+G` | Membuka kotak prompt di editor eksternal (`$EDITOR`), atau mengedit perintah shell sebelum menyetujui |
| `Ctrl+O` | Membuka atau menutup detail langkah dan penalaran tool |
| `Ctrl+R` | Membuka panel *Artifact Review* |
| `Ctrl+K` | Menyetujui cepat aksi *subagent* yang sedang menunggu |
| `Alt+J` | Melompat langsung ke *subagent* yang menunggu konfirmasi |
| `Alt+S` | Membuka papan *Swarm* secara layar penuh |
| `y` / `n` | Menyetujui atau menolak konfirmasi tool, perintah shell, atau artefak |
| `Shift+Enter` / `Ctrl+J` | Membuat baris baru di dalam kotak prompt tanpa mengirim pesan |
| `F5` / `F6` | Memulai dikte suara (`F5`) atau panggilan suara langsung (`F6`) |
