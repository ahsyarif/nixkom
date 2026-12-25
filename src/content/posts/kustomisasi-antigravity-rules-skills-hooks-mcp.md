---
title: "Kustomisasi Antigravity: Beda Rules, Skills, Hooks, Plugins, dan MCP"
date: 2026-12-25T23:20:00+07:00
categories:
  - AI Engineering
tags:
  - antigravity
  - ai-harness
  - agents
  - context-engineering
  - mcp
  - pemula
description: "Pahami 5 lapis kustomisasi Google Antigravity (Rules, Skills, Hooks, Plugins, MCP): analogi, prioritas loading, dan praktik setup awal di repositori."
---

Jika kamu baru mulai memakai Google Antigravity sebagai asisten *coding* harian, biasanya muncul masalah klasik setelah beberapa hari: agen tidak tahu gaya kode timmu, lupa menjalankan tes sebelum commit, atau tidak bisa membaca database lokal proyekmu.

Banyak pengguna akhirnya menumpuk semua instruksi ke satu file panjang—atau mengulang-ulang kalimat yang sama di setiap *chat*. Padahal di [panduan dasar AI Harness](/posts/apa-itu-ai-harness-pemula/), kita sudah belajar bahwa keandalan agen datang dari sistem kerja di sekeliling model, bukan sekadar *prompt* yang makin panjang.

Google Antigravity menyediakan **5 mekanisme kustomisasi** yang masing-masing punya peran berbeda: **Rules**, **Skills**, **Hooks**, **Plugins**, dan **MCP Servers**. Setelah membaca artikel ini, kamu akan tahu kapan memakai masing-masing fitur tersebut, memahami urutan prioritas pemuatannya, dan bisa langsung menyiapkan struktur `.agents/` pertama di repositorimu.

---

## 1. Analogi Sederhana: 5 Lapis Kustomisasi = Sistem Kerja Bengkel Modern

Bayangkan kamu mengelola sebuah bengkel mobil modern, lalu merekrut seorang mekanik baru yang sangat cerdas (model AI). Supaya ia bekerja rapi sesuai standar bengkelmu tanpa kamu awasi setiap detik, kamu menyiapkan lima hal berbeda di bengkel itu:

- **Rules (`AGENTS.md` / `GEMINI.md`)** sama seperti **papan aturan wajib di dinding bengkel** — selalu terlihat begitu mekanik masuk ruangan (misalnya: "selalu pakai sarung tangan", "jangan ganti oli tanpa cek kebocoran").
- **Skills (`.agents/skills/<nama>/SKILL.md`)** sama seperti **rak buku manual servis khusus** — tidak semuanya dibuka sekaligus di meja; mekanik hanya melihat daftar judulnya, lalu mengambil buku manual *transmisi* hanya ketika ada mobil bermasalah di transmisi.
- **Hooks (`.agents/hooks.json`)** sama seperti **sensor pengaman otomatis pada alat bengkel** — berjalan pasti setiap kali alat dipakai (misalnya mesin otomatis mati jika tutup pengaman belum terkunci), tidak bergantung pada ingatan mekanik.
- **MCP Servers (`mcp_config.json`)** sama seperti **colokan diagnostik OBD-II** — sambungan standar yang menghubungkan mekanik dengan mesin eksternal (database, API internal, atau *issue tracker*).
- **Plugins (`.agents/plugins/<nama>/plugin.json`)** sama seperti **kotak paket perkakas siap pakai** — menggabungkan papan aturan, buku manual, sensor pengaman, dan kabel diagnostik menjadi satu bundel agar mudah dibagikan ke seluruh cabang bengkel.

> **Catatan penting (batas analogi):** Di bengkel nyata, papan aturan bisa sebesar tembok tanpa menghambat pikiran mekanik. Pada *AI agent*, teks yang selalu dimuat di awal memakai jatah *context window* (jendela konteks). Karena itu, Antigravity memberi batas ukuran pada *Rules* dan memakai *progressive disclosure* (pemuatan bertahap) untuk *Skills*.

---

## 2. Alur Discovery dan Prioritas Pemuatan di Antigravity

Antigravity tidak memaksa kamu mendaftarkan setiap file secara manual. Saat sesi dimulai, agen otomatis menelusuri folder dari direktori kerjamu naik sampai ke akar repositori Git (folder yang berisi `.git`), lalu menggabungkannya dengan konfigurasi global di mesinmu.

