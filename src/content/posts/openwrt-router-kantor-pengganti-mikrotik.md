---
title: "Setup Router Kantor dengan OpenWrt: Pengganti MikroTik untuk Dual-WAN, VLAN, SQM, dan WireGuard"
date: 2026-12-26T10:50:00+07:00
categories:
  - Networking
  - Linux
  - Security
tags:
  - openwrt
  - mikrotik
  - vlan
  - mwan3
  - wireguard
  - sqm
  - networking
  - pemula
description: "Panduan setup router kantor dengan OpenWrt pengganti MikroTik: Dual-WAN failover mwan3, VLAN Staff/Guest/IoT, firewall fw4, SQM CAKE, dan WireGuard."
---

Di banyak kantor kecil hingga menengah (sekitar 10–150 karyawan), masalah jaringan yang muncul hampir selalu serupa: koneksi ISP utama mendadak putus saat *meeting*, perangkat tamu satu jaringan dengan NAS/server kantor, unggahan file besar bikin panggilan Zoom patah-patah, dan karyawan WFH butuh akses aman ke aplikasi internal tanpa membuka *port* ke internet publik.

Selama ini, **MikroTik RouterOS** menjadi pilihan populer untuk membereskan semua itu. Namun, seperti yang sudah kita bahas di [MikroTik RouterOS vs OpenWrt](/posts/mikrotik-routeros-vs-openwrt-pemula/), seluruh skenario kantor tersebut dapat dibangun ulang secara bersih memakai **OpenWrt** tanpa batas lisensi.

Setelah mengikuti panduan ini sampai selesai, kamu akan memiliki cetak biru konfigurasi router kantor lengkap di OpenWrt: **Dual-WAN *failover*** (`mwan3`), **VLAN Staff/Guest/IoT** berbasis *DSA*, **firewall `fw4`/`nftables`**, **QoS anti-*lag*** (**SQM CAKE**), **filter DNS**, dan **VPN WireGuard** untuk akses WFH.

---

## 1. Konsep Inti dengan Analogi: Sistem Keamanan Gedung Perkantoran

Bayangkan jaringan kantormu seperti sebuah **gedung perkantoran 3 lantai** yang dikelola dari satu pos pengamanan di lobi utama (*router OpenWrt*).

Supaya mudah dipetakan ke dunia teknis:

- **Dua gerbang masuk gedung dari jalan raya** sama seperti **Dual-WAN dengan `mwan3`** — jika gerbang utama (ISP 1) macet atau ditutup, petugas otomatis mengalihkan lalu lintas keluar melalui gerbang cadangan (ISP 2).
- **Tiga lantai dengan kartu akses berbeda** sama seperti **VLAN 10 (`staff`), VLAN 20 (`guest`), dan VLAN 30 (`iot`) beserta firewall `fw4`** — kartu akses tamu hanya bisa ke lobi internet, tidak bisa naik ke lantai server karyawan.
- **Petugas pengatur antrean lift lobi** sama seperti **SQM CAKE** — mencegah satu rombongan kargo besar (*upload/download* raksasa) menahan lift karyawan yang hanya butuh naik cepat (*Zoom*, *VoIP*, *DNS*).
- **Terowongan kurir terenkripsi untuk karyawan luar kota** sama seperti **WireGuard VPN (`wg0`)** — memberi jalur masuk privat yang aman agar staf WFH bisa mengakses dokumen kantor tanpa membuka pintu gedung ke publik.

> **Catatan penting (batas analogi):** Berbeda dengan kartu akses fisik yang benar-benar terpisah secara ruangan, paket data dari ketiga VLAN tersebut tetap berbagi kabel *trunk* fisik yang sama (`lan3`) menuju *Access Point* (AP) atau *managed switch*. Pemisahannya ditegakkan lewat *VLAN tag* (`802.1Q`) dan aturan zona di `fw4`.

---

## 2. Topologi Jaringan Kantor OpenWrt

Diagram berikut memperlihatkan bagaimana dua ISP, koneksi WFH, *router* OpenWrt, dan ketiga segmen VLAN kantor saling terhubung dalam satu arsitektur rapi.

