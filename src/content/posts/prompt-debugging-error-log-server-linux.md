---
title: "Prompting untuk Debugging Error, Log Server, dan Stack Trace agar Akar Masalah Cepat Ketemu"
date: 2026-12-26T09:50:00+07:00
categories:
  - AI Engineering
  - Linux
  - Server
tags:
  - prompt-engineering
  - debugging
  - troubleshooting
  - linux
  - logs
  - pemula
description: "Cara menyusun prompt debugging untuk error Linux, log server, dan stack trace: paket konteks minimal, redaksi rahasia, dan praktik diagnosa 502/systemd."
---

Saat website mendadak menampilkan `502 Bad Gateway` atau *service* `systemd` gagal menyala di VPS, godaan terbesar adalah langsung menempel satu baris pesan error ke AI dengan tulisan *"Kenapa error ini terjadi? Tolong perbaiki"*.

Hasilnya hampir selalu sama: AI memberi daftar 8 kemungkinan umum—mulai dari restart server sampai mengubah izin folder secara sembarangan—yang justru membuang waktu atau malah memicu masalah baru.

Dengan teknik **debugging prompt** yang tepat, kamu bisa mengubah AI menjadi rekan diagnosa yang tajam. Setelah membaca panduan ini, kamu akan tahu paket bukti minimal yang wajib disiapkan, cara menyensor data sensitif dari log Linux sebelum ditempel, serta pola prompt yang meminta perintah cek aman (*read-only*) lebih dulu sebelum mengubah server.

---

## 1. Analogi Sederhana: Prompt Debugging = Ringkasan Rekam Medis ke Dokter

Bayangkan kamu datang ke dokter dan hanya berkata *"Badan saya tidak enak, tolong kasih obat"*. Dokter tidak mungkin langsung memberi resep yang tepat tanpa tahu demamnya sejak kapan, suhu tubuh berapa, dan obat apa yang sudah kamu minum.

Sebaliknya, jika kamu membawa catatan singkat berisi gejala, waktu mulai, hasil cek suhu, dan riwayat obat, dokter bisa langsung mengerucutkan penyebabnya.

Supaya lebih mudah dipetakan ke proses *debugging* server dan kode bersama AI:

- **Keluhan utama dan waktu mulai** sama seperti **Gejala & Perubahan Terakhir** (error apa yang muncul, sejak *deploy* atau *update* apa).
- **Hasil cek suhu dan tensi** sama seperti **Potongan Log & *Stack Trace* Relevan** (30–50 baris terakhir yang memuat error asli, bukan ribuan baris log lama).
- **Riwayat obat yang sudah diminum** sama seperti **Langkah yang Sudah Dicoba** (supaya AI tidak menyarankan perintah yang sudah kamu jalankan dan gagal).
- **Permintaan cek lab sebelum operasi** sama seperti **Instruksi "Berikan perintah *read-only* untuk memastikan akar masalah dulu"** sebelum mengubah file konfigurasi atau me-restart layanan.

> **Catatan penting (batas analogi):** Berbeda dengan dokter yang terikat kerahasiaan medis dan bisa memeriksa fisik pasien secara langsung, AI hanya melihat teks yang kamu kirim—dan log server sering menyimpan kredensial. Kamu **wajib menyensor (*redact*) rahasia** sebelum menempel log ke layanan AI mana pun.

---

## 2. Alur Aman Debugging Server Menggunakan AI

Diagram alur berikut menunjukkan urutan kerja yang aman agar kamu cepat menemukan akar masalah tanpa membocorkan rahasia atau merusak konfigurasi produksi.

