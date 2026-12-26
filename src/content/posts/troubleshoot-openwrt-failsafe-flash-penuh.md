---
title: "Troubleshooting OpenWrt Paling Sering: Failsafe Mode, Flash Penuh, dan Rollback Network"
date: 2026-12-26T10:25:00+07:00
categories:
  - Networking
  - Linux
tags:
  - openwrt
  - troubleshooting
  - failsafe
  - linux
  - networking
  - pemula
description: "Panduan penyelamatan OpenWrt saat terkunci dari router (Failsafe Mode + mount_root), penyimpanan Flash /overlay penuh, atau internet putus setelah edit UCI."
---

Momen paling menegangkan bagi pemula OpenWrt biasanya terjadi saat baru saja mengklik *Save & Apply* di pengaturan jaringan atau firewall—tiba-tiba halaman LuCI tidak bisa dibuka, SSH memutus koneksi, dan Wi-Fi ikut menghilang. Atau saat mencoba memasang paket baru, muncul error `No space left on device` padahal belum banyak menginstal aplikasi.

Kabar baiknya, hampir semua kejadian tersebut **bukan berarti routermu rusak (*brick*)**. OpenWrt memang dirancang dengan mekanisme penyelamatan bawaan agar kamu bisa memperbaiki satu file yang keliru atau kembali ke setelan bersih tanpa harus membongkar perangkat.

Setelah membaca panduan ini, kamu akan menguasai tiga penyelamatan paling krusial di OpenWrt: masuk **Failsafe Mode** beserta perintah wajib `mount_root`, mengatasi penyimpanan **Flash `/overlay` penuh**, serta mendiagnosa cepat penyebab internet putus setelah mengubah konfigurasi jaringan.

---

## 1. Analogi Sederhana: Failsafe Mode = Pintu Darurat Rumah dengan Ruang Arsip Terpisah

Bayangkan rumahmu punya sistem kunci pintar di pintu depan. Suatu hari kamu salah mengatur aturan kunci pintar itu, sehingga kamu sendiri terkunci di luar rumah. Untungnya, rumah tersebut punya **pintu darurat mekanis di samping** yang langsung menuju lobi kosong—bebas dari aturan kunci pintar yang sedang rusak.

Setelah masuk lewat pintu darurat, kamu membuka pintu ruang arsip untuk mengambil dan membetulkan buku pengaturan kunci pintar (atau merobek catatan salah tersebut dan kembali ke aturan awal pabrik), lalu keluar lewat pintu utama lagi.

Supaya lebih mudah dipetakan ke mekanisme penyimpanan dan penyelamatan OpenWrt:

- **Lobi polos di balik pintu darurat** sama seperti **Failsafe Mode di partisi SquashFS (*read-only*)** — OpenWrt menyala dengan konfigurasi darurat polos di IP `192.168.1.1` tanpa memuat pengaturanmu yang sedang rusak.
- **Membuka pintu ruang arsip** sama seperti perintah **`mount_root`** — memasang partisi tulis `/overlay` agar seluruh file `/etc/config/` milikmu muncul kembali dan bisa diedit.
- **Lapisan catatan tambahan di atas buku asli** sama seperti **`overlayfs`** — OpenWrt menyimpan *firmware* inti secara terkunci (*read-only* SquashFS), sedangkan semua perubahan konfigurasi dan paket tambahanmu ditulis di lapisan `/overlay` di atasnya.

> **Catatan penting (batas analogi):** Saat berada di *Failsafe Mode*, layanan pembagi IP otomatis (**DHCP**) sengaja dimatikan. Artinya, komputer atau laptopmu **tidak akan mendapat IP otomatis** dan wajib diatur ke IP statis seperti `192.168.1.2/24` sebelum bisa mengakses `192.168.1.1`.

---

## 2. Pohon Keputusan Troubleshooting OpenWrt

Gunakan diagram berikut untuk langsung menuju skenario penyelamatan yang sesuai dengan gejala routermu saat ini.