```mermaid
flowchart LR
    ISP1["ISP 1 Utama (wan)"] --> R["Router OpenWrt (mwan3 + SQM + fw4)"]
    ISP2["ISP 2 Backup (wanb / lan4)"] --> R
    WFH["Laptop WFH (WireGuard wg0)"] -->|"UDP 51820"| R
    R -->|"lan1, lan2 (Untagged)"| V10["VLAN 10 Staff (192.168.10.0/24)"]
    R -->|"lan3 (Trunk Tagged)"| AP["AP / Managed Switch"]
    AP --> V10
    AP --> V20["VLAN 20 Guest (192.168.20.0/24)"]
    AP --> V30["VLAN 30 IoT dan Printer (192.168.30.0/24)"]
```

Tiga poin penting dari topologi di atas:

1. **Port `lan4` dialihfungsikan menjadi `wanb`:** Pada router 5-port standar (`wan`, `lan1`–`lan4`), satu port LAN kita ubah menjadi jalur ISP cadangan agar *failover* berjalan otomatis.
2. **Pemisahan fisik dan *trunk*:** `lan1` dan `lan2` langsung melayani komputer/switch staf (`VLAN 10` *untagged*), sedangkan `lan3` mengirim ketiga VLAN secara *tagged* ke AP Wi-Fi atau *managed switch* yang mendukung VLAN.
3. **Akses VPN langsung masuk ke zona terpisah:** Laptop WFH terhubung ke interface `wg0` (`10.200.0.1/24`), lalu `fw4` hanya mengizinkan akses menuju jaringan `staff` dan internet.

---

## 3. Pemetaan 6 Use Case Kantor: RouterOS → OpenWrt

Tabel ini merangkum 6 kebutuhan paling umum di kantor beserta padanan paket dan file konfigurasi UCI (*Unified Configuration Interface*) di OpenWrt:

| Kebutuhan Kantor (Use Case) | Di MikroTik RouterOS | Di OpenWrt | File / Paket Utama |
| :--- | :--- | :--- | :--- |
| **Dual-WAN Failover / Load Balancing** | Recursive Route / Netwatch / PCC | `mwan3` (`luci-app-mwan3`) | `/etc/config/mwan3` |
| **Segmentasi Staff, Guest & IoT** | Bridge VLAN Filtering | **DSA** (*Distributed Switch Architecture*) + `dnsmasq` | `/etc/config/network`, `/etc/config/dhcp` |
| **Anti-Lag Zoom & Manajemen Bandwidth** | Simple Queues / Queue Tree (PCQ) | **SQM CAKE** (`luci-app-sqm`) | `/etc/config/sqm` |
| **VPN Karyawan WFH** | WireGuard / L2TP / OpenVPN | **WireGuard** (`wg0`) | `/etc/config/network`, `wireguard-tools` |
| **Blokir Iklan & Paksa DNS** | DNS Static + DST-NAT port 53 | `adblock` (`luci-app-adblock`) + *DNAT redirect* | `/etc/config/firewall` |
| **Hardening Firewall & Akses Satu Arah** | Firewall Filter, NAT, Address Lists | **Firewall4 (`fw4` / `nftables`)** | `/etc/config/firewall` |

---

## 4. Praktik: Re-implementasi Konfigurasi Kantor di OpenWrt

Di contoh ini kita menggunakan tata letak router 5-port (`wan`, `lan1`, `lan2`, `lan3`, `lan4`) dengan **OpenWrt 25.12+** (memakai `apk`), dan catatan padanan **`opkg`** untuk **OpenWrt 24.10**.

### Prasyarat

Sebelum mulai, pastikan kamu sudah menyiapkan:

- Router dengan OpenWrt (minimal **128–256 MB RAM** dan ruang tulis `/overlay` yang lega) serta 5 port Ethernet (`wan`, `lan1`–`lan4`).
- Kabel LAN dari komputermu terhubung ke port **`lan1`** dan akses terminal **SSH** (`ssh root@192.168.1.1`).
- *Access Point* (AP) atau *managed switch* yang mendukung **VLAN 802.1Q** jika ingin menyebarkan Wi-Fi `staff`, `guest`, dan `iot` lewat port *trunk* `lan3`.
- Koneksi internet aktif di port `wan` untuk mengunduh paket.

