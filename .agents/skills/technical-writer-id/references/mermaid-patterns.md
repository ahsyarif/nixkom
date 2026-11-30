# Pola Diagram Mermaid untuk Penjelasan Teknis

Gunakan referensi ini untuk memilih jenis diagram yang tepat, menghindari kesalahan syntax, dan mengambil templat diagram berbahasa Indonesia yang siap pakai.

---

## 1. Memilih Jenis Diagram yang Tepat

| Tujuan Penjelasan | Jenis Diagram | Kapan Dipakai |
| :--- | :--- | :--- |
| Arsitektur komponen & alur data | `flowchart LR` | Menjelaskan perjalanan data dari pengguna ke proxy, aplikasi, hingga database. |
| Pohon keputusan / *troubleshooting* | `flowchart TD` | Membantu pemula mendiagnosis masalah lewat pertanyaan "Ya / Tidak". |
| Komunikasi bolak-balik berurutan | `sequenceDiagram` | Menjelaskan protokol atau pertukaran pesan langkah demi langkah (DNS lookup, TLS handshake, OAuth). |
| Perubahan status / siklus hidup | `stateDiagram-v2` | Menjelaskan perpindahan kondisi (*Running*, *Paused*, *Stopped*, *Restarting*). |
| Hubungan antar tabel / entitas | `erDiagram` | Menjelaskan struktur database sederhana (misal *User*, *Order*, *Payment*). |

---

## 2. Aturan Syntax Aman (Anti Gagal Render)

Kesalahan kecil pada syntax Mermaid sering membuat diagram gagal muncul atau pecah di mode gelap. Ikuti aturan ini:

1. **Selalu kutip label node yang berisi simbol.**
   Tanda kurung `()`, kurung siku `[]`, garis miring `/`, titik dua `:`, atau `&` wajib dibungkus tanda kutip ganda `"..."`.
   - Salah: `B[Nginx (Port 443)]`
   - Benar: `B["Nginx (Port 443)"]`
2. **Jangan pakai tag HTML di label.**
   Hindari `<br>`, `<b>`, atau `<code>`. Tulis label pendek yang mudah dibaca satu baris, atau pecah menjadi dua node bila terlalu panjang.
3. **Jaga jumlah node tetap ringkas (6–10 node).**
   Diagram dengan 15+ panah bersilangan justru membuat pemula makin bingung. Pecah menjadi dua diagram kecil jika alurnya panjang.
4. **Jangan hardcode warna CSS.**
   Hindari `style A fill:#fff,color:#000` agar tema terang dan gelap (*light/dark mode*) dapat mengatur kontras teks secara otomatis.
5. **Selalu beri pengantar dan penjelasan.**
   Tulis 1 kalimat pengantar sebelum blok ` ```mermaid ` dan 2–3 poin bacaan singkat di bawahnya.

---

## 3. Contoh Diagram Siap Pakai

### Pola 1: Arsitektur Request Web (`flowchart LR` + `subgraph`)

Gunakan saat menjelaskan posisi *reverse proxy* dan aplikasi di dalam satu server:

```mermaid
flowchart LR
    U["Pengunjung (Browser)"] -->|"HTTPS :443"| RP["Nginx / Caddy (Reverse Proxy)"]
    subgraph Server["Di Dalam VPS (Jaringan Privat)"]
        RP -->|"HTTP 127.0.0.1:3000"| APP["Aplikasi Backend"]
        APP -->|"Query SQL"| DB["Database PostgreSQL"]
    end
```

### Pola 2: Alur Komunikasi DNS + HTTP (`sequenceDiagram`)

Gunakan saat menjelaskan urutan pesan bolak-balik antar layanan:

```mermaid
sequenceDiagram
    participant B as Browser Kamu
    participant D as Server DNS
    participant S as Server Web

    B->>D: "Berapa alamat IP untuk contoh.id?"
    D-->>B: "Alamat IP-nya 203.0.113.10"
    B->>S: "Kirim halaman utama (GET /)"
    S-->>B: "Ini kode HTML halaman utama (200 OK)"
```

### Pola 3: Pohon Keputusan Troubleshooting (`flowchart TD`)

Gunakan saat membantu pemula mencari penyebab error secara sistematis:

```mermaid
flowchart TD
    START["Website menampilkan error 502 Bad Gateway"] --> Q1{"Apakah service aplikasi sedang berjalan?"}
    Q1 -->|"Tidak"| A1["Jalankan ulang service dan cek log error"]
    Q1 -->|"Ya"| Q2{"Apakah port di konfigurasi proxy sama dengan port aplikasi?"}
    Q2 -->|"Tidak"| A2["Samakan nomor port lalu reload proxy"]
    Q2 -->|"Ya"| A3["Cek izin akses socket atau firewall lokal"]
```

### Pola 4: Siklus Hidup Service / Container (`stateDiagram-v2`)

Gunakan saat menjelaskan transisi status layanan:

```mermaid
stateDiagram-v2
    [*] --> Dibuat: "docker create"
    Dibuat --> Berjalan: "docker start"
    Berjalan --> Berhenti: "docker stop"
    Berhenti --> Berjalan: "docker start"
    Berhenti --> Dihapus: "docker rm"
    Dihapus --> [*]
```
