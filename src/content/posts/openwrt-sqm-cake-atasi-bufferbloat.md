---
title: "Mengatasi Ping Melonjak & Bufferbloat di OpenWrt dengan SQM QoS (CAKE)"
date: 2026-12-26T10:20:00+07:00
categories:
  - Networking
  - Linux
tags:
  - openwrt
  - sqm
  - cake
  - bufferbloat
  - qos
  - latency
  - pemula
description: "Cara mengatasi ping melonjak dan lag saat download/upload di OpenWrt memakai SQM QoS (CAKE): analogi bufferbloat, cara ukur, setup LuCI/UCI, dan tuning."
---

Kamu mungkin pernah mengalami kejadian menyebalkan ini di rumah atau kantor: paket internet sebenarnya cukup kencang (misal 50–100 Mbps), tetapi begitu satu orang mulai mengunggah video, backup cloud, atau *download* game besar, suara *meeting* Zoom mendadak patah-patah dan ping game online melonjak dari 20 ms ke 250 ms.

Penyebab utamanya hampir selalu bukan karena bandwidth kurang besar, melainkan **Bufferbloat** (penumpukan antrean paket data yang terlalu panjang di modem ISP atau router saat jalur internet dipakai penuh).

Kabar baiknya, OpenWrt memiliki fitur unggulan bernama **SQM (*Smart Queue Management*)** dengan algoritma **CAKE** yang bisa menstabilkan ping dalam hitungan menit tanpa perlu mengatur aturan port manual satu per satu. Setelah mengikuti panduan ini, kamu akan memahami apa itu *bufferbloat*, cara mengukurnya, serta cara memasang dan menyetel SQM CAKE sampai latensi tetap rata meski jaringan sedang sibuk.

---

## 1. Analogi Sederhana: Bufferbloat = Kemacetan Gerbang Tol Tanpa Pengatur Jalur

Bayangkan sebuah jalan tol menuju satu pintu keluar yang hanya muat 10 kendaraan per detik (ibarat kecepatan maksimal paket internetmu). Sayangnya, di depan pintu keluar itu ada lapangan parkir tunggu yang sangat luas (*buffer* besar di modem ISP).

Ketika 50 truk kontainer (ibarat *download* file raksasa atau *upload* Google Drive) masuk bersamaan, seluruh lapangan tunggu langsung penuh sesak. Jika di belakangnya datang sebuah mobil kecil atau ambulans (ibarat paket suara Zoom, *DNS query*, atau klik game online), mobil kecil itu terpaksa ikut antre lama di belakang 50 truk tadi. Itulah **bufferbloat**: kecepatan total masih penuh, tetapi waktu tunggu (*latency* / ping) meroket tajam.

Supaya lebih mudah dipetakan ke **SQM CAKE** di OpenWrt:

- **Membatasi masuk tol jadi 90% kapasitas (9 kendaraan/detik)** sama seperti **mengatur *Download/Upload shaping* di SQM sebesar 85–90%** — tujuannya memindahkan titik kendali antrean dari modem ISP yang "bodoh" ke router OpenWrt milikmu yang pintar.
- **Petugas pengatur giliran adil di pintu masuk** sama seperti **algoritma antrean `cake` (`piece_of_cake.qos`)** — memberi jalur cepat untuk paket kecil dan membagi giliran merata antar aliran data (*fair queueing*), sehingga satu perangkat yang sedang *download* besar tidak pernah menyandera perangkat lain.

> **Catatan penting (batas analogi):** Mengorbankan sekitar 5–10% kecepatan puncak di *speedtest* adalah harga normal agar SQM memegang kendali antrean. Di pemakaian sehari-hari, jaringan 90 Mbps yang responsif dengan ping 15 ms terasa jauh lebih kencang daripada 100 Mbps dengan ping melonjak ke 300 ms.

---

## 2. Perbandingan Alur Trafik: Tanpa SQM vs Dengan SQM CAKE

Diagram berikut memperlihatkan mengapa memindahkan kendali antrean ke OpenWrt membuat ping tetap rendah saat jalur sedang penuh.