> **Peringatan penting sebelum mengubah konfigurasi:**
> 1. Buat **backup penuh** terlebih dahulu sebelum mengedit `/etc/config/network` dan `/etc/config/firewall`: jalankan `sysupgrade -b /tmp/backup-kantor.tar.gz` di router, lalu salin ke laptop dengan `scp -O root@192.168.1.1:/tmp/backup-kantor.tar.gz ~/backup-kantor.tar.gz`.
> 2. Karena konfigurasi ini memindahkan IP LAN bawaan (`192.168.1.1`) ke **VLAN 10 `staff` (`192.168.10.1`)**, sesi SSH aktifmu akan **terputus** saat `reload_config` dijalankan. Setelah itu, perbarui DHCP laptop di port `lan1`/`lan2` dan sambungkan ulang ke `ssh root@192.168.10.1`. Jika terjadi salah ketik dan kamu terkunci, ikuti prosedur darurat di [Troubleshooting OpenWrt: Failsafe Mode dan Flash Penuh](/posts/troubleshoot-openwrt-failsafe-flash-penuh/).

### Langkah 1: Pasang Paket Pendukung dan Buat Kunci WireGuard

Masuk ke SSH router (`ssh root@192.168.1.1`), lalu cek ruang tersisa di `/overlay` dan pasang paket yang dibutuhkan.

Untuk **OpenWrt 25.12+** (`apk`):

```bash
df -h /overlay
apk update
apk add luci-app-mwan3 luci-app-sqm luci-proto-wireguard wireguard-tools luci-app-adblock
```

*(Untuk **OpenWrt 24.10 ke bawah**, ganti perintahnya menjadi `opkg update && opkg install luci-app-mwan3 luci-app-sqm luci-proto-wireguard wireguard-tools luci-app-adblock`.)*

- `luci-app-mwan3`: mengatur *failover* atau *load balancing* dua ISP otomatis.
- `luci-app-sqm`: memasang QoS anti-*bufferbloat* **CAKE**.
- `luci-proto-wireguard` dan `wireguard-tools`: dukungan protokol VPN WireGuard beserta perintah `wg`.
- `luci-app-adblock`: pemblokiran iklan dan domain pelacak di level DNS router.

Selanjutnya, buat pasangan kunci *private* dan *public* untuk interface WireGuard router:

```bash
wg genkey | tee /tmp/router.key | wg pubkey > /tmp/router.pub
chmod 600 /tmp/router.key
cat /tmp/router.key
cat /tmp/router.pub
```

- `wg genkey`: membuat kunci rahasia (*private key*) WireGuard.
- `chmod 600`: mengunci izin file agar hanya `root` yang dapat membacanya.
- Catat nilai `router.key` (dipakai pada Langkah 2) dan `router.pub` (diberikan ke konfigurasi laptop WFH). Setelah selesai dipindahkan ke konfigurasi, hapus file sementara di `/tmp/router.key`.

**Cara verifikasi:** pastikan paket berhasil terpasang tanpa error ruang habis dan perintah `wg --help` menampilkan daftar subperintah WireGuard. Contoh output sukses (ringkas):

```text
Usage: wg <cmd> [<args>]
Available subcommands:
  show: Shows the current configuration and device information
  genkey: Generates a new private key and writes it to stdout
```

### Langkah 2: Konfigurasi Dual-WAN, DSA VLAN, dan WireGuard (`/etc/config/network`)

Buka `/etc/config/network` menggunakan editor (`vi /etc/config/network`). **Ganti** bagian default `br-lan` dan `interface 'lan'` dengan blok VLAN `staff`, `guest`, dan `iot` di bawah ini agar tidak terjadi konflik perangkat `br-lan`. Pertahankan bagian `interface 'loopback'` dan `config globals 'globals'` yang sudah ada.

