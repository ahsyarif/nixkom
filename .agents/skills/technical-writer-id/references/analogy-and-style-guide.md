# Panduan Analogi, Gaya Bahasa, dan Template Instruksi

Gunakan referensi ini saat menulis atau menyunting materi teknis agar penjelasannya konsisten, akrab bagi pemula Indonesia, dan bebas dari dinding jargon.

---

## 1. Perbandingan Gaya Penulisan: Sebelum vs Sesudah

### Contoh A — Menjelaskan Reverse Proxy

**Sebelum (Penuh Jargon & Kaku):**
> Reverse proxy bertindak sebagai perantara di depan server backend yang menerima request HTTP dari client, melakukan TLS termination, lalu meneruskan trafik melalui koneksi upstream internal. Hal ini meningkatkan keamanan dan skalabilitas sistem Anda.

**Sesudah (Ramah Pemula & Terstruktur):**
> Saat pengunjung membuka websitemu, mereka tidak langsung mengetuk pintu aplikasi Node.js atau Python di dalam server. Di depannya ada **reverse proxy** (penjaga depan seperti Nginx atau Caddy) yang menerima semua permintaan masuk lebih dulu, mengurus sertifikat HTTPS (*TLS termination*), lalu meneruskan permintaan yang aman ke aplikasimu di belakang layar.

Mengapa versi kedua lebih baik?
- Memakai sapaan **"kamu"** (bukan "Anda").
- Langsung menjelaskan istilah teknis (*reverse proxy*, *TLS termination*) dalam kalimat yang sama.
- Kalimat pertama memberi gambaran konkret sebelum menyebut nama alatnya.

---

## 2. Template Pola 3 Langkah Analogi

Setiap kali memperkenalkan konsep abstrak, ikuti kerangka ini:

```markdown
### Analogi Sederhana: <Konsep Teknis> = <Perumpamaan Sehari-hari>

Bayangkan <skenario sehari-hari yang akrab bagi pembaca>.

Supaya lebih mudah dipetakan ke dunia teknis:
- **<Elemen Analogi 1>** sama seperti **<Komponen Teknis 1>** (<fungsi singkat>).
- **<Elemen Analogi 2>** sama seperti **<Komponen Teknis 2>** (<fungsi singkat>).
- **<Elemen Analogi 3>** sama seperti **<Komponen Teknis 3>** (<fungsi singkat>).

> **Catatan penting (batas analogi):** Berbeda dengan <elemen analogi> di dunia nyata yang <keterbatasan analogi>, pada sistem komputer <penjelasan perilaku teknis sebenarnya>.
```

### Bank Analogi Teruji untuk Topik Populer

| Topik Teknis | Analogi Sehari-hari | Pemetaan Inti | Batas Analogi yang Perlu Disebut |
| :--- | :--- | :--- | :--- |
| **Protokol Jaringan (`HTTP`, `TCP`, `IP`)** | Mengirim surat resmi lewat kurir | Isi surat = `HTTP`, jenis kurir (tanda tangan vs kartu pos) = `TCP`/`UDP`, alamat amplop = `IP`, jalan raya = kabel/Wi-Fi | Di jaringan, satu pesan besar dipecah menjadi ribuan paket kecil yang bisa lewat jalur berbeda lalu disusun ulang. |
| **DNS (*Domain Name System*)** | Buku kontak di HP | Nama kontak = domain (`nixkom.id`), nomor telepon = alamat IP (`104.21.x.x`), mencari nama di kontak = *DNS lookup* | Jawaban DNS disimpan sementara (*cache* sesuai nilai *TTL*), jadi perubahan alamat tidak langsung terlihat detik itu juga oleh semua orang. |
| **Reverse Proxy** | Resepsionis gedung perkantoran | Pengunjung = browser, resepsionis = Nginx/Caddy, ruang divisi di lantai dalam = aplikasi backend di port `3000`/`8000` | Resepsionis di dunia nyata hanya mengarahkan tamu; *reverse proxy* juga ikut memeriksa header, memadatkan file, dan mengurus enkripsi HTTPS. |
| **Load Balancer** | Pengatur antrean kasir supermarket | Pelanggan = *request* pengguna, beberapa kasir = beberapa instansi server, satpam pengarah antrean = *load balancer* | Jika satu kasir mendadak tutup, satpam segera mengarahkan pelanggan ke kasir lain (*health check*) agar antrean tidak macet. |
| **Firewall (`UFW` / `nftables`)** | Satpam gerbang kompleks | Tamu = paket data, daftar izin masuk = aturan port (`22`, `80`, `443`), gerbang yang dikunci = kebijakan *default deny* | Satpam memeriksa identitas satu kali di gerbang; *stateful firewall* mengingat koneksi keluar yang sah agar balasannya boleh masuk kembali. |
| **Docker Container** | Kotak bekal makan siang / kontainer kapal | Wadah tertutup berisi nasi + lauk + sendok = aplikasi + pustaka + dependensi yang selalu sama di mana pun dibuka | Kotak bekal tidak membawa dapur sendiri; semua *container* tetap berbagi satu kernel Linux milik komputer inang (*host*). |
| **Git Commit & Branch** | Titik simpan (*save point*) game | *Commit* = menyimpan progres level, *branch* = mencoba jalur misi alternatif tanpa merusak *save* utama, *merge* = menggabungkan hasil misi | Di Git, beberapa orang bisa mengedit cabang berbeda bersamaan lalu menyatukannya, dan konflik terjadi jika dua orang mengubah baris yang sama. |

---

## 3. Template Blok Instruksi Langkah demi Langkah

Gunakan format ini di bagian praktik agar pembaca pemula tidak tersesat saat menyalin perintah.

```markdown
## Praktik: <Judul Tugas Singkat>

### Prasyarat
Sebelum mulai, pastikan kamu sudah menyiapkan:
- Server atau komputer dengan **Ubuntu / Debian** (minimal versi 22.04 / 12).
- Akses terminal dengan pengguna yang memiliki hak **`sudo`**.
- Nama domain atau alamat IP publik server (misalnya `<ip-server>`).

### Langkah 1: <Aksi Utama Pertama>

Jalankan perintah berikut untuk memperbarui daftar paket agar sistem mengunduh versi terbaru yang aman:

```bash
sudo apt update
```

- `sudo`: menjalankan perintah dengan hak administrator.
- `apt update`: mengambil daftar paket terbaru dari repositori tanpa langsung mengubah aplikasi yang terpasang.

**Cara verifikasi:** pastikan baris terakhir output menampilkan daftar paket yang siap diperbarui atau pesan bahwa semua paket sudah mutakhir, tanpa pesan error `Failed to fetch`. Contoh output sukses:

```text
Reading package lists... Done
Building dependency tree... Done
All packages are up to date.
```

> **Peringatan sebelum Langkah 2:** Jika kamu akan mengaktifkan firewall (`ufw enable`), pastikan port SSH (`22` atau port custom milikmu) sudah diizinkan terlebih dahulu dengan `sudo ufw allow 22/tcp`. Jika lupa, koneksi SSH ke server bisa langsung terputus!
```

### Checklist Kualitas Instruksi
- Tidak ada prompt `$` atau `user@host:~$` di dalam blok perintah yang disalin pembaca.
- Setiap placeholder memakai kurung siku `<...>` dan dijelaskan artinya.
- Output verifikasi dipisahkan ke blok `text` tersendiri agar pembaca tidak ikut menjalankannya sebagai perintah.
