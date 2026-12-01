---
title: "Cek folder paling boros ruang disk di Linux dengan du"
date: 2026-12-01T07:00:00+07:00
tags: ["linux", "disk", "du", "terminal"]
description: "Perintah singkat untuk menemukan direktori terbesar di server Linux saat kapasitas disk hampir penuh."
---

Saat disk server tiba-tiba penuh, kamu perlu tahu direktori mana yang paling banyak memakan ruang sebelum menghapus berkas apa pun.

Jalankan perintah berikut untuk melihat 10 direktori terbesar di dalam `/var` secara berurutan:

```bash
sudo du -hx --max-depth=1 /var | sort -hr | head -n 10
```

Arti opsi yang dipakai:
- `-h`: menampilkan ukuran dalam format yang mudah dibaca (`K`, `M`, `G`).
- `-x`: membatasi pencarian pada satu sistem berkas (*filesystem*) saja agar tidak ikut menghitung mount lain.
- `--max-depth=1`: hanya menjumlahkan folder satu tingkat di bawah `/var`.
- `sort -hr`: mengurutkan hasil dari ukuran terbesar ke terkecil.

Contoh keluaran yang menandakan perintah berjalan normal:

```text
4.2G    /var
2.8G    /var/log
1.1G    /var/lib
210M    /var/cache
```

Jika sudah ketemu folder tergemuk, ulangi perintah yang sama ke path tersebut (misalnya `/var/log`) untuk mempersempit sumber masalahnya.