```text
config device
	option name 'br-lan'
	option type 'bridge'
	list ports 'lan1'
	list ports 'lan2'
	list ports 'lan3'

# VLAN 10: Staff (untagged pada lan1 & lan2, tagged pada trunk lan3)
config bridge-vlan
	option device 'br-lan'
	option vlan '10'
	list ports 'lan1:u*'
	list ports 'lan2:u*'
	list ports 'lan3:t'

# VLAN 20: Guest Wi-Fi (tagged pada trunk lan3)
config bridge-vlan
	option device 'br-lan'
	option vlan '20'
	list ports 'lan3:t'

# VLAN 30: IoT / Printer / CCTV (tagged pada trunk lan3)
config bridge-vlan
	option device 'br-lan'
	option vlan '30'
	list ports 'lan3:t'

config interface 'staff'
	option device 'br-lan.10'
	option proto 'static'
	option ipaddr '192.168.10.1'
	option netmask '255.255.255.0'

config interface 'guest'
	option device 'br-lan.20'
	option proto 'static'
	option ipaddr '192.168.20.1'
	option netmask '255.255.255.0'

config interface 'iot'
	option device 'br-lan.30'
	option proto 'static'
	option ipaddr '192.168.30.1'
	option netmask '255.255.255.0'

# ISP 1 Utama (ganti proto ke 'pppoe' + username/password bila ISP memakai PPPoE)
config interface 'wan'
	option device 'wan'
	option proto 'dhcp'
	option metric '10'

# ISP 2 Cadangan pada port lan4
config interface 'wanb'
	option device 'lan4'
	option proto 'dhcp'
	option metric '20'

# VPN WFH (WireGuard)
config interface 'wg0'
	option proto 'wireguard'
	option private_key '<ROUTER_WG_PRIVATE_KEY>'
	option listen_port '51820'
	list addresses '10.200.0.1/24'

config wireguard_wg0
	option description 'WFH-Laptop-1'
	option public_key '<CLIENT_WG_PUBLIC_KEY>'
	list allowed_ips '10.200.0.2/32'
```

- `lan1:u*`: port *untagged* (`u`) sekaligus menjadi VLAN bawaan (*PVID*, ditandai `*`) sehingga laptop biasa yang dicolok ke `lan1`/`lan2` langsung masuk ke VLAN 10 `staff`.
- `lan3:t`: port *tagged* (`t`) untuk mengalirkan ketiga VLAN sekaligus ke AP atau *managed switch*.
- `option metric '10'` dan `'20'`: **wajib berbeda** pada kedua WAN agar `mwan3` punya tabel *routing* terpisah tanpa saling menimpa.
- Ganti `<ROUTER_WG_PRIVATE_KEY>` dengan isi `router.key` dari Langkah 1, dan `<CLIENT_WG_PUBLIC_KEY>` dengan *public key* yang dibuat pada aplikasi WireGuard di laptop WFH.

### Langkah 3: Atur Pool DHCP per VLAN (`/etc/config/dhcp`)

Tambahkan tiga blok pembagi IP otomatis di `/etc/config/dhcp` (hapus atau sesuaikan blok `config dhcp 'lan'` lama agar serasi dengan nama interface baru):

```text
config dhcp 'staff'
	option interface 'staff'
	option start '50'
	option limit '150'
	option leasetime '12h'

config dhcp 'guest'
	option interface 'guest'
	option start '50'
	option limit '150'
	option leasetime '2h'

config dhcp 'iot'
	option interface 'iot'
	option start '50'
	option limit '100'
	option leasetime '24h'
```

- `leasetime '2h'` pada `guest`: memastikan IP perangkat tamu yang hanya singgah sebentar cepat didaur ulang agar *pool* tidak cepat habis.
- `start '50'` dan `limit '150'`: menyisakan IP `.2` sampai `.49` untuk IP statis server internal, NAS, printer, atau AP kantor.

### Langkah 4: Atur Isolasi Firewall `fw4`, VPN, dan Paksa DNS (`/etc/config/firewall`)

Sesuaikan `/etc/config/firewall` agar aturan aksesnya mengikuti prinsip *least privilege* (hak akses minimal):
- **`staff`**: bebas internet, boleh mengakses `iot` (misal mencetak ke printer kantor) satu arah, dan boleh mengelola router.
- **`guest` & `iot`**: hanya boleh ke internet (`wan`), **diblokir** dari `staff`, **diblokir** saling akses, dan **diblokir dari SSH/LuCI router** (`input 'REJECT'`, kecuali port DHCP & DNS).
- **`vpn` (`wg0`)**: boleh mengakses jaringan `staff` (aplikasi internal/NAS) dan `wan`.
- **`wan`**: wajib mencakup kedua interface (`wan` dan `wanb`).