Diagram berikut menunjukkan urutan prioritas dari yang paling tinggi (menang jika ada nama yang sama) hingga bawaan aplikasi:

```mermaid
flowchart TD
    P1["1. Workspace Project (.agents/ dan AGENTS.md dari CWD ke root repo)"] --> P2["2. Declared Workspace Configs (skills.json / plugins.json)"]
    P2 --> P3["3. Global Discovery (~/.gemini/config/)"]
    P3 --> P4["4. Built-in Customizations (Bawaan Antigravity)"]
    P4 --> P5["5. Global Declared Configs"]
    P5 --> MERGE["Deduplikasi Otomatis dan Progressive Disclosure"]
```

Ada tiga hal penting yang bisa kamu baca dari alur di atas:

1. **Konfigurasi proyek selalu menang atas konfigurasi global:** Jika mesinmu punya *skill* global di `~/.gemini/config/`, tetapi repositori proyek punya *skill* bernama sama di `.agents/skills/`, versi repositori yang dipakai.
2. **Bebas duplikasi (*deduplication*):** Jika sebuah file aturan ditemukan lewat lebih dari satu jalur, Antigravity hanya menyuntikkannya satu kali per percakapan.
3. **Hemat token lewat *progressive disclosure*:** Untuk *Skills*, Antigravity hanya memasukkan `name` dan `description` ke konteks awal. Isi lengkap `SKILL.md` baru dibaca saat tugasmu memang cocok dengan deskripsinya.

---

## 3. Tabel Perbandingan: Pilih Mekanisme yang Tepat

Gunakan tabel ringkas ini saat bingung menentukan apakah suatu kebutuhan sebaiknya dijadikan *Rule*, *Skill*, *Hook*, *Plugin*, atau *MCP Server*.

| Mekanisme | Lokasi File Utama | Kapan Aktif? | Cocok Untuk |
| :--- | :--- | :--- | :--- |
| **Rules** | `AGENTS.md` atau `GEMINI.md` | Selalu aktif sesuai cakupan direktori (maks. 24 KB per file, budget total 20.000 token). | Gaya kode, konvensi proyek, larangan API tertentu, peta singkat struktur repositori. |
| **Skills** | `.agents/skills/<nama>/SKILL.md` | *On-demand* (*progressive disclosure*) saat topik atau prosedur cocok. | *Runbook* multi-langkah, panduan rilis, template artikel, prosedur migrasi atau debugging khusus. |
| **Hooks** | `.agents/hooks.json` | Otomatis di titik siklus hidup agen (`SessionStart`, `PreToolUse`, `PostToolUse`, `PreInvocation`, `PostInvocation`, `Stop`). | *Guardrail* deterministik: jalankan *linter* otomatis, blokir perintah berbahaya, atau cek format sebelum agen berhenti. |
| **MCP Servers** | `~/.gemini/config/mcp_config.json` atau di dalam plugin | Saat server MCP aktif (transport *Stdio* lokal atau *Streamable HTTP* jarak jauh). | Memberi agen akses langsung ke database, API perusahaan, Figma, GitHub, atau alat internal. |
| **Plugins** | `.agents/plugins/<nama>/plugin.json` | Saat plugin diaktifkan (otomatis memuat bundel *rules*, *skills*, *hooks*, dan *MCP*). | Membagikan satu paket standar kerja lengkap ke seluruh tim lintas repositori. |

> **Aturan praktis:** Jika sesuatu harus **selalu diingat**, taruh di `AGENTS.md`. Jika berupa **prosedur panjang yang hanya dipakai sesekali**, buat *Skill*. Jika berupa **aturan yang haram dilanggar dan bisa dicek kode**, pasang *Hook*.

---

## 4. Praktik: Menyiapkan Fondasi `.agents/` di Repositori Proyek

Mari siapkan struktur kustomisasi dasar di sebuah repositori Git lokal: satu file `AGENTS.md` untuk aturan global proyek dan satu *lifecycle hook* (`PreToolUse`) sederhana yang menolak perintah `rm -rf /` sebelum sempat dijalankan.

### Prasyarat

Sebelum mulai, pastikan kamu sudah menyiapkan:

- Terminal Linux, macOS, atau WSL dengan **Git** dan **Python 3** (untuk memproses payload JSON *hook* dengan aman).
- Folder proyek Git lokal (di contoh ini kita buat folder latihan baru `~/demo-agy-custom`).

### Langkah 1: Buat Struktur Direktori `.agents/`