```mermaid
flowchart LR
    subgraph TanpaSQM["Tanpa SQM (Bufferbloat)"]
        A1["Download Besar + Zoom"] -->|"100% penuh"| MODEM1["Buffer Modem ISP Penuh Sesak"]
        MODEM1 -->|"Antre 200-400 ms"| ISP1["Internet (Ping Melonjak)"]
    end
    subgraph DenganSQM["Dengan SQM CAKE di OpenWrt"]
        A2["Download Besar + Zoom"] --> CAKE["OpenWrt SQM CAKE (Shaping 90%)"]
        CAKE -->|"Antrean Tipis dan Adil"| MODEM2["Modem ISP Tidak Pernah Penuh"]
        MODEM2 -->|"Stabil +0 sampai +10 ms"| ISP2["Internet (Ping Rata)"]
    end
```

Poin kunci yang bisa kamu baca dari diagram di atas:

1. **Modem ISP tidak pernah sempat menumpuk antrean:** Karena OpenWrt mengirim trafik sedikit di bawah batas maksimal ISP, *buffer* besar di modem ISP tetap kosong.
2. **Aliran kecil otomatis lewat duluan:** CAKE memisahkan paket berdasarkan aliran (*flow*), sehingga paket *gaming*, VoIP, dan DNS tidak terjebak di belakang *download* besar.
3. **Nol konfigurasi port manual:** Kamu tidak perlu mendaftarkan nomor port game atau Zoom satu per satu agar tetap lancar.

---

## 3. Memilih Algoritma & Link Layer Overhead yang Tepat

OpenWrt mendukung dua *queueing discipline* (disiplin antrean) utama untuk SQM:

| Algoritma (`qdisc`) | Kelebihan | Kekurangan | Cocok Untuk |
| :--- | :--- | :--- | :--- |
| **`cake`** (`piece_of_cake.qos`) | Paling efektif meredam *bufferbloat*, adil per aliran dan per perangkat, mudah disetel. Pada OpenWrt 25.12+ tersedia dukungan multi-core (`cake-mq`). | Pemakaian CPU sedikit lebih tinggi di kecepatan tinggi (>200 Mbps pada router ARM kelas bawah). | **Rekomendasi utama** untuk hampir semua koneksi rumah & kantor. |
| **`fq_codel`** (`simple.qos`) | Lebih ringan di CPU (bisa memberi *throughput* ~15% lebih tinggi saat CPU router terbatas). | Fitur *fairness* tidak selengkap `cake`. | Router lawas yang CPU-nya mentok 100% saat memakai `cake`. |

### Tabel Rekomendasi Link Layer Overhead (Wiki OpenWrt)

Agar kalkulasi batas kecepatan akurat hingga ke ukuran *header* paket jaringan, pilih nilai berikut di tab **Link Layer Adaptation**:

| Jenis Koneksi ISP | Link Layer | Per Packet Overhead (byte) | MPU *(opsional)* |
| :--- | :--- | :--- | :--- |
| **Fiber Optic / FTTH** (IndiHome, Biznet, MyRepublic, dll.) | `Ethernet` | `44` | `84` |
| **Ethernet langsung** | `Ethernet` | `44` | `84` |
| **VDSL dengan PPPoE** | `Ethernet` | `34` | `68` |
| **Cable DOCSIS (< 760 Mbps)** | `Ethernet` | `22` | `64` |
| **Tidak yakin jenis link-nya** | `Ethernet` | `44` | `96` |

---

## 4. Praktik: Memasang dan Menyetel SQM CAKE di OpenWrt

Mari aktifkan SQM langkah demi langkah dan buktikan perubahan skor *bufferbloat*-nya secara terukur.

### Prasyarat

Sebelum mulai, pastikan kamu sudah menyiapkan:

- Router dengan OpenWrt (24.10 atau 25.12+) yang sudah terhubung ke internet.
- Komputer atau laptop yang terhubung lewat **kabel LAN** (jangan mengukur *speedtest* awal lewat Wi-Fi karena sinyal Wi-Fi menambah variasi latensi).
- Akses ke halaman web **LuCI** (`http://192.168.1.1`) dan terminal **SSH** (`ssh root@192.168.1.1`).

### Langkah 1: Ukur Baseline Kecepatan & Skor Bufferbloat

