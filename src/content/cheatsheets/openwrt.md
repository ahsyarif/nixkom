---
title: "OpenWrt"
date: 2026-12-26T10:30:00+07:00
tags: ["openwrt", "router", "uci", "networking", "linux", "cheatsheet"]
description: "Cheatsheet perintah OpenWrt paling sering dipakai: UCI, manajemen paket apk & opkg, jaringan, Wi-Fi, firewall fw4/nftables, logread, backup, dan failsafe."
placeholder: "Contoh: uci, apk, opkg, firewall, nft, wifi, logread, backup, failsafe..."
order: 7
---

Kumpulan perintah OpenWrt berikut siap kamu salin langsung saat mengelola router lewat SSH (`ssh root@192.168.1.1`), mencakup **OpenWrt 25.12+** (memakai `apk`) maupun **OpenWrt 24.10** (memakai `opkg`). Ganti bagian di dalam tanda kurung sudut seperti `<paket>`, `<service>`, atau `<interface>` dengan nilai dari routermu.

## Informasi sistem, RAM, dan penyimpanan Flash (`/overlay`)

Periksa versi rilis, arsitektur perangkat, penggunaan RAM, dan sisa kapasitas tulis `/overlay` sebelum memasang paket baru.

| Perintah | Kegunaan |
| --- | --- |
| `cat /etc/openwrt_release` | Melihat versi rilis OpenWrt, target perangkat, dan arsitektur CPU |
| `ubus call system board` | Menampilkan informasi model perangkat, kernel, dan rilis dalam format JSON |
| `df -h /overlay` | Mengecek sisa ruang penyimpanan Flash tulis (`/overlay`) |
| `du -sh /overlay/upper/* 2>/dev/null \| sort -h` | Mencari folder paling besar di partisi tulis `/overlay` saat Flash hampir penuh |
| `free -h` | Menampilkan total, terpakai, dan sisa RAM (*memory*) router |
| `uptime` | Melihat lama router menyala dan beban rata-rata (*load average*) |
| `top` | Memantau pemakaian CPU (`sirq` saat SQM) dan RAM secara *real-time* |

## Konfigurasi UCI (`/etc/config/`)

UCI (*Unified Configuration Interface*) adalah antarmuka terpusat untuk membaca dan mengubah konfigurasi di `/etc/config/` (`network`, `dhcp`, `firewall`, `wireless`, `sqm`, `system`).

| Perintah | Kegunaan |
| --- | --- |
| `uci show` | Menampilkan seluruh konfigurasi aktif di semua file `/etc/config/` |
| `uci show network` | Menampilkan seluruh konfigurasi interface jaringan dan bridge |
| `uci show network.lan` | Menampilkan detail konfigurasi interface `lan` saja |
| `uci get network.lan.ipaddr` | Mengambil satu nilai opsi tertentu (misal alamat IP LAN router) |
| `uci set network.lan.ipaddr='192.168.10.1'` | Mengubah nilai opsi di memori (belum disimpan permanen sebelum `commit`) |
| `uci add_list dhcp.@dnsmasq[0].server='1.1.1.1'` | Menambahkan item baru ke opsi bertipe daftar (*list*) |
| `uci delete <config>.<section>.<option>` | Menghapus satu opsi dari konfigurasi |
| `uci changes` | Memeriksa daftar perubahan UCI yang belum di-commit |
| `uci revert <config>` | Membatalkan perubahan UCI yang belum di-commit pada satu file config |
| `uci commit <config>` | Menyimpan perubahan UCI secara permanen ke `/etc/config/<config>` |
| `reload_config` | Menerapkan konfigurasi UCI yang sudah di-commit ke layanan terkait |

## Manajemen paket: `apk` (OpenWrt 25.12+)

Mulai OpenWrt 25.12, manajer paket resmi beralih dari `opkg` ke `apk`.

| Perintah | Kegunaan |
| --- | --- |
| `apk update` | Memperbarui indeks daftar paket dari repositori OpenWrt |
| `apk search <kata-kunci>` | Mencari nama paket yang tersedia di repositori |
| `apk add <paket>` | Memasang paket baru beserta dependensinya (misal `apk add luci-app-sqm`) |
| `apk del <paket>` | Menghapus paket yang sudah terpasang untuk membebaskan Flash |
| `apk list --installed` | Menampilkan daftar seluruh paket yang terpasang di router |
| `apk info <paket>` | Melihat deskripsi, ukuran, dan detail sebuah paket |
| `apk upgrade` | Memperbarui paket terpasang *(gunakan hati-hati; upgrade rilis utama tetap pakai `sysupgrade`)* |

## Manajemen paket: `opkg` (OpenWrt 24.10 dan sebelumnya)

Gunakan perintah `opkg` jika routermu masih menjalankan OpenWrt 24.10 atau versi sebelumnya.

| Perintah | Kegunaan |
| --- | --- |
| `opkg update` | Memperbarui indeks daftar paket dari repositori |
| `opkg find "*<kata-kunci>*"` | Mencari paket berdasarkan pola nama |
| `opkg install <paket>` | Memasang paket baru beserta dependensinya |
| `opkg remove --autoremove <paket>` | Menghapus paket beserta dependensi yang tidak lagi dibutuhkan |
| `opkg list-installed` | Menampilkan seluruh paket yang sedang terpasang |
| `opkg info <paket>` | Menampilkan ukuran dan informasi detail sebuah paket |

