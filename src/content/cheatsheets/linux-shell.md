---
title: "Linux Shell"
date: 2026-12-15T18:40:00+07:00
tags: ["linux", "shell", "bash", "cli", "terminal", "cheatsheet"]
description: "Cheatsheet perintah Linux shell paling sering dipakai dan dicari: navigasi file, grep, find, chmod, tar, systemd, jaringan, hingga pintasan terminal."
placeholder: "Contoh: grep, find, chmod, tar, port, disk..."
order: 1
---

Kumpulan perintah Linux shell (Bash dan Zsh) berikut siap kamu salin langsung untuk pekerjaan harian di server maupun desktop. Ganti bagian di dalam tanda kurung sudut seperti `<file>` atau `<direktori>` dengan nilai yang kamu pakai.

## Navigasi dan daftar file

Gunakan perintah dasar ini untuk melihat lokasi direktori aktif, berpindah folder, dan memeriksa isi direktori beserta ukurannya.

| Perintah | Kegunaan |
| --- | --- |
| `pwd` | Menampilkan path lengkap direktori yang sedang aktif |
| `ls -la` | Menampilkan semua file termasuk yang tersembunyi beserta hak aksesnya |
| `ls -lh` | Menampilkan daftar file dengan ukuran yang mudah dibaca (`K`, `M`, `G`) |
| `ls -lt` | Mengurutkan file berdasarkan waktu ubah terbaru |
| `ls -lS` | Mengurutkan file berdasarkan ukuran terbesar |
| `cd <direktori>` | Berpindah ke direktori tujuan |
| `cd ..` | Naik satu tingkat ke direktori induk |
| `cd -` | Kembali ke direktori sebelumnya |
| `cd ~` | Kembali ke direktori home pengguna aktif |
| `tree -L 2` | Menampilkan struktur folder hingga kedalaman 2 tingkat |

## Kelola file dan direktori

Perintah ini dipakai untuk membuat, menyalin, memindahkan, membuat tautan simbolik (*symlink*), dan menghapus file atau folder.

> **Peringatan:** Perintah `rm -rf` menghapus file dan folder secara permanen tanpa masuk ke *Recycle Bin* atau *Trash*. Selalu periksa path tujuan sebelum menekan Enter, atau pakai `rm -ri` untuk konfirmasi tiap file.

| Perintah | Kegunaan |
| --- | --- |
| `mkdir -p <a/b/c>` | Membuat folder bersarang sekaligus jika folder induknya belum ada |
| `touch <file>` | Membuat file kosong baru atau memperbarui waktu ubah file |
| `cp <asal> <tujuan>` | Menyalin satu file ke lokasi atau nama baru |
| `cp -r <dir-asal> <dir-tujuan>` | Menyalin direktori beserta seluruh isinya secara rekursif |
| `mv <asal> <tujuan>` | Memindahkan atau mengganti nama file maupun direktori |
| `rm <file>` | Menghapus satu file |
| `rm -ri <direktori>` | Menghapus direktori secara rekursif dengan konfirmasi tiap file |
| `rm -rf <direktori>` | Menghapus paksa direktori beserta seluruh isinya tanpa konfirmasi |
| `ln -s <target> <nama-link>` | Membuat *symlink* (jalan pintas) ke file atau direktori target |
| `rsync -avh --progress <asal>/ <tujuan>/` | Menyalin folder besar dengan status progres dan sinkronisasi ulang |

## Baca dan pantau isi file

Cocok untuk memeriksa file konfigurasi, membandingkan perubahan, dan memantau log aplikasi secara langsung.

| Perintah | Kegunaan |
| --- | --- |
| `cat <file>` | Menampilkan seluruh isi file ke layar |
| `less <file>` | Membaca file panjang halaman demi halaman (tekan `q` untuk keluar) |
| `head -n 20 <file>` | Menampilkan 20 baris pertama dari file |
| `tail -n 50 <file>` | Menampilkan 50 baris terakhir dari file |
| `tail -f <file-log>` | Memantau baris baru pada file log secara langsung (*real-time*) |
| `nl <file>` | Menampilkan isi file lengkap dengan nomor baris |
| `wc -l <file>` | Menghitung jumlah baris dalam file |
| `diff -u <file1> <file2>` | Membandingkan perbedaan isi dua file secara ringkas |

## Cari file dan teks

Gunakan `find` untuk melacak file berdasarkan nama, ukuran, atau waktu, dan `grep` untuk mencari teks di dalam file.