```text
config zone
	option name 'staff'
	list network 'staff'
	option input 'ACCEPT'
	option output 'ACCEPT'
	option forward 'ACCEPT'

config zone
	option name 'guest'
	list network 'guest'
	option input 'REJECT'
	option output 'ACCEPT'
	option forward 'REJECT'

config zone
	option name 'iot'
	list network 'iot'
	option input 'REJECT'
	option output 'ACCEPT'
	option forward 'REJECT'

config zone
	option name 'vpn'
	list network 'wg0'
	option input 'ACCEPT'
	option output 'ACCEPT'
	option forward 'REJECT'

config zone
	option name 'wan'
	list network 'wan'
	list network 'wanb'
	option input 'REJECT'
	option output 'ACCEPT'
	option forward 'REJECT'
	option masq '1'
	option mtu_fix '1'

# Kebijakan penerusan trafik antar zona
config forwarding
	option src 'staff'
	option dest 'wan'

config forwarding
	option src 'staff'
	option dest 'iot'

config forwarding
	option src 'guest'
	option dest 'wan'

config forwarding
	option src 'iot'
	option dest 'wan'

config forwarding
	option src 'vpn'
	option dest 'staff'

config forwarding
	option src 'vpn'
	option dest 'wan'

# Izinkan Guest & IoT meminta IP (DHCP) dan DNS ke router (LuCI/SSH tetap tertutup)
config rule
	option name 'Allow-Guest-DHCP-DNS'
	option src 'guest'
	list proto 'tcp'
	list proto 'udp'
	option dest_port '53 67-68'
	option target 'ACCEPT'

config rule
	option name 'Allow-IoT-DHCP-DNS'
	option src 'iot'
	list proto 'tcp'
	list proto 'udp'
	option dest_port '53 67-68'
	option target 'ACCEPT'

# Izinkan koneksi masuk WireGuard VPN dari internet
config rule
	option name 'Allow-WireGuard'
	option src 'wan'
	option proto 'udp'
	option dest_port '51820'
	option target 'ACCEPT'

# Paksa DNS tamu (port 53) lewat DNS/Adblock router (padanan DST-NAT MikroTik)
config redirect
	option name 'Force-Guest-DNS'
	option src 'guest'
	option proto 'tcp udp'
	option src_dport '53'
	option target 'DNAT'
	option dest_ip '192.168.20.1'
	option dest_port '53'
```

- Pastikan opsi `flow_offloading` dan `flow_offloading_hw` di bagian `config defaults` bernilai `'0'` (atau tidak diaktifkan) jika kamu memakai SQM CAKE pada Langkah 6.

### Langkah 5: Atur Dual-WAN Automatic Failover (`/etc/config/mwan3`)

Konfigurasi ini menggantikan *recursive route failover* dan *Netwatch* di MikroTik. Trafik kantor selalu melewati `wan` selama sehat, dan otomatis pindah ke `wanb` jika 3 kali pengecekan ping berturut-turut gagal.

```text
config globals 'globals'
	option mmx_mask '0x3F00'

config interface 'wan'
	option enabled '1'
	option family 'ipv4'
	list track_ip '1.1.1.1'
	list track_ip '8.8.8.8'
	option track_method 'ping'
	option reliability '1'
	option count '1'
	option timeout '2'
	option interval '5'
	option down '3'
	option up '3'

config interface 'wanb'
	option enabled '1'
	option family 'ipv4'
	list track_ip '1.1.1.1'
	list track_ip '8.8.8.8'
	option track_method 'ping'
	option reliability '1'
	option count '1'
	option timeout '2'
	option interval '5'
	option down '3'
	option up '3'

config member 'wan_primary'
	option interface 'wan'
	option metric '1'
	option weight '3'

config member 'wanb_backup'
	option interface 'wanb'
	option metric '2'
	option weight '3'

config policy 'office_failover'
	list use_member 'wan_primary'
	list use_member 'wanb_backup'
	option last_resort 'unreachable'

config rule 'default_rule_v4'
	option dest_ip '0.0.0.0/0'
	option family 'ipv4'
	option use_policy 'office_failover'
```

