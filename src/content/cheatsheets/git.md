---
title: "Git"
date: 2026-12-15T22:05:00+07:00
tags: ["git", "version-control", "github", "cli", "cheatsheet"]
description: "Cheatsheet perintah Git paling sering dipakai dan dicari: commit, branch, switch, merge, rebase, reset, revert, stash, remote, hingga reflog."
placeholder: "Contoh: commit, branch, reset, revert, stash, rebase, merge..."
order: 2
---

Kumpulan perintah Git berikut siap kamu salin langsung untuk alur kerja repositori harian, kolaborasi tim, hingga penyelamatan saat terjadi kesalahan commit. Ganti bagian di dalam tanda kurung sudut seperti `<branch>`, `<hash>`, atau `<file>` dengan nilai dari repositorimu.

## Konfigurasi awal dan identitas

Atur nama, email, nama branch bawaan, dan editor agar setiap commit tercatat dengan identitas yang benar.

| Perintah | Kegunaan |
| --- | --- |
| `git config --global user.name "<nama>"` | Mengatur nama penulis commit secara global |
| `git config --global user.email "<email>"` | Mengatur email penulis commit secara global |
| `git config --global init.defaultBranch main` | Menjadikan `main` sebagai nama branch awal saat `git init` |
| `git config --global core.editor "nano"` | Mengatur editor teks bawaan untuk pesan commit dan rebase interaktif |
| `git config --list --show-origin` | Melihat seluruh konfigurasi aktif beserta lokasi file asalnya |
| `git config --global alias.st "status -sb"` | Membuat alias singkat (`git st`) untuk perintah yang sering dipakai |

## Mulai dan kloning repositori

Gunakan perintah ini untuk menginisialisasi repositori baru di lokal atau menyalin repositori dari server seperti GitHub dan GitLab.

| Perintah | Kegunaan |
| --- | --- |
| `git init` | Menginisialisasi folder aktif menjadi repositori Git baru |
| `git clone <url-repo>` | Mengunduh repositori beserta seluruh riwayat commit-nya |
| `git clone <url-repo> <direktori>` | Mengkloning repositori ke folder dengan nama khusus |
| `git clone --depth 1 <url-repo>` | Mengkloning hanya commit terbaru agar unduhan lebih cepat |
| `git clone -b <branch> <url-repo>` | Mengkloning repositori dan langsung masuk ke branch tertentu |

## Status, staging, dan commit

Alur harian Git dimulai dari memeriksa perubahan, memilih baris atau file ke *staging area*, lalu menyimpannya sebagai commit.

| Perintah | Kegunaan |
| --- | --- |
| `git status` | Melihat status file yang berubah, *staged*, dan belum dilacak |
| `git status -sb` | Menampilkan ringkasan status dan nama branch aktif secara singkat |
| `git add <file>` | Memasukkan satu file ke *staging area* untuk commit berikutnya |
| `git add .` | Memasukkan seluruh perubahan di direktori aktif ke *staging area* |
| `git add -p` | Memilih sebagian blok perubahan (*hunk*) secara interaktif sebelum commit |
| `git commit -m "<pesan>"` | Menyimpan perubahan di *staging area* dengan pesan commit |
| `git commit -am "<pesan>"` | Langsung stage file yang sudah dilacak dan membuat commit sekaligus |
| `git commit --amend -m "<pesan-baru>"` | Mengubah pesan commit terakhir yang belum di-push |
| `git commit --amend --no-edit` | Menambahkan file di staging ke commit terakhir tanpa mengubah pesannya |

## Cek perubahan dan riwayat

Periksa baris kode yang berubah sebelum commit atau telusuri siapa dan kapan sebuah baris kode diubah.

| Perintah | Kegunaan |
| --- | --- |
| `git diff` | Melihat perubahan pada file yang belum dimasukkan ke *staging area* |
| `git diff --staged` | Melihat perubahan di *staging area* yang siap di-commit |
| `git diff <branch1>..<branch2>` | Membandingkan perbedaan isi antara dua branch |
| `git log --oneline -n 15` | Menampilkan 15 commit terakhir dalam format satu baris per commit |
| `git log --oneline --graph --decorate --all` | Menampilkan grafik percabangan dari seluruh branch |
| `git log -p -n 3 <file>` | Melihat 3 commit terakhir sebuah file lengkap dengan diff-nya |
| `git show <hash>` | Menampilkan detail pesan, penulis, dan perubahan dari satu commit |
| `git blame <file>` | Menampilkan hash commit dan penulis terakhir tiap baris pada file |
| `git shortlog -sn` | Menghitung jumlah commit per kontributor dalam repositori |

## Kelola branch

Pakai branch terpisah untuk tiap fitur atau perbaikan bug agar branch `main` selalu bersih. Perintah modern `git switch` menggantikan `git checkout` khusus untuk berpindah branch.