| Perintah | Kegunaan |
| --- | --- |
| `find . -name "*.log"` | Mencari file berakhiran `.log` mulai dari direktori aktif |
| `find . -iname "*config*"` | Mencari file dengan kata `config` tanpa membedakan huruf besar/kecil |
| `find /var/log -type f -size +100M` | Mencari file di `/var/log` yang ukurannya di atas 100 MB |
| `find . -type f -mtime -7` | Mencari file yang diubah dalam 7 hari terakhir |
| `grep -rn "<pola>" <direktori>` | Mencari teks di seluruh isi direktori beserta nomor barisnya |
| `grep -ri "<pola>" <file>` | Mencari teks tanpa membedakan huruf besar/kecil |
| `grep -v "^#" <file>` | Menampilkan baris selain komentar yang diawali tanda `#` |
| `grep -E "<pola1\|pola2>" <file>` | Mencari beberapa pola sekaligus menggunakan ekspresi reguler (*regex*) |
| `which <perintah>` | Mengetahui lokasi biner perintah yang dijalankan shell |
| `whereis <perintah>` | Menampilkan lokasi biner, sumber, dan halaman manual perintah |

## Olah teks, pipe, dan redirection

Tanda pipe (`|`) menyalurkan output satu perintah menjadi input perintah berikutnya, sedangkan redirection (`>` dan `>>`) menyimpan output ke file.

| Perintah | Kegunaan |
| --- | --- |
| `<cmd1> \| <cmd2>` | Mengalirkan output `<cmd1>` sebagai input `<cmd2>` |
| `<cmd> > <file>` | Menyimpan output ke file (menimpa isi file lama) |
| `<cmd> >> <file>` | Menambahkan output ke akhir file tanpa menghapus isi lama |
| `<cmd> > <file> 2>&1` | Menggabungkan output normal (`stdout`) dan error (`stderr`) ke satu file |
| `sort <file>` | Mengurutkan baris file secara alfabetis |
| `sort <file> \| uniq -c \| sort -nr` | Menghitung kemunculan baris unik lalu mengurutkannya dari terbanyak |
| `cut -d: -f1 /etc/passwd` | Mengambil kolom ke-1 dengan pemisah titik dua (`:`) |
| `awk '{print $1, $3}' <file>` | Mengambil kolom ke-1 dan ke-3 yang dipisahkan spasi atau tab |
| `sed -i 's/<lama>/<baru>/g' <file>` | Mengganti seluruh kata `<lama>` menjadi `<baru>` langsung di dalam file |
| `find . -name "*.tmp" -print0 \| xargs -0 rm` | Menghapus banyak file hasil pencarian dengan aman termasuk nama berspasi |
| `<cmd> \| tee <file-log>` | Menampilkan output di terminal sekaligus menyimpannya ke file |

## Hak akses dan kepemilikan file

Atur siapa saja yang boleh membaca (`r = 4`), menulis (`w = 2`), dan mengeksekusi (`x = 1`) file atau folder.

> **Peringatan:** Hindari memakai `chmod 777` di server karena memberi izin baca, tulis, dan eksekusi ke semua user di sistem. Gunakan kode izin minimal sesuai kebutuhan seperti `644`, `600`, atau `755`.

| Perintah | Kegunaan |
| --- | --- |
| `chmod +x <script.sh>` | Menjadikan file skrip bisa dijalankan sebagai program |
| `chmod 644 <file>` | Pemilik baca-tulis, grup dan pengguna lain hanya baca (file umum) |
| `chmod 755 <direktori>` | Pemilik penuh, grup dan pengguna lain bisa baca dan masuk folder |
| `chmod 600 ~/.ssh/id_ed25519` | Hanya pemilik yang boleh baca-tulis (wajib untuk kunci SSH privat) |
| `chmod -R 755 <direktori>` | Mengubah izin seluruh file dan subfolder secara rekursif |
| `chown <user>:<grup> <file>` | Mengubah pemilik dan grup sebuah file |
| `chown -R <user>:<grup> <direktori>` | Mengubah pemilik dan grup sebuah direktori beserta seluruh isinya |
| `stat <file>` | Melihat detail izin akses, pemilik, ukuran, dan waktu modifikasi |
| `umask` | Memeriksa aturan izin bawaan untuk file dan folder yang baru dibuat |

Angka oktal pada `chmod` adalah hasil penjumlahan izin untuk pemilik (*owner*), grup (*group*), dan pengguna lain (*others*), dengan nilai `r = 4`, `w = 2`, dan `x = 1`:

- `7` (`rwx`): baca, tulis, dan eksekusi (`4 + 2 + 1`)
- `6` (`rw-`): baca dan tulis (`4 + 2`)
- `5` (`r-x`): baca dan eksekusi (`4 + 1`)
- `4` (`r--`): hanya baca
- `0` (`---`): tidak ada akses sama sekali

## Arsip dan kompresi