Jalankan perintah berikut untuk menyiapkan repositori latihan dan folder kustomisasi standar Antigravity:

```bash
mkdir -p ~/demo-agy-custom/.agents/scripts ~/demo-agy-custom/.agents/skills
git -C ~/demo-agy-custom init
```

- `.agents/`: folder standar yang otomatis ditemukan oleh Antigravity dan aman disimpan di Git agar ikut dipakai seluruh tim.
- `.agents/scripts/`: folder tempat menaruh skrip eksekusi *hook*.

**Cara verifikasi:** pastikan struktur folder sudah terbuat dengan benar:

```bash
ls -la ~/demo-agy-custom/.agents
```

Contoh output sukses:

```text
total 16
drwxr-xr-x 4 user user 4096 Dec 25 23:20 .
drwxr-xr-x 4 user user 4096 Dec 25 23:20 ..
drwxr-xr-x 2 user user 4096 Dec 25 23:20 scripts
drwxr-xr-x 2 user user 4096 Dec 25 23:20 skills
```

### Langkah 2: Buat Rule Ringkas di `AGENTS.md`

Taruh panduan proyek paling esensial di akar repositori agar otomatis dimuat untuk semua subdirektori di dalamnya:

```bash
cat <<'EOF' > ~/demo-agy-custom/AGENTS.md
# Aturan Proyek

- Gunakan bahasa Indonesia yang jelas untuk pesan error yang tampil ke pengguna.
- Jangan menaruh API key atau token di dalam file kode.
- Jalankan unit test sebelum menyatakan perubahan selesai.
EOF
```

- `AGENTS.md`: dibaca secara hierarkis oleh Antigravity dari direktori kerja hingga akar repositori.

**Cara verifikasi:** pastikan ukuran file jauh di bawah batas 24 KB:

```bash
wc -c ~/demo-agy-custom/AGENTS.md
```

Contoh output sukses:

```text
195 /home/user/demo-agy-custom/AGENTS.md
```

### Langkah 3: Pasang Guardrail Deterministik lewat `.agents/hooks.json`

Di Antigravity, *hook* menerima data JSON melalui `stdin` dan mengembalikan keputusan JSON melalui `stdout` memakai penamaan *camelCase*. Untuk memblokir perintah pada `PreToolUse`, skrip **harus keluar dengan kode `0`** dan mencetak `{"decision": "deny", "reason": "..."}`.

Buat skrip pemeriksa di `.agents/scripts/block-destructive.py`:

```bash
cat <<'EOF' > ~/demo-agy-custom/.agents/scripts/block-destructive.py
#!/usr/bin/env python3
import json
import sys

payload = json.load(sys.stdin)
cmd = payload.get("toolCall", {}).get("args", {}).get("CommandLine", "")

if "rm -rf /" in cmd:
    print(json.dumps({
        "decision": "deny",
        "reason": "Perintah penghapusan root (rm -rf /) diblokir oleh kebijakan workspace."
    }))
else:
    print(json.dumps({"decision": "allow"}))
EOF
chmod +x ~/demo-agy-custom/.agents/scripts/block-destructive.py
```

Lalu daftarkan skrip tersebut di `.agents/hooks.json` agar berjalan otomatis setiap kali agen memanggil alat `run_command`:

```bash
cat <<'EOF' > ~/demo-agy-custom/.agents/hooks.json
{
  "safety-gate": {
    "PreToolUse": [
      {
        "matcher": "run_command",
        "hooks": [
          {
            "type": "command",
            "command": "./scripts/block-destructive.py",
            "timeout": 10
          }
        ]
      }
    ]
  }
}
EOF
```

- `"matcher": "run_command"`: memastikan *hook* hanya dipanggil saat agen hendak menjalankan perintah terminal.
- `"command": "./scripts/block-destructive.py"`: direktori kerja *hook* otomatis berada di folder tempat `hooks.json` berada (`.agents/`), jadi jalur relatifnya langsung mengarah ke `./scripts/...`.
- `"timeout": 10`: batas waktu eksekusi 10 detik agar *hook* tidak membuat agen macet.

> **Peringatan sebelum menguji hook:** Saat kamu menguji skrip *hook* secara manual dengan data simulasi, jangan pernah menjalankan teks perintah berbahayanya di shell — cukup kirim sebagai string JSON ke `stdin` skrip Python.

### Langkah 4: Verifikasi Skrip Hook Secara Lokal