Pastikan tidak ada perangkat lain yang sedang *download/streaming* berat, lalu buka [Waveform Bufferbloat Test](https://www.waveform.com/tools/bufferbloat) dari browser laptop berkabel LAN.

Catat tiga angka berikut:
- Kecepatan **Download** nyata (misal `95 Mbps` = `95000 kbit/s`).
- Kecepatan **Upload** nyata (misal `45 Mbps` = `45000 kbit/s`).
- Lonjakan ping saat beban *Download/Upload* aktif dan nilai *grade* awal (biasanya `C`, `D`, atau `F` tanpa SQM).

Hitung **90%** dari hasil pengukuran tersebut sebagai titik awal:
- Download awal SQM: `95000 × 0.90 = 85500` (isi `85500` kbit/s).
- Upload awal SQM: `45000 × 0.90 = 40500` (isi `40500` kbit/s).

### Langkah 2: Pasang Paket `luci-app-sqm`

Masuk ke router lewat SSH (`ssh root@192.168.1.1`), lalu pasang `luci-app-sqm` sesuai versi OpenWrt milikmu.

Untuk **OpenWrt 25.12 dan lebih baru** (memakai `apk`):

```bash
apk update
apk add luci-app-sqm
```

Untuk **OpenWrt 24.10 dan sebelumnya** (memakai `opkg`):

```bash
opkg update
opkg install luci-app-sqm
```

- `luci-app-sqm`: memasang paket inti `sqm-scripts` beserta antarmuka menunya di halaman web LuCI.

**Cara verifikasi:** pastikan layanan SQM sudah terpasang dan nama interface WAN kamu diketahui lewat perintah berikut:

```bash
ls -l /etc/init.d/sqm
ip route show default
```

Contoh output sukses:

```text
-rwxr-xr-x 1 root root 412 Dec 20 10:00 /etc/init.d/sqm
default via 10.0.0.1 dev eth1 proto static
```

Perhatikan nama perangkat setelah kata `dev` (pada contoh di atas `eth1`; pada koneksi PPPoE biasanya `pppoe-wan`). Itulah nama interface WAN yang akan dipilih di langkah berikutnya.

### Langkah 3: Konfigurasi SQM di LuCI (atau via UCI)

Muat ulang halaman web LuCI (`http://192.168.1.1`), lalu buka menu **Network → SQM QoS**:

1. **Tab Basic Settings:**
   - Centang **Enable this SQM instance**.
   - **Interface name:** pilih interface WAN hasil cek di Langkah 2 (misal `eth1` atau `pppoe-wan`, **bukan** `br-lan`).
   - **Download speed (ingress) (kbit/s):** masukkan angka 90% download (misal `85500`).
   - **Upload speed (egress) (kbit/s):** masukkan angka 90% upload (misal `40500`).
2. **Tab Queue Discipline:**
   - **Queueing discipline:** pilih `cake`.
   - **Queue setup script:** pilih `piece_of_cake.qos`.
3. **Tab Link Layer Adaptation:**
   - **Which link layer to account for:** pilih `Ethernet with overhead`.
   - **Per Packet Overhead (byte):** isi `44` untuk Fiber/Ethernet (atau sesuaikan dengan tabel di Bagian 3).
4. Klik **Save & Apply**.

Jika kamu ingin memeriksa hasil konfigurasinya lewat terminal UCI, jalankan:

```bash
uci show sqm
```

Contoh output sukses:

```text
sqm.eth1=queue
sqm.eth1.interface='eth1'
sqm.eth1.download='85500'
sqm.eth1.upload='40500'
sqm.eth1.qdisc='cake'
sqm.eth1.script='piece_of_cake.qos'
sqm.eth1.linklayer='ethernet'
sqm.eth1.overhead='44'
sqm.eth1.enabled='1'
```

### Langkah 4: Verifikasi Antrean CAKE Aktif dan Uji Ulang Bufferbloat

Pastikan kernel Linux di OpenWrt benar-benar menjalankan disiplin antrean `cake` pada interface WAN:

```bash
tc -s qdisc show dev <interface-wan>
```

- `tc -s qdisc show`: menampilkan status antrean trafik (*traffic control*) beserta statistik paket yang diproses secara *real-time*.

**Cara verifikasi:** pastikan muncul kata `qdisc cake` pada output. Contoh output sukses:

```text
qdisc cake 8003: root refcnt 2 bandwidth 40500Kbit besteffort triple-isolate nonat nowash no-ack-filter split-gso rtt 100ms raw overhead 44
 Sent 1842310 bytes 2150 pkt (dropped 3, overlimits 1420 requeues 0)
```

Setelah itu, jalankan ulang **Waveform Bufferbloat Test** dari laptop berkabel LAN. Lonjakan ping saat *Download/Upload* seharusnya turun drastis (biasanya mendapat nilai **A** atau **A+**).

> **Tips tuning lanjutan:** Jika sudah mendapat **A/A+**, kamu boleh menaikkan angka Download/Upload perlahan (misal naik 5% per tes) sampai lonjakan ping mulai muncul, lalu turunkan sedikit di bawah batas tersebut agar mendapat kecepatan setinggi mungkin dengan ping tetap stabil.

---

## 5. Jebakan Umum & Troubleshooting

### 1. Memilih `br-lan` Alih-alih Interface WAN
- **Gejala:** Angka download dan upload terasa terbalik, atau trafik transfer file lokal antar komputer di rumah ikut melambat.
- **Solusi:** Pastikan kolom **Interface name** mengarah ke interface internet (`wan`, `eth1`, atau `pppoe-wan`), bukan `br-lan`. Ingat juga bahwa jika **Hardware Flow Offloading** di *Network → Firewall* sedang aktif, paket bisa melewati SQM — matikan dulu *Software/Hardware Flow Offloading* saat memakai SQM.

### 2. Skor Bufferbloat Masih Jelek (`C`/`D`) Padahal SQM Sudah Aktif
- **Gejala:** `tc -s qdisc show` sudah menampilkan `cake`, tetapi ping tetap melonjak saat tes.
- **Solusi:** Ada dua penyebab paling umum:
  - Kecepatan asli ISP berfluktuasi lebih rendah dari angka 90% yang kamu isi (coba turunkan sementara ke **80%** lalu uji lagi).
  - CPU router mentok 100% saat melakukan *shaping*. Cek beban CPU lewat perintah `top` di SSH saat menjalankan *speedtest*; jika kolom `sirq` (*software interrupt*) mendekati 100%, coba ganti `cake` ke `fq_codel` (`simple.qos`) atau turunkan target kecepatan, karena router belum kuat men-*shape* kecepatan setinggi itu.

### 3. Kecepatan Internet Berubah-ubah (4G/5G/Starlink)
- **Gejala:** Pada jam sibuk kecepatan ISP turun dari 80 Mbps ke 25 Mbps sehingga SQM statis tidak lagi memegang kendali antrean.
- **Solusi:** SQM statis bekerja paling optimal pada koneksi kabel/fiber dengan kecepatan konsisten. Untuk koneksi seluler 4G/5G yang sangat fluktuatif, kamu perlu menurunkan batas ke kecepatan minimal stabil atau mengeksplorasi skrip *autorate* komunitas (`cake-autorate`).

---

## 6. Ringkasan & Referensi

Checklist cepat untuk memastikan SQM CAKE di router OpenWrt-mu sudah bekerja optimal:

- [ ] Sudah mengukur kecepatan nyata dan skor *bufferbloat* awal lewat kabel LAN.
- [ ] Paket `luci-app-sqm` terpasang (`apk add` untuk 25.12+ atau `opkg install` untuk 24.10).
- [ ] Interface SQM mengarah tepat ke WAN (bukan `br-lan`) dengan *Flow Offloading* nonaktif.
- [ ] Menggunakan `cake` + `piece_of_cake.qos`, kecepatan awal ~90% real, dan `Link Layer Overhead` sesuai tipe koneksi (`44` untuk Fiber/Ethernet).
- [ ] Terverifikasi lewat `tc -s qdisc show` dan uji ulang Waveform Bufferbloat Test (Grade A/A+).

**Bacaan terkait di nixkom.id:**
- [Mengenal OpenWrt untuk Pemula: Cara Kerja, Hardware, LuCI, UCI, dan `fw4`](/posts/mengenal-openwrt-pemula-router-linux/)
- [Troubleshooting OpenWrt: Failsafe Mode, Flash Penuh, dan Rollback Network](/posts/troubleshoot-openwrt-failsafe-flash-penuh/)
- [Cheatsheet OpenWrt](/cheatsheet/openwrt/)

**Referensi resmi:**
- [OpenWrt Wiki — SQM (Smart Queue Management)](https://openwrt.org/docs/guide-user/network/traffic-shaping/sqm)
- [OpenWrt Wiki — SQM Details](https://openwrt.org/docs/guide-user/network/traffic-shaping/sqm-details)
- [Waveform Bufferbloat and Internet Speed Test](https://www.waveform.com/tools/bufferbloat)