Perintah paling sering dipakai untuk membungkus, mengekstrak, dan mengintip isi file arsip `.tar.gz`, `.tar.xz`, maupun `.zip`.

| Perintah | Kegunaan |
| --- | --- |
| `tar -czvf <arsip.tar.gz> <direktori>` | Mengarsipkan sekaligus mengompres folder menjadi `.tar.gz` |
| `tar -xzvf <arsip.tar.gz>` | Mengekstrak arsip `.tar.gz` ke direktori aktif |
| `tar -xzvf <arsip.tar.gz> -C <tujuan>` | Mengekstrak arsip `.tar.gz` ke direktori tujuan tertentu |
| `tar -tzvf <arsip.tar.gz>` | Melihat daftar isi arsip `.tar.gz` tanpa mengekstraknya |
| `tar -xJvf <arsip.tar.xz>` | Mengekstrak arsip terkompresi format `.tar.xz` |
| `zip -r <arsip.zip> <direktori>` | Mengompres direktori beserta isinya ke format `.zip` |
| `unzip <arsip.zip> -d <tujuan>` | Mengekstrak file `.zip` ke folder tujuan |
| `gzip <file>` | Mengompres satu file menjadi `<file>.gz` |
| `gunzip <file.gz>` | Mengembalikan file `.gz` ke bentuk aslinya |

## Proses dan pemantauan sistem

Pakai kelompok perintah ini saat server terasa lambat, RAM penuh, kapasitas disk menipis, atau ada proses yang macet.

> **Catatan:** Saat menghentikan proses, selalu coba `kill <pid>` (sinyal `SIGTERM` yang rapi) terlebih dahulu sebelum memakai `kill -9 <pid>` (`SIGKILL` yang memutus paksa proses).

| Perintah | Kegunaan |
| --- | --- |
| `ps aux` | Menampilkan daftar seluruh proses yang sedang berjalan |
| `ps aux \| grep <nama>` | Menyaring daftar proses berdasarkan nama program |
| `top` | Memantau CPU, RAM, dan proses aktif secara langsung (tekan `q` untuk keluar) |
| `htop` | Versi interaktif dari `top` yang lebih mudah dibaca (jika terpasang) |
| `kill <pid>` | Menghentikan proses secara rapi berdasarkan nomor PID |
| `kill -9 <pid>` | Menghentikan paksa proses yang tidak merespons `kill` biasa |
| `pkill -f "<pola>"` | Menghentikan proses berdasarkan pola nama perintah |
| `uptime` | Melihat lama server menyala dan rata-rata beban CPU (*load average*) |
| `free -h` | Memeriksa kapasitas RAM dan swap yang terpakai maupun tersisa |
| `df -h` | Memeriksa sisa kapasitas disk di seluruh partisi (*filesystem*) |
| `du -sh *` | Melihat total ukuran tiap file dan folder di direktori aktif |
| `sudo du -hx --max-depth=1 /var \| sort -hr \| head -n 10` | Menemukan 10 folder paling boros disk di dalam `/var` |
| `lsblk` | Menampilkan daftar perangkat penyimpanan dan partisi disk |
| `uname -a` | Melihat versi kernel Linux dan arsitektur sistem |

## Service dan log systemd

Pada distro modern seperti Debian, Ubuntu, Fedora, dan RHEL, layanan latar belakang diatur dengan `systemctl` dan lognya dibaca lewat `journalctl`.

| Perintah | Kegunaan |
| --- | --- |
| `systemctl status <service>` | Memeriksa status service aktif, gagal, beserta cuplikan log terakhir |
| `sudo systemctl start <service>` | Menjalankan service secara langsung |
| `sudo systemctl stop <service>` | Menghentikan service yang sedang berjalan |
| `sudo systemctl restart <service>` | Memulai ulang service (memutus koneksi singkat saat restart) |
| `sudo systemctl reload <service>` | Memuat ulang konfigurasi tanpa memutus proses service jika didukung |
| `sudo systemctl enable --now <service>` | Mengaktifkan service otomatis saat boot sekaligus menjalankannya |
| `systemctl list-units --type=service --state=running` | Melihat semua service yang sedang aktif berjalan |
| `journalctl -u <service> -n 50 --no-pager` | Membaca 50 baris log terakhir dari service tertentu |
| `journalctl -u <service> -f` | Memantau log service secara *real-time* |
| `journalctl -p err -b` | Menampilkan log level error sejak boot terakhir |

## Jaringan, port, dan transfer file

Perintah wajib untuk mengecek alamat IP, port yang terbuka, menguji koneksi HTTP/API, dan mengirim file antar server lewat SSH.