```mermaid
flowchart TD
    START["Router OpenWrt Bermasalah"] --> Q1{"Apakah bisa akses LuCI atau SSH ke router?"}
    Q1 -->|"Tidak bisa"| A1["Skenario 1: Masuk Failsafe Mode (IP Statis PC 192.168.1.2)"]
    Q1 -->|"Bisa"| Q2{"Muncul error No space left on device?"}
    Q2 -->|"Ya"| A2["Skenario 2: Cek df -h /overlay dan bersihkan paket di /overlay/upper"]
    Q2 -->|"Tidak"| Q3{"LAN normal tetapi tidak ada akses internet?"}
    Q3 -->|"Ya"| A3["Skenario 3: Uji ifstatus wan, ip route, ping 1.1.1.1, dan nslookup"]
    Q3 -->|"Tidak"| A4["Cek log sistem lengkap dengan logread -l 50"]
```

Tiga aturan cepat dari diagram di atas:

1. **Jangan langsung reset pabrik saat terkunci:** Lewat *Failsafe Mode* + `mount_root`, kamu sering kali cukup memperbaiki satu baris typo di `/etc/config/network` atau `/etc/config/firewall`.
2. **Bedakan masalah koneksi IP vs masalah DNS:** Jika `ping 1.1.1.1` sukses tetapi membuka website gagal, jalur internetmu sebenarnya hidup dan masalahnya hanya di DNS.
3. **Cek `/overlay`, bukan hanya `/`:** Ruang tulis sebenarnya yang menentukan bisa atau tidaknya kamu menyimpan konfigurasi dan memasang paket adalah `/overlay`.

---

## 3. Ringkasan Gejala, Penyebab, dan Tindakan Tercepat

| Gejala | Penyebab Paling Umum | Penyelamatan Tercepat |
| :--- | :--- | :--- |
| LuCI & SSH tidak bisa dihubungi setelah edit network/firewall | Salah IP LAN, *bridge* rusak, atau zona `lan` terblokir `fw4` | Masuk **Failsafe Mode** → `mount_root` → perbaiki `/etc/config/` (atau `firstboot`). |
| Gagal simpan config / gagal install paket (`No space left on device`) | Partisi tulis `/overlay` penuh oleh paket besar atau file log/cache di `/etc` atau `/root` | Cek `df -h /overlay` dan `du -sh /overlay/upper/*`, hapus paket tambahan tidak penting. |
| Terhubung ke Wi-Fi/LAN tetapi "No Internet" | Interface WAN gagal dapat IP/PPPoE, *default route* hilang, atau `dnsmasq`/DNS bermasalah | Cek berurutan: `ifstatus wan` → `ip route` → `ping -c 3 1.1.1.1` → `nslookup openwrt.org`. |

---

## 4. Praktik Penyelamatan Langkah demi Langkah

### Prasyarat

Sebelum mulai, pastikan kamu sudah menyiapkan:

- Kabel **Ethernet (LAN)** yang terhubung langsung antara komputer/laptop dan port **LAN 1** router (jangan mengandalkan Wi-Fi untuk proses penyelamatan).
- Terminal dengan klien `ssh`.

---

### Skenario 1: Terkunci dari Router (Masuk Failsafe Mode)

#### Langkah 1: Atur IP Statis di Komputer Kamu

Karena DHCP mati di *Failsafe Mode*, atur antarmuka kabel Ethernet di komputermu secara manual ke:

- **IP Address:** `192.168.1.2`
- **Subnet Mask / Prefix:** `255.255.255.0` (`/24`)
- **Gateway / DNS:** kosongkan saja

Di Linux dengan `iproute2` (ganti `<interface-lan>` dengan nama port Ethernet laptopmu, misal `enp0s3` atau `eth0`):

```bash
sudo ip addr flush dev <interface-lan>
sudo ip addr add 192.168.1.2/24 dev <interface-lan>
sudo ip link set <interface-lan> up
```

- `ip addr add 192.168.1.2/24`: memberi alamat satu jaringan dengan alamat darurat OpenWrt (`192.168.1.1`).

#### Langkah 2: Nyalakan Router ke Failsafe Mode

1. Cabut kabel listrik router, tunggu 5 detik, lalu pasang kembali.
2. Perhatikan lampu LED utama (*Power/System*): saat mulai berkedip normal, tekan tombol **Reset** atau **WPS** berulang-ulang (sekitar 2 kali per detik).
3. Jika berhasil masuk *Failsafe Mode*, lampu LED akan **berkedip sangat cepat** (sekitar 5–10 kali per detik).

**Cara verifikasi:** uji konektivitas ke `192.168.1.1`:

```bash
ping -c 3 192.168.1.1
```

Contoh output sukses:

```text
64 bytes from 192.168.1.1: icmp_seq=1 ttl=64 time=0.612 ms
```

#### Langkah 3: Masuk SSH dan WAJIB Jalankan `mount_root`

Hubungkan SSH tanpa password (pada *Failsafe Mode*, autentikasi dinonaktifkan):

```bash
ssh root@192.168.1.1
```

Begitu masuk prompt `root@(none):/#`, segera jalankan:

```bash
mount_root
```

- `mount_root`: memasang partisi tulis `/overlay` agar seluruh file `/etc/config/` milikmu bisa dibaca dan diperbaiki.

**Cara verifikasi:** kamu akan melihat file konfigurasi aslimu muncul di `/etc/config/`:

```bash
ls /etc/config
```

Contoh output sukses:

```text
dhcp      dropbear  firewall  luci      network   system    wireless
```

#### Langkah 4: Perbaiki Satu File atau Reset Pabrik

- **Opsi A (Perbaiki konfigurasi yang salah — paling disarankan):** misalnya kamu lupa password root atau salah set IP LAN:

```bash
uci set network.lan.ipaddr='192.168.1.1'
uci commit network
reboot -f
```

- **Opsi B (Reset bersih ke setelan awal OpenWrt):**

> **Peringatan sebelum reset pabrik:** Perintah `firstboot` (atau `factoryreset` pada OpenWrt terbaru yang menggantikan `jffs2reset`) akan **menghapus seluruh konfigurasi dan paket tambahan** yang kamu pasang di `/overlay`. Pastikan kamu sudah menyimpan *backup* konfigurasi jika masih membutuhkannya.

```bash
firstboot -y && reboot -f
```

Setelah router menyala normal kembali, jangan lupa kembalikan pengaturan jaringan kabel di laptopmu dari IP statis ke **DHCP (Otomatis)**!

---

### Skenario 2: Mengatasi Flash Penuh (`No space left on device`)

Jika perintah `apk`, `opkg`, atau penyimpanan LuCI gagal karena ruang habis, masuk lewat SSH normal lalu jalankan pengecekan ini:

#### Langkah 1: Cek Kapasitas `/overlay` dan Cari Penyebab Penuh

```bash
df -h /overlay
du -sh /overlay/upper/* 2>/dev/null | sort -h
```

- `df -h /overlay`: memastikan apakah partisi tulis benar-benar 100% penuh.
- `du -sh /overlay/upper/*`: mengurutkan folder di lapisan tulis dari yang paling kecil ke paling besar sehingga pelaku utama langsung terlihat.

**Cara verifikasi:** kamu akan melihat direktori mana (biasanya `/overlay/upper/usr` dari paket tambahan, atau file log/cache nyasar di `/overlay/upper/root` atau `/overlay/upper/etc`) yang memakan megabyte terbanyak. Contoh output:

```text
12.0K   /overlay/upper/etc
1.8M    /overlay/upper/root
11.4M   /overlay/upper/usr
```

#### Langkah 2: Hapus File Sampah atau Paket Tambahan yang Tidak Dipakai

Jika ada file unduhan atau arsip backup yang keliru tersimpan di `/root` (bukan `/tmp`), hapus file tersebut. Jika yang penuh adalah paket tambahan, copot paket berat yang tidak kamu pakai:

Untuk **OpenWrt 25.12+** (`apk`):

```bash
apk del <nama-paket>
```

Untuk **OpenWrt 24.10 ke bawah** (`opkg`):

```bash
opkg remove --autoremove <nama-paket>
```

**Cara verifikasi:** cek kembali sisa ruang dengan `df -h /overlay` dan pastikan persentase `Use%` sudah turun di bawah 85%.

---

### Skenario 3: LAN Hidup tetapi Internet Putus Setelah Edit Network

Jalankan empat perintah *read-only* ini secara berurutan di SSH router untuk menemukan titik putusnya dalam 30 detik:

```bash
ifstatus wan | grep -E '"up"|"address"|"nexthop"|"dns-server"'
ip route show default
ping -c 3 1.1.1.1
nslookup openwrt.org
```

- `ifstatus wan`: mengecek apakah interface WAN berstatus `"up": true` dan sudah mendapat alamat IP dari modem/ISP.
- `ip route show default`: memastikan router punya *default gateway* untuk keluar ke internet.
- `ping -c 3 1.1.1.1`: menguji koneksi internet murni lewat IP (tanpa DNS).
- `nslookup openwrt.org`: menguji apakah resolusi nama domain (DNS) berjalan normal.