```mermaid
flowchart TD
    E["Error Muncul di Aplikasi atau Server"] --> LOG["Ambil 30-50 Baris Log & Info Lingkungan"]
    LOG --> REDACT["Sensor Data Sensitif (Token, Password, .env)"]
    REDACT --> PACK["Susun Paket Prompt 4-Bagian (Lingkungan, Gejala, Log, Dicoba)"]
    PACK --> ASK["Minta Hipotesis + Perintah Cek Read-Only"]
    ASK --> RUN["Jalankan Perintah Cek di Terminal"]
    RUN --> Q{"Akar Masalah Sudah Terkonfirmasi?"}
    Q -->|"Belum"| PACK
    Q -->|"Sudah"| FIX["Terapkan Perbaikan + Verifikasi Ulang"]
```

Tiga prinsip penting dari alur di atas:

1. **Pisahkan fase diagnosa dan fase perbaikan:** Jangan langsung meminta AI menuliskan perintah ubah konfigurasi saat penyebab pastinya belum terkonfirmasi.
2. **Sensor rahasia adalah langkah wajib, bukan opsional:** Satu baris log HTTP *header* atau *connection string* bisa membocorkan *API key* atau password database.
3. **Bawa hasil cek balik ke AI:** Jika perintah cek pertama belum menjawab masalah, tempel output-nya ke giliran berikutnya agar hipotesis semakin mengerucut.

---

## 3. Apa yang Wajib Ditempel vs Jangan Pernah Ditempel

Gunakan tabel ini sebagai saringan cepat setiap kali menyalin bukti dari server Linux atau editor kode:

| Wajib Disertakan (Sinyal Tinggi) | Jangan Pernah Ditempel (Berisiko / Bising) |
| :--- | :--- |
| Versi OS, runtime, dan layanan (misal Debian 12, Nginx 1.22, Node 22). | Password, *API key*, token `Authorization: Bearer`, dan *private key* SSH. |
| Pesan error utuh + 30–50 baris log tepat sebelum dan sesudah error. | Ribuan baris log normal (*access log* `200 OK`) yang menenggelamkan pesan error. |
| Perubahan terakhir sebelum error terjadi (*deploy*, edit config, *upgrade* paket). | Isi file `.env` mentah atau *database connection string* lengkap dengan kredensial. |
| Perintah diagnosa yang sudah dicoba beserta output singkatnya. | Data pribadi pengguna (*PII*: nomor KTP, email pelanggan, data transaksi). |

---

## 4. Praktik: Menyusun Paket Debugging Linux yang Aman & Tajam

Misalkan layanan web `myapp.service` di server Debian-mu gagal menyala dan Nginx menampilkan `502 Bad Gateway`. Begini langkah menyiapkan paket konteks yang bersih sebelum bertanya ke AI.

### Prasyarat

Sebelum mulai, pastikan kamu sudah menyiapkan:

- Akses terminal Linux (lokal atau SSH ke VPS) dengan hak membaca log (`sudo` atau anggota grup `systemd-journal`).
- Nama layanan yang bermasalah (ganti `<nama-service>` dengan nama layananmu, misalnya `myapp` atau `nginx`).

### Langkah 1: Kumpulkan Info Sistem dan 40 Baris Log Terakhir

Jalankan perintah berikut untuk menyimpan ringkasan sistem dan log terbaru ke file sementara di `/tmp/debug-mentah.txt`:

```bash
{
  echo "=== OS & KERNEL ==="
  uname -sr
  echo "=== STATUS SERVICE ==="
  systemctl status <nama-service> --no-pager -l | head -n 20
  echo "=== LOG TERBARU ==="
  journalctl -u <nama-service> -n 40 --no-pager
} > /tmp/debug-mentah.txt
```

- `--no-pager`: mencegah output tertahan di layar *pager* (`less`) agar langsung masuk ke file.
- `-n 40`: membatasi log hanya pada 40 baris paling akhir supaya fokus pada kejadian terbaru.
- `head -n 20`: mengambil ringkasan status teratas saja tanpa duplikasi log panjang.

**Cara verifikasi:** pastikan file terisi dan ukurannya ringkas (biasanya di bawah 100 baris):

```bash
wc -l /tmp/debug-mentah.txt
```