## Diagnostik jaringan, interface, DHCP, dan Wi-Fi

Periksa status WAN, tabel routing, klien DHCP aktif, hingga kualitas koneksi Wi-Fi langsung dari terminal.

| Perintah | Kegunaan |
| --- | --- |
| `ifstatus wan` | Melihat status lengkap interface WAN (IP, gateway, DNS, uptime) |
| `ifup wan && ifdown wan` | Mematikan atau menyalakan ulang satu interface jaringan tertentu |
| `ip -br addr` | Menampilkan ringkasan semua interface dan alamat IP-nya |
| `ip route` | Menampilkan tabel routing termasuk *default gateway* |
| `cat /tmp/dhcp.leases` | Melihat daftar perangkat (IP, MAC, hostname) yang mendapat IP DHCP aktif |
| `ip neigh` | Menampilkan tabel ARP/tetangga jaringan pada LAN |
| `ping -c 4 1.1.1.1` | Menguji konektivitas internet murni lewat IP tanpa DNS |
| `nslookup openwrt.org` | Menguji apakah resolusi DNS dari router berjalan normal |
| `iw dev` | Menampilkan daftar interface Wi-Fi, channel, dan mode radio |
| `iw dev <wlan0> station dump` | Melihat daftar klien Wi-Fi terhubung lengkap dengan kekuatan sinyal (*dBm*) |
| `wifi reload` | Memuat ulang konfigurasi radio dan SSID Wi-Fi tanpa reboot |

## Firewall4 (`fw4` / `nftables`) dan SQM QoS

Periksa aturan firewall modern berbasis `nftables` dan verifikasi antrean SQM CAKE.

| Perintah | Kegunaan |
| --- | --- |
| `fw4 check` | Memeriksa validitas syntax konfigurasi `/etc/config/firewall` tanpa menerapkan |
| `fw4 reload` | Memuat ulang aturan firewall4 setelah perubahan UCI |
| `fw4 print` | Menampilkan hasil kompilasi ruleset `nftables` dari konfigurasi UCI |
| `nft list ruleset` | Menampilkan seluruh aturan `nftables` yang sedang aktif di kernel |
| `tc -s qdisc show` | Memeriksa apakah antrean SQM (`cake` / `fq_codel`) aktif beserta statistik drop |
| `/etc/init.d/sqm restart` | Memulai ulang layanan SQM QoS setelah mengubah batas bandwidth |

## Layanan (`/etc/init.d/`), log sistem, dan `ubus`

Kelola daemon latar belakang (`network`, `dnsmasq`, `firewall`, `dropbear`, `uhttpd`) dan baca log kejadian terbaru.

| Perintah | Kegunaan |
| --- | --- |
| `/etc/init.d/<service> restart` | Memulai ulang layanan tertentu (misal `network`, `dnsmasq`, `uhttpd`) |
| `/etc/init.d/<service> reload` | Memuat ulang konfigurasi layanan tanpa memutus penuh prosesnya |
| `/etc/init.d/<service> enable` | Mengaktifkan layanan agar otomatis berjalan saat router boot |
| `/etc/init.d/<service> disable` | Menonaktifkan layanan agar tidak otomatis berjalan saat boot |
| `logread -l 40` | Menampilkan 40 baris log sistem terakhir dari *ring buffer* |
| `logread -f` | Memantau log sistem secara *real-time* (tekan `Ctrl+C` untuk berhenti) |
| `dmesg \| tail -n 30` | Melihat 30 pesan kernel terbaru (berguna cek USB, driver, atau port Ethernet) |

## Backup, sysupgrade, Failsafe Mode, dan reset pabrik

Cadangkan konfigurasi ke laptop sebelum eksperimen, dan gunakan perintah penyelamatan saat terkunci dari router.

> **Peringatan:** Folder `/tmp/` berada di RAM dan akan terhapus saat router di-restart. Selalu salin file backup dari `/tmp/` ke komputermu, dan pastikan sudah punya cadangan sebelum menjalankan `firstboot` atau `factoryreset`.

| Perintah | Kegunaan |
| --- | --- |
| `sysupgrade -b /tmp/openwrt-backup.tar.gz` | Membuat arsip backup seluruh konfigurasi OpenWrt di `/tmp/` |
| `scp -O root@192.168.1.1:/tmp/openwrt-backup.tar.gz .` | Menyalin file backup dari router ke komputer lokal (jalankan dari PC kamu) |
| `sysupgrade -r /tmp/openwrt-backup.tar.gz` | Memulihkan konfigurasi dari arsip backup `.tar.gz` |
| `sysupgrade -v /tmp/<firmware-sysupgrade.bin>` | Memperbarui firmware OpenWrt sambil mempertahankan konfigurasi |
| `mount_root` | Perintah WAJIB di **Failsafe Mode** untuk memasang partisi tulis `/overlay` agar `/etc/config/` bisa diedit |
| `passwd` | Mengatur ulang password `root` (bisa dijalankan di Failsafe Mode setelah `mount_root`) |
| `firstboot -y && reboot -f` | Mengembalikan OpenWrt ke setelan pabrik bersih dengan menghapus isi `/overlay` |
| `factoryreset && reboot` | Perintah reset partisi `/overlay` pada rilis OpenWrt terbaru (pengganti `jffs2reset`) |