**Cara membaca hasilnya:**
- Jika `ifstatus wan` bernilai `"up": false`: cek kabel WAN, pengaturan PPPoE/VLAN ISP, lalu baca log dengan `logread -l 30`.
- Jika `ping 1.1.1.1` berhasil tetapi `nslookup openwrt.org` gagal: koneksi internetmu sehat, cek pengaturan DNS di `/etc/config/dhcp` atau `/etc/config/network`.

---

## 5. Jebakan Umum & Troubleshooting

### 1. Lupa Menjalankan `mount_root` di Failsafe Mode
- **Gejala:** Kamu sudah masuk SSH *Failsafe Mode*, mengedit `/etc/config/network`, lalu `reboot`, tetapi setelah menyala normal perubahanmu hilang begitu saja.
- **Solusi:** Tanpa `mount_root`, kamu hanya mengedit sistem file sementara di RAM, bukan partisi Flash `/overlay`. Selalu jalankan `mount_root` tepat setelah berhasil login SSH di *Failsafe Mode*.

### 2. Menghapus File Bawaan Firmware tetapi Ruang Flash Malah Berkurang
- **Gejala:** Saat `/overlay` penuh, kamu mencoba menjalankan `rm` pada file paket bawaan *image* di `/usr/bin`, tetapi `df -h /overlay` justru makin penuh.
- **Solusi:** File bawaan berada di partisi **SquashFS (*read-only*)** yang tidak bisa dihapus fisik. Menjalankan `rm` hanya membuat penanda penghapusan (*whiteout*) kecil di `/overlay`. Yang bisa membebaskan ruang hanyalah menghapus file atau paket yang **kamu tambahkan sendiri** di `/overlay/upper/`. Jika benar-benar butuh membuang paket bawaan, bangun *custom image* lewat *OpenWrt Firmware Selector*.

### 3. Lupa Mengembalikan IP Laptop ke DHCP Setelah Selesai Failsafe
- **Gejala:** Router sudah menyala normal, HP bisa internetan via Wi-Fi, tetapi laptop yang tadi dipakai menyelamatkan router tidak bisa browsing.
- **Solusi:** Kembalikan pengaturan Ethernet laptopmu dari IP statis `192.168.1.2` ke mode **DHCP / Automatic**.

---

## 6. Ringkasan & Referensi

Simpan poin penyelamatan inti ini sebelum melakukan eksperimen lanjutan di OpenWrt:

- [ ] Selalu buat cadangan konfigurasi (`sysupgrade -b /tmp/backup.tar.gz`) dan salin ke laptop sebelum mengubah firewall atau jaringan.
- [ ] Ingat urutan emas **Failsafe Mode**: IP statis PC `192.168.1.2/24` → kabel LAN → tombol Reset/WPS saat LED berkedip → `ssh root@192.168.1.1` → **`mount_root`** → perbaiki config atau `firstboot`.
- [ ] Saat Flash penuh, periksa `/overlay/upper/` — hanya penghapusan file/paket tambahan yang membebaskan ruang.
- [ ] Gunakan uji berlapis (`ifstatus wan` → `ip route` → `ping 1.1.1.1` → `nslookup`) untuk memisahkan masalah WAN vs DNS.

**Bacaan terkait di nixkom.id:**
- [Mengenal OpenWrt untuk Pemula: Cara Kerja, Hardware, LuCI, UCI, dan `fw4`](/posts/mengenal-openwrt-pemula-router-linux/)
- [Mengatasi Ping Melonjak & Bufferbloat di OpenWrt dengan SQM QoS (CAKE)](/posts/openwrt-sqm-cake-atasi-bufferbloat/)
- [Cheatsheet OpenWrt](/cheatsheet/openwrt/)
- [Troubleshoot Disk Penuh (`No space left on device`) di Linux](/posts/troubleshoot-disk-penuh-no-space/)

**Referensi resmi:**
- [OpenWrt Wiki — Failsafe Mode, Factory Reset, and Recovery Mode](https://openwrt.org/docs/guide-user/troubleshooting/failsafe_and_factory_reset)
- [OpenWrt Wiki — Managing Storage & OverlayFS](https://openwrt.org/docs/guide-user/additional-software/extroot_configuration)