- **Tip *Load Balancing* ala PCC:** Jika ingin memakai kedua ISP secara bersamaan (bukan sekadar cadangan), ubah `option metric` pada `wanb_backup` menjadi `'1'` (sama dengan `wan_primary`), lalu sesuaikan `weight` mengikuti rasio kecepatan ISP (misal `'2'` untuk 200 Mbps dan `'1'` untuk 100 Mbps).

### Langkah 6: Aktifkan SQM CAKE Anti-Lag (`/etc/config/sqm`)

Ganti `<device-wan-utama>` dengan nama perangkat L3 WAN aslimu (cek lewat `ip route show default`, biasanya `wan`, `eth1`, atau `pppoe-wan`), lalu isi angka `download` dan `upload` sebesar **~90%** kecepatan nyata ISP dalam satuan `kbit/s`:

```text
config queue 'wan_sqm'
	option enabled '1'
	option interface '<device-wan-utama>'
	option download '90000'
	option upload '45000'
	option qdisc 'cake'
	option script 'piece_of_cake.qos'
	option linklayer 'ethernet'
	option overhead '44'
```

- `overhead '44'`: nilai aman bawaan rekomendasi Wiki OpenWrt untuk koneksi Fiber/Ethernet. Panduan penyetelan lengkapnya bisa dibaca di [Mengatasi Ping Melonjak & Bufferbloat di OpenWrt dengan SQM QoS (CAKE)](/posts/openwrt-sqm-cake-atasi-bufferbloat/).
- **Tip batasi Guest Wi-Fi:** Kamu dapat menambahkan satu blok `config queue 'guest_sqm'` pada interface `br-lan.20` dengan nilai *download/upload* dibalik agar perangkat tamu tidak pernah menghabiskan kapasitas internet kantor.

### Langkah 7: Validasi Syntax, Terapkan, dan Verifikasi Tiap Subsistem

Selalu validasi aturan firewall sebelum menerapkan semua perubahan sekaligus:

```bash
fw4 check
reload_config
/etc/init.d/mwan3 restart
/etc/init.d/sqm restart
```

- `fw4 check`: memastikan `/etc/config/firewall` bebas salah ketik sebelum diterapkan.
- `reload_config`: memuat ulang layanan yang file `/etc/config/`-nya berubah.

*(Ingat: sesi SSH ke `192.168.1.1` akan terputus saat perpindahan VLAN 10 selesai. Lepas-pasang kabel LAN di laptop atau perbarui DHCP agar mendapat IP `192.168.10.x`, lalu masuk kembali ke `ssh root@192.168.10.1`.)*

Setelah tersambung kembali ke `192.168.10.1`, jalankan empat perintah verifikasi berikut:

```bash
bridge vlan show
mwan3 status
wg show
tc -s qdisc show dev <device-wan-utama>
```

**Cara verifikasi:** pastikan keempat subsistem aktif sesuai rancangan:
- `bridge vlan show`: menampilkan VLAN `10` pada `lan1`, `lan2`, `lan3` dan VLAN `20`, `30` pada `lan3`.
- `mwan3 status`: menampilkan `wan` berstatus `online` dan `wanb` berstatus `online` (siap *failover*).
- `wg show`: menampilkan interface `wg0` mendengarkan di UDP `51820`.
- `tc -s qdisc show`: menampilkan `qdisc cake` aktif di interface WAN.

Contoh potongan output sukses:

```text
interface wan is online and tracking is active
interface wanb is online and tracking is active
interface: wg0
  listening port: 51820
qdisc cake 8003: root refcnt 2 bandwidth 45000Kbit besteffort ...
```

---

## 5. Jebakan Umum & Troubleshooting

### 1. SSH Putus dan Tidak Bisa Membuka `192.168.1.1` Setelah Langkah 7
- **Gejala:** Begitu menjalankan `reload_config`, terminal SSH berhenti merespons dan browser gagal membuka `192.168.1.1`.
- **Solusi:** Ini perilaku normal karena `lan` (`192.168.1.1`) sudah dipindahkan ke VLAN 10 `staff` (`192.168.10.1`). Pastikan kabel LAN terhubung ke **`lan1`** atau **`lan2`**, perbarui DHCP di komputermu (cabut-pasang kabel atau `dhclient`), lalu akses `ssh root@192.168.10.1`. Jika ternyata salah konfigurasi VLAN sehingga tetap tidak mendapat IP, masuk [Failsafe Mode](/posts/troubleshoot-openwrt-failsafe-flash-penuh/) lalu pulihkan file `/etc/config/network`.