Contoh output sukses:

```text
64 /tmp/debug-mentah.txt
```

### Langkah 2: Sensor Rahasia Sebelum Menyalin Log

Sebelum membuka atau menyalin `/tmp/debug-mentah.txt`, jalankan filter `sed` untuk mengganti pola rahasia umum menjadi `[REDACTED]`:

```bash
sed -E \
  -e 's/(Bearer[[:space:]]+)[A-Za-z0-9._-]+/\1[REDACTED]/g' \
  -e 's/([A-Za-z0-9_]*(PASSWORD|SECRET|TOKEN|API_KEY)[A-Za-z0-9_]*=)[^[:space:]"'\'']+/\1[REDACTED]/Ig' \
  -e 's#(postgres(ql)?|mysql|redis)://[^@[:space:]]+@#\1://[REDACTED]@#Ig' \
  /tmp/debug-mentah.txt > /tmp/debug-bersih.txt
```

- `sed -E`: memakai *extended regular expression* untuk mengganti pola teks secara otomatis.
- Baris pertama menyensor header `Bearer <token>`.
- Baris kedua menyensor variabel seperti `DB_PASSWORD=...` atau `API_KEY=...` tanpa peka huruf besar/kecil (`I`).
- Baris ketiga menyensor kredensial di dalam URL database (`postgresql://user:pass@host`).

> **Peringatan keamanan:** Skrip `sed` hanya membantu menangkap pola umum. Tetap baca cepat isi `/tmp/debug-bersih.txt` dengan `less /tmp/debug-bersih.txt` untuk memastikan tidak ada rahasia atau data pelanggan yang lolos, lalu hapus file sementara di `/tmp/` setelah selesai (`rm -f /tmp/debug-mentah.txt /tmp/debug-bersih.txt`).

**Cara verifikasi:** pastikan tidak ada kata `password=` atau token mentah yang tersisa tanpa `[REDACTED]`:

```bash
grep -iE '(bearer|password|secret|token|api_key)' /tmp/debug-bersih.txt || echo "Aman: tidak ditemukan pola kredensial mentah."
```

Contoh output sukses:

```text
Aman: tidak ditemukan pola kredensial mentah.
```

### Langkah 3: Tempel ke Template Prompt Debugging 4-Bagian

Salin struktur berikut dan isi bagian `<log>` dengan isi `/tmp/debug-bersih.txt`:

```text
<environment>
OS: Debian 12
Layanan: Nginx reverse proxy ke myapp.service (port 3000)
Perubahan terakhir: Baru memperbarui file unit systemd dan menjalankan deploy versi baru.
</environment>

<symptom>
Ekspektasi: https://contoh.id mengembalikan 200 OK.
Kenyataan: Browser mendapat 502 Bad Gateway dan myapp.service berstatus failed.
</symptom>

<already_tried>
- Sudah cek `nginx -t` dan hasilnya syntax OK.
- Sudah coba `sudo systemctl restart myapp`, tetap langsung gagal.
</already_tried>

<log>
[Tempel isi /tmp/debug-bersih.txt di sini]
</log>

<instructions>
1. Urutkan maksimal 3 hipotesis akar masalah dari yang paling mungkin berdasarkan log di atas.
2. Untuk tiap hipotesis, berikan 1 perintah diagnosa READ-ONLY (tidak mengubah file/sistem) agar saya bisa membuktikannya dulu.
3. Jangan sarankan perintah destruktif atau `chmod 777`.
</instructions>
```

Perhatikan bagian `<instructions>` poin 2 dan 3: kamu secara eksplisit memaksa AI bekerja seperti *senior sysadmin*—membuktikan hipotesis dengan perintah *read-only* (seperti `ss -tulpn`, `ls -ld`, atau `journalctl`) sebelum menyentuh konfigurasi apa pun.

### Langkah 4: Jalankan Perintah Verifikasi Read-Only, Baru Perbaiki