| Perintah | Kegunaan |
| --- | --- |
| `git branch` | Menampilkan daftar branch lokal dan menandai branch aktif |
| `git branch -a` | Menampilkan seluruh branch lokal maupun remote |
| `git switch <branch>` | Berpindah ke branch yang sudah ada |
| `git switch -c <branch-baru>` | Membuat branch baru lalu langsung berpindah ke dalamnya |
| `git switch -` | Kembali cepat ke branch sebelumnya |
| `git checkout -b <branch-baru>` | Cara lama membuat dan berpindah ke branch baru sekaligus |
| `git branch -m <nama-baru>` | Mengganti nama branch yang sedang aktif |
| `git branch -d <branch>` | Menghapus branch lokal yang sudah selesai di-merge |
| `git branch -D <branch>` | Menghapus paksa branch lokal meskipun belum di-merge |

## Merge, rebase, dan cherry-pick

Gabungkan perubahan dari branch lain atau ambil satu commit spesifik ke branch aktif.

> **Peringatan:** Jangan melakukan `git rebase` pada commit yang sudah kamu `git push` ke branch bersama seperti `main`, karena rebase menulis ulang riwayat hash commit dan dapat membuat repositori rekan tim bentrok.

| Perintah | Kegunaan |
| --- | --- |
| `git merge <branch>` | Menggabungkan riwayat `<branch>` ke branch yang sedang aktif |
| `git merge --no-ff <branch>` | Menggabungkan branch dengan tetap membuat satu commit merge eksplisit |
| `git merge --abort` | Membatalkan proses merge yang sedang mengalami konflik |
| `git rebase <branch>` | Memindahkan rangkaian commit branch aktif ke ujung `<branch>` |
| `git rebase -i HEAD~3` | Merapikan, menggabung (*squash*), atau mengedit 3 commit terakhir |
| `git rebase --continue` | Melanjutkan rebase setelah konflik pada file selesai diperbaiki |
| `git rebase --abort` | Membatalkan rebase dan mengembalikan branch ke kondisi sebelum rebase |
| `git cherry-pick <hash>` | Menyalin satu commit tertentu dari branch lain ke branch aktif |

## Remote, fetch, pull, dan push

Sinkronkan pekerjaan lokal dengan repositori jarak jauh (*remote*) seperti GitHub atau GitLab.

> **Catatan:** Saat perlu menimpa riwayat di remote setelah rebase lokal pada branch pribadi, gunakan `git push --force-with-lease` daripada `--force` agar tidak tanpa sengaja menimpa commit baru milik orang lain.

| Perintah | Kegunaan |
| --- | --- |
| `git remote -v` | Menampilkan daftar nama dan URL remote repositori |
| `git remote add origin <url-repo>` | Menghubungkan repositori lokal ke remote bernama `origin` |
| `git remote set-url origin <url-baru>` | Mengganti URL remote `origin` (misalnya dari HTTPS ke SSH) |
| `git fetch origin` | Mengambil pembaruan metadata dan branch dari remote tanpa mengubah file lokal |
| `git fetch --prune` | Mengambil pembaruan sekaligus menghapus referensi branch remote yang sudah dihapus |
| `git pull` | Mengambil perubahan dari remote lalu langsung menggabungkannya ke branch aktif |
| `git pull --rebase` | Mengambil perubahan remote dan menyusun commit lokal di atasnya tanpa merge commit |
| `git push -u origin <branch>` | Mengirim branch baru ke remote dan menyimpannya sebagai *upstream* |
| `git push` | Mengirim commit lokal ke branch *upstream* di remote |
| `git push --force-with-lease` | Push paksa dengan pengecekan aman agar tidak menimpa commit baru di remote |
| `git push origin --delete <branch>` | Menghapus branch yang berada di remote `origin` |

## Batalkan perubahan dan reset

Gunakan kelompok perintah ini saat salah mengedit file, salah staging, atau perlu membatalkan commit.

> **Peringatan:** Perintah `git reset --hard` dan `git clean -fd` menghapus perubahan atau file yang belum tersimpan di commit secara permanen. Untuk commit yang sudah di-push ke branch bersama, gunakan `git revert <hash>` agar riwayat aman.

| Perintah | Kegunaan |
| --- | --- |
| `git restore <file>` | Mengembalikan file yang belum di-stage ke kondisi commit terakhir |
| `git restore --staged <file>` | Mengeluarkan file dari *staging area* tanpa menghapus isi editannya |
| `git reset --soft HEAD~1` | Membatalkan commit terakhir sambil mempertahankan perubahan di *staging area* |
| `git reset --mixed HEAD~1` | Membatalkan commit terakhir dan memindahkan perubahan keluar dari staging |
| `git reset --hard HEAD~1` | Membatalkan commit terakhir dan membuang seluruh perubahannya permanen |
| `git reset --hard origin/<branch>` | Menyamakan paksa branch lokal agar persis sama dengan kondisi remote |
| `git revert <hash>` | Membuat commit baru yang membalikkan efek dari `<hash>` secara aman |
| `git clean -nd` | Pratinjau (*dry run*) daftar file dan folder baru yang akan dihapus `git clean` |
| `git clean -fd` | Menghapus permanen seluruh file dan folder yang belum dilacak Git |