### 2. `mwan3` Gagal Melakukan Failover Saat ISP 1 Dimatikan
- **Gejala:** Saat kabel ISP 1 dicabut, internet kantor ikut mati meski ISP 2 (`wanb`) aktif.
- **Solusi:** Periksa dua kesalahan paling sering: (1) lupa memberi `option metric` berbeda pada `wan` (`10`) dan `wanb` (`20`) di `/etc/config/network`, atau (2) lupa memasukkan `list network 'wanb'` ke dalam zona firewall `wan` sehingga trafik keluar tidak mendapat NAT (`masq '1'`).

### 3. Perangkat Guest atau IoT Tidak Mendapat IP / Gagal Membuka Website
- **Gejala:** HP yang terhubung ke Wi-Fi tamu tertahan di *Obtaining IP address* atau muncul pesan *No Internet*.
- **Solusi:** Karena zona `guest` dan `iot` memakai `option input 'REJECT'`, router menolak semua trafik masuk kecuali yang diizinkan eksplisit. Pastikan aturan `Allow-Guest-DHCP-DNS` dan `Allow-IoT-DHCP-DNS` (port `53` dan `67-68` protokol `tcp`/`udp`) sudah ada di `/etc/config/firewall` dan jalankan `fw4 reload`.

---

## 6. Ringkasan & Referensi

Checklist singkat dari cetak biru router kantor OpenWrt yang sudah kamu bangun:

- [ ] Cadangan konfigurasi awal sudah tersimpan aman di laptop sebelum edit UCI.
- [ ] Paket `mwan3`, `sqm`, `wireguard`, dan `adblock` sudah terpasang (`apk` di 25.12+ atau `opkg` di 24.10).
- [ ] Dual-WAN `wan` (metric `10`) dan `wanb` (metric `20`) tergabung di zona firewall `wan` dan aktif di `mwan3 status`.
- [ ] VLAN 10 `staff`, VLAN 20 `guest`, dan VLAN 30 `iot` terisolasi di `fw4`, dengan akses satu arah `staff → iot` dan paksa DNS port `53` pada `guest`.
- [ ] SQM CAKE aktif di `tc -s qdisc show` dan WireGuard `wg0` aktif pada port UDP `51820`.

**Bacaan terkait di nixkom.id:**
- [MikroTik RouterOS vs OpenWrt: Bisakah OpenWrt Menggantikan Semua Fitur MikroTik?](/posts/mikrotik-routeros-vs-openwrt-pemula/)
- [Mengenal OpenWrt untuk Pemula: Cara Kerja, Hardware, LuCI, UCI, dan `fw4`](/posts/mengenal-openwrt-pemula-router-linux/)
- [Mengatasi Ping Melonjak & Bufferbloat di OpenWrt dengan SQM QoS (CAKE)](/posts/openwrt-sqm-cake-atasi-bufferbloat/)
- [Troubleshooting OpenWrt: Failsafe Mode, Flash Penuh, dan Rollback Network](/posts/troubleshoot-openwrt-failsafe-flash-penuh/)
- [Cheatsheet OpenWrt](/cheatsheet/openwrt/)

**Referensi resmi:**
- [OpenWrt Wiki — DSA Mini-Tutorial & Bridge VLAN Filtering](https://openwrt.org/docs/guide-user/network/dsa/dsa-mini-tutorial)
- [OpenWrt Wiki — mwan3 (Multi-WAN Load Balancing / Failover)](https://openwrt.org/docs/guide-user/network/wan/multiwan/mwan3)
- [OpenWrt Wiki — Firewall4 (`fw4`) Configuration](https://openwrt.org/docs/guide-user/firewall/firewall_configuration)
- [OpenWrt Wiki — SQM (Smart Queue Management)](https://openwrt.org/docs/guide-user/network/traffic-shaping/sqm)
- [OpenWrt Wiki — WireGuard Server Setup](https://openwrt.org/docs/guide-user/services/vpn/wireguard/server)