| Perintah | Kegunaan |
| --- | --- |
| `ip a` | Menampilkan alamat IP dan antarmuka jaringan aktif |
| `ip r` | Menampilkan tabel routing dan *default gateway* |
| `ss -tulnp` | Melihat seluruh port TCP dan UDP yang sedang terbuka (*listening*) |
| `ping -c 4 <host>` | Menguji keterjangkauan host dengan 4 paket ICMP |
| `curl -I <url>` | Mengambil header respons HTTP untuk cek status kode dan redirect |
| `curl -sSL <url> -o <file>` | Mengunduh file lewat HTTP/HTTPS dan mengikuti redirect |
| `curl -X POST -H "Content-Type: application/json" -d '{"k":"v"}' <url>` | Mengirim permintaan HTTP POST berisi payload JSON |
| `wget <url>` | Mengunduh file dari URL langsung ke direktori aktif |
| `dig +short <domain>` | Mengecek hasil resolusi DNS sebuah domain secara ringkas |
| `ssh <user>@<ip-server>` | Masuk ke terminal server jarak jauh melalui SSH |
| `scp <file> <user>@<ip-server>:<tujuan>` | Menyalin file ke server jarak jauh melalui SSH |
| `rsync -avz -e ssh <asal>/ <user>@<ip-server>:<tujuan>/` | Menyinkronkan folder ke server jarak jauh dengan kompresi SSH |

## User, grup, dan sudo

Berguna saat membuat akun baru di server, memberi akses `sudo`, dan memeriksa siapa saja yang baru login.

| Perintah | Kegunaan |
| --- | --- |
| `whoami` | Menampilkan nama user yang sedang aktif di sesi shell |
| `id` | Menampilkan UID, GID, dan daftar grup user aktif |
| `sudo -i` | Membuka sesi shell interaktif sebagai user `root` |
| `sudo !!` | Menjalankan ulang perintah terakhir dengan tambahan `sudo` di depannya |
| `sudo adduser <user>` | Membuat akun user baru beserta direktori home-nya (Debian/Ubuntu) |
| `sudo passwd <user>` | Mengatur atau mengganti kata sandi user |
| `sudo usermod -aG sudo <user>` | Menambahkan user ke grup `sudo` tanpa menghapus grup lamanya |
| `groups <user>` | Melihat daftar grup yang dimiliki suatu user |
| `last -n 10` | Menampilkan 10 riwayat login terakhir ke sistem |

## Pintasan keyboard dan riwayat terminal

Kombinasi tombol ini mempercepat pengetikan di terminal sehingga kamu tidak perlu bolak-balik menekan tombol panah atau mengetik ulang perintah panjang.

| Pintasan | Kegunaan |
| --- | --- |
| `Ctrl+C` | Membatalkan atau menghentikan proses yang sedang berjalan di terminal |
| `Ctrl+D` | Menutup sesi shell aktif (logout) atau mengirim sinyal *EOF* |
| `Ctrl+L` | Membersihkan layar terminal (setara perintah `clear`) |
| `Ctrl+A` | Memindahkan kursor ke awal baris perintah |
| `Ctrl+E` | Memindahkan kursor ke akhir baris perintah |
| `Ctrl+U` | Menghapus seluruh teks dari posisi kursor ke awal baris |
| `Ctrl+K` | Menghapus seluruh teks dari posisi kursor ke akhir baris |
| `Ctrl+W` | Menghapus satu kata tepat di sebelah kiri kursor |
| `Ctrl+R` | Mencari perintah yang pernah diketik dari riwayat (*reverse search*) |
| `!!` | Menjalankan ulang perintah terakhir persis seperti sebelumnya |
| `!$` | Mengambil argumen terakhir dari perintah sebelumnya |
| `history \| grep <kata>` | Mencari perintah lama di riwayat shell berdasarkan kata kunci |

## Panduan lanjutan di nixkom.id

Jika kamu ingin mendalami contoh praktik dan studi kasus dari perintah di atas, lanjutkan ke seri panduan Linux CLI:

- [Trik navigasi terminal dan kelola file cepat di server Linux](/posts/linux-cli-navigasi-file/)
- [Baca config, pipe, redirection, dan trik edit file di server](/posts/linux-cli-teks-pipe-redirection/)
- [Cek kesehatan server Linux: pantau CPU, RAM, dan disk](/posts/linux-cli-pantau-cpu-ram-disk/)
- [Kelola service dengan systemctl, lacak error di journalctl](/posts/linux-cli-service-systemd-log/)
- [Proses macet, port terbuka, dan troubleshooting jaringan](/posts/linux-cli-proses-jaringan-port/)
- [Manajemen paket, user, sudo, dan permission tanpa panik](/posts/linux-cli-paket-user-permission/)