Setelah AI memberi 2–3 perintah cek *read-only*, jalankan perintah tersebut satu per satu. Misalnya, jika hipotesis teratas adalah port `3000` bentrok atau izin direktori aplikasi salah:

```bash
ss -tulpn | grep ':3000'
```

- `ss -tulpn`: menampilkan daftar port TCP/UDP yang sedang *listening* beserta nama prosesnya tanpa mengubah apa pun di server.

Begitu akar masalah terbukti (misalnya port bentrok atau file `.env` tidak bisa dibaca user service), barulah kamu meminta langkah perbaikan spesifik dan cara memverifikasinya.

---

## 5. Jebakan Umum & Troubleshooting

### 1. Menempel 1.000+ Baris Log Mentah Tanpa Dipotong
- **Gejala:** Jawaban AI mengabaikan baris error yang sebenarnya dan malah mengomentari *warning* kecil di bagian atas log.
- **Solusi:** Potong log menjadi 30–50 baris di sekitar stempel waktu (*timestamp*) kejadian error. Untuk *stack trace* aplikasi (Python, Node.js, Go, Java), sertakan **pesan error utama + 10–15 baris pertama *stack trace* yang berasal dari kodemu sendiri**.

### 2. Langsung Menjalankan Perintah Solusi AI Tanpa Memahami Flag-nya
- **Gejala:** AI menyarankan perintah panjang seperti `chown -R ...` atau mengubah aturan `ufw` yang justru memutus akses atau merusak izin file sistem.
- **Solusi:** Selalu minta AI menjelaskan fungsi tiap *flag* dan risiko perintah sebelum kamu jalankan, terutama untuk perintah yang memakai `sudo`, `rm`, `chmod`, `chown`, `ufw`, atau `git reset --hard`.

### 3. Lupa Menyebutkan "Apa yang Berubah Terakhir Kali?"
- **Gejala:** Sistem kemarin berjalan normal, hari ini error, tetapi kamu tidak memberi tahu AI bahwa semalam ada *upgrade* OS atau perubahan DNS.
- **Solusi:** Selalu isi baris `Perubahan terakhir:` di bagian `<environment>`. Sembilan dari sepuluh insiden server berhubungan langsung dengan perubahan terakhir yang dilakukan.

---

## 6. Ringkasan & Referensi

Checklist cepat setiap kali memakai AI untuk *debugging* server maupun aplikasi:

- [ ] Kumpulkan paket bukti ringkas: **Lingkungan + Gejala + Perubahan Terakhir + 30–50 baris log relevan + Yang Sudah Dicoba**.
- [ ] Selalu sensor (*redact*) rahasia, token, password, dan URL database sebelum menempel log ke AI.
- [ ] Minta **hipotesis berurutan + perintah cek *read-only*** terlebih dahulu sebelum menerapkan perbaikan.
- [ ] Hapus file log sementara di `/tmp/` setelah sesi *debugging* selesai.

**Bacaan terkait di nixkom.id:**
- [Prompt Engineering untuk Pemula: Anatomi Prompt yang Jelas](/posts/prompt-engineering-pemula-anatomi-prompt/)
- [Cheatsheet Prompt Engineering](/cheatsheet/prompt-engineering/)
- [Troubleshoot Web 502/504 dan Port Bentrok di Linux](/posts/troubleshoot-web-502-504-port-bentrok/)
- [Troubleshoot Service Gagal Start & Permission di Linux](/posts/troubleshoot-service-gagal-start-permission/)
- [Mengelola Service `systemd` dan Membaca Log `journalctl`](/posts/linux-cli-service-systemd-log/)

**Referensi resmi:**
- [Google Antigravity Docs — Prompting and Instructions](https://antigravity.google/docs/learn/prompting)
- [Anthropic Docs — Prompt Engineering Overview](https://docs.anthropic.com/en/docs/build-with-claude/prompt-engineering/overview)
