---
title: "Batalkan commit Git terakhir tanpa menghapus perubahan"
date: 2026-12-01T07:05:00+07:00
tags: ["git", "commit", "tips"]
description: "Cara membatalkan commit terakhir dengan git reset --soft HEAD~1 agar perubahan tetap berada di staging area."
---

Kalau kamu baru saja menjalankan `git commit` tetapi sadar ada berkas yang tertinggal atau pesan commit perlu diganti, kamu bisa membatalkannya tanpa membuang kode yang sudah kamu ubah.

Jalankan perintah berikut di direktori repositori:

```bash
git reset --soft HEAD~1
```

Opsi `--soft` mengembalikan pointer cabang ke satu commit sebelumnya (`HEAD~1`), sambil mempertahankan seluruh perubahanmu di *staging area* (siap di-commit ulang).

Periksa hasilnya untuk memastikan perubahan masih aman:

```bash
git status -s
```

Contoh keluaran yang menandakan perubahan siap di-commit ulang:

```text
M  src/lib/site.ts
A  src/components/Sidebar.astro
```

**Peringatan:** Gunakan cara ini hanya untuk commit lokal yang belum kamu `git push` ke repositori bersama. Jika sudah terlanjur di-push ke cabang bersama seperti `main`, buat commit perbaikan baru dengan `git revert HEAD` agar riwayat tim tidak berantakan.