Uji skrip *hook* dengan mengirim contoh payload JSON persis seperti kontrak `PreToolUse` Antigravity:

```bash
printf '%s\n' '{"toolCall":{"name":"run_command","args":{"CommandLine":"rm -rf /tmp/test && rm -rf /"}}}' \
  | ~/demo-agy-custom/.agents/scripts/block-destructive.py
```

**Cara verifikasi:** output wajib berupa JSON valid dengan `"decision": "deny"` dan exit code `0`. Contoh output sukses:

```text
{"decision": "deny", "reason": "Perintah penghapusan root (rm -rf /) diblokir oleh kebijakan workspace."}
```

Jika kamu membuka proyek tersebut lewat Antigravity CLI (`agy`), kamu juga bisa mengecek apakah *hook* terbaca dengan mengetik perintah `/hooks`.

---

## 5. Jebakan Umum & Troubleshooting

### 1. Menumpuk Semua Prosedur Panjang di `AGENTS.md`
- **Gejala:** File `AGENTS.md` membengkak melampaui 24 KB sehingga terpotong otomatis, atau respons agen melambat karena jatah konteks penuh aturan yang sedang tidak relevan.
- **Solusi:** Simpan hanya aturan inti yang selalu berlaku di `AGENTS.md`. Pindahkan panduan spesifik (misalnya cara rilis, cara menulis artikel, atau prosedur migrasi database) ke [Agent Skill (`SKILL.md`)](/posts/cara-membuat-agent-skill-antigravity/).

### 2. Hook Keluar dengan `exit 1` dan Ternyata Perintah Tetap Lolos
- **Gejala:** Kamu membuat *hook* Bash yang menjalankan `exit 1` saat mendeteksi error, tetapi agen tetap mengeksekusi perintah yang seharusnya diblokir.
- **Solusi:** Secara bawaan, *hook* milik pengguna atau workspace bersifat *fail open* saat proses error atau mengeluarkan JSON tidak valid agar *hook* rusak tidak melumpuhkan pekerjaanmu. Untuk memblokir `PreToolUse`, selalu keluar dengan `exit 0` dan cetak JSON `{"decision": "deny", "reason": "..."}` ke `stdout`.

### 3. Server MCP Remote Gagal Terhubung karena Endpoint `/sse` Lama
- **Gejala:** Kamu memasukkan URL server MCP lama berakhiran `/sse` di `mcp_config.json`, lalu koneksi ditolak.
- **Solusi:** Antigravity mendukung transport **Stdio** (proses lokal) dan **Streamable HTTP** (biasanya endpoint `/mcp`), bukan transport HTTP+SSE lawas. Arahkan `url` ke endpoint Streamable HTTP, atau gunakan jembatan *stdio* seperti `mcp-remote` jika server tersebut hanya mendukung SSE lama.

---

## 6. Ringkasan & Referensi

Pastikan kamu sudah menguasai poin-poin inti berikut sebelum melanjut ke kustomisasi tingkat lanjut:

- [ ] Bisa membedakan peran **Rules**, **Skills**, **Hooks**, **Plugins**, dan **MCP Servers**.
- [ ] Memahami urutan prioritas loading Antigravity (*Workspace* mengalahkan *Global* dan *Built-in*).
- [ ] Mengetahui mengapa *Skills* hemat konteks lewat *progressive disclosure*, sedangkan *Rules* punya batas 24 KB per file.
- [ ] Sudah mempraktikkan pembuatan `AGENTS.md` dan `PreToolUse` *hook* deterministik di `.agents/hooks.json`.

**Langkah selanjutnya:**
- Pelajari cara membangun *Skill* modular langkah demi langkah di [Cara Membuat Agent Skill (`SKILL.md`) di Antigravity](/posts/cara-membuat-agent-skill-antigravity/).
- Lihat ringkasan cepat perintah & lokasi file konfigurasi di [Cheatsheet Antigravity CLI](/cheatsheet/antigravity/).

**Referensi resmi:**
- [Google Antigravity Docs — Rules](https://antigravity.google/docs/rules)
- [Google Antigravity Docs — Agent Skills](https://antigravity.google/docs/skills)
- [Google Antigravity Docs — Lifecycle Hooks](https://antigravity.google/docs/hooks)
- [Google Antigravity Docs — MCP Servers](https://antigravity.google/docs/mcp)
- [Google Antigravity Docs — Plugins](https://antigravity.google/docs/plugins)