## Simpan sementara dengan stash

Titipkan perubahan yang belum siap di-commit agar kamu bisa berpindah branch dengan bersih lalu mengambilnya kembali nanti.

| Perintah | Kegunaan |
| --- | --- |
| `git stash` | Menyimpan sementara perubahan file yang dilacak agar working tree bersih |
| `git stash push -m "<catatan>"` | Menyimpan stash dengan label catatan agar mudah dikenali |
| `git stash -u` | Menyimpan perubahan termasuk file baru (*untracked*) ke dalam stash |
| `git stash list` | Melihat daftar seluruh stash yang sedang tersimpan |
| `git stash pop` | Menerapkan stash terbaru kembali ke working tree lalu menghapusnya dari daftar |
| `git stash apply stash@{0}` | Menerapkan stash tertentu tanpa menghapusnya dari daftar stash |
| `git stash show -p stash@{0}` | Mengintip detail diff perubahan di dalam stash tertentu |
| `git stash drop stash@{0}` | Menghapus satu entri stash yang sudah tidak diperlukan |
| `git stash clear` | Menghapus seluruh daftar stash yang tersimpan |

## Tag dan rilis

Tandai titik commit tertentu sebagai versi rilis seperti `v1.0.0` agar mudah dilacak atau di-deploy ulang.

| Perintah | Kegunaan |
| --- | --- |
| `git tag` | Menampilkan daftar seluruh tag di repositori |
| `git tag -a v1.0.0 -m "<pesan-rilis>"` | Membuat *annotated tag* lengkap dengan pesan dan informasi pembuat |
| `git show v1.0.0` | Menampilkan detail tag dan commit yang ditunjuknya |
| `git push origin v1.0.0` | Mengirim satu tag spesifik ke remote `origin` |
| `git push origin --tags` | Mengirim seluruh tag lokal yang belum ada di remote |
| `git tag -d v1.0.0` | Menghapus tag dari repositori lokal |
| `git push origin --delete v1.0.0` | Menghapus tag dari remote `origin` |

## Penyelamatan, cari bug, dan worktree

Perintah tingkat lanjut untuk memulihkan commit yang sempat hilang, melacak commit penyebab bug, melepas file dari pelacakan `.gitignore`, dan bekerja di banyak branch sekaligus.

| Perintah | Kegunaan |
| --- | --- |
| `git reflog` | Menampilkan riwayat perpindahan `HEAD` lokal untuk menyelamatkan commit yang ter-reset |
| `git switch -c <branch-pulih> <hash>` | Memulihkan commit dari `git reflog` ke sebuah branch baru |
| `git rm --cached <file>` | Menghentikan pelacakan Git terhadap file tanpa menghapus file fisiknya di disk |
| `git rm -r --cached <direktori>` | Menghentikan pelacakan satu folder (misalnya setelah menambahkannya ke `.gitignore`) |
| `git grep -n "<pola>"` | Mencari teks di dalam file yang dilacak Git beserta nomor barisnya |
| `git bisect start` | Memulai pencarian biner otomatis untuk menemukan commit penyebab bug |
| `git bisect bad` | Menandai commit saat ini sebagai versi yang mengalami bug |
| `git bisect good <hash>` | Menandai `<hash>` lama sebagai versi yang masih berjalan normal |
| `git bisect reset` | Mengakhiri sesi `git bisect` dan kembali ke branch awal |
| `git worktree add ../<direktori> <branch>` | Membuka `<branch>` di folder terpisah tanpa perlu `stash` di folder utama |
| `git worktree list` | Menampilkan seluruh daftar folder *worktree* yang sedang aktif |

## Panduan lanjutan di nixkom.id

Jika kamu ingin membaca penjelasan konsep dan contoh kasus nyata dari perintah di atas, lanjutkan ke seri panduan Git berikut:

- [Ganti git checkout dengan git switch dan git restore](/posts/git-switch-restore/)
- [Salah commit atau salah edit? Cara membatalkan perubahan Git](/posts/git-membatalkan-perubahan/)
- [Rapikan commit terakhir sebelum push: git commit --amend](/posts/git-commit-amend/)
- [Titip kodingan setengah jadi dengan git stash](/posts/git-stash-pemula/)
- [Beda git fetch dan git pull: cek perubahan sebelum digabung](/posts/git-fetch-vs-pull/)
- [Cara membaca dan menyelesaikan merge conflict tanpa panik](/posts/git-merge-conflict/)
- [Salah reset atau hapus branch? Pulihkan dengan git reflog](/posts/git-reflog-penyelamat/)
- [.gitignore nggak mempan? Lepas berkas yang sudah dilacak Git](/posts/git-rm-cached-gitignore/)
