---
title: "Docker"
date: 2026-12-15T22:08:00+07:00
tags: ["docker", "container", "docker-compose", "devops", "cheatsheet"]
description: "Cheatsheet perintah Docker dan Docker Compose paling sering dipakai dan dicari: run, exec, logs, build, volume, network, compose up, hingga prune."
placeholder: "Contoh: run, exec, logs, compose, build, volume, prune, network..."
order: 3
---

Kumpulan perintah Docker CLI dan Docker Compose V2 (`docker compose`) berikut siap kamu salin langsung di Linux, macOS, maupun Windows WSL 2. Ganti bagian di dalam tanda kurung sudut seperti `<image>`, `<container>`, atau `<service>` dengan nama yang sesuai di proyekmu.

## Cek status dan informasi Docker

Gunakan perintah ini untuk memastikan daemon Docker berjalan, melihat versi yang terpasang, serta memeriksa penggunaan disk dan container yang aktif.

| Perintah | Kegunaan |
| --- | --- |
| `docker --version` | Menampilkan versi Docker CLI yang terpasang |
| `docker compose version` | Menampilkan versi plugin Docker Compose V2 |
| `docker info` | Melihat detail konfigurasi daemon, driver penyimpanan, dan status sistem Docker |
| `docker system df` | Memeriksa total ruang disk yang dipakai image, container, volume, dan build cache |
| `docker ps` | Menampilkan daftar container yang sedang berjalan saat ini |
| `docker ps -a` | Menampilkan seluruh container termasuk yang sudah berhenti (*exited*) |

## Jalankan dan kelola container

Perintah dasar untuk membuat container baru dari image, memetakan port host ke container, serta memulai, menghentikan, atau menghapus container.

| Perintah | Kegunaan |
| --- | --- |
| `docker run -d --name <nama> -p 8080:80 <image>` | Menjalankan container di latar belakang dan memetakan port host 8080 ke port 80 |
| `docker run --rm -it <image> sh` | Menjalankan container interaktif sementara lalu otomatis menghapusnya saat keluar |
| `docker run -d --restart unless-stopped -p <host>:<container> <image>` | Menjalankan container yang otomatis menyala ulang saat server reboot |
| `docker run -d --env-file .env <image>` | Menjalankan container dengan membaca *environment variable* dari file `.env` |
| `docker start <container>` | Menyalakan kembali container yang sebelumnya berhenti |
| `docker stop <container>` | Menghentikan container secara rapi (*graceful shutdown*) |
| `docker restart <container>` | Memulai ulang container yang sedang berjalan |
| `docker rm <container>` | Menghapus container yang sudah dalam status berhenti |
| `docker rm -f <container>` | Menghentikan paksa dan langsung menghapus container yang masih berjalan |

## Masuk ke container, cek log, dan debug

Dipakai saat aplikasi di dalam container bermasalah, butuh melihat output log, mengecek pemakaian CPU/RAM, atau menyalin file dari dan ke container.

| Perintah | Kegunaan |
| --- | --- |
| `docker exec -it <container> bash` | Membuka sesi shell Bash interaktif di dalam container yang sedang berjalan |
| `docker exec -it <container> sh` | Membuka shell `sh` untuk image ringan seperti Alpine yang tidak memiliki `bash` |
| `docker logs <container>` | Menampilkan seluruh catatan log (`stdout` dan `stderr`) dari container |
| `docker logs -f --tail 100 <container>` | Memantau 100 baris log terakhir secara langsung (*real-time*) |
| `docker logs --since 1h <container>` | Menampilkan log container dalam 1 jam terakhir |
| `docker inspect <container>` | Melihat konfigurasi lengkap container (IP, mount, env, dan status) dalam JSON |
| `docker stats` | Memantau pemakaian CPU, RAM, jaringan, dan I/O tiap container secara langsung |
| `docker top <container>` | Melihat daftar proses yang sedang berjalan di dalam container |
| `docker cp <container>:<path-container> <path-lokal>` | Menyalin file atau folder dari dalam container ke mesin host |
| `docker cp <path-lokal> <container>:<path-container>` | Menyalin file atau folder dari mesin host ke dalam container |

## Kelola image dan build

Perintah untuk mengunduh image dari registry, membangun image dari `Dockerfile`, memberi tag versi, dan mengekspor image ke file arsip.

| Perintah | Kegunaan |
| --- | --- |
| `docker images` | Menampilkan daftar seluruh image lokal beserta tag dan ukurannya |
| `docker pull <image>:<tag>` | Mengunduh image dengan versi tag tertentu dari registry |
| `docker build -t <nama>:<tag> .` | Membangun image dari `Dockerfile` di direktori aktif |
| `docker build --no-cache -t <nama>:<tag> .` | Membangun ulang image dari nol tanpa memakai layer cache lama |
| `docker tag <image-asal> <registry>/<user>/<nama>:<tag>` | Memberi nama dan tag baru pada image sebelum di-push ke registry |
| `docker rmi <image>` | Menghapus image lokal yang sudah tidak dipakai container mana pun |
| `docker history <image>` | Melihat riwayat layer dan ukuran tiap instruksi pembentuk image |
| `docker save -o <file.tar> <image>` | Menyimpan image ke file `.tar` untuk dipindahkan tanpa registry |
| `docker load -i <file.tar>` | Memuat kembali image dari file `.tar` ke Docker lokal |

## Registry dan login

Gunakan perintah ini saat perlu mengunggah (*push*) atau mengambil image dari repositori privat seperti Docker Hub atau GitHub Container Registry (GHCR).

| Perintah | Kegunaan |
| --- | --- |
| `docker login` | Masuk ke akun Docker Hub lewat terminal |
| `docker login ghcr.io -u <user>` | Masuk ke GitHub Container Registry menggunakan *Personal Access Token* |
| `docker push <registry>/<user>/<nama>:<tag>` | Mengunggah image lokal yang sudah diberi tag ke registry |
| `docker logout` | Menghapus kredensial login registry dari komputer lokal |

## Volume dan penyimpanan data

Data di dalam container bersifat sementara dan hilang saat container dihapus. Gunakan volume atau *bind mount* agar data database dan file penting tetap awet.

| Perintah | Kegunaan |
| --- | --- |
| `docker volume ls` | Menampilkan daftar seluruh volume Docker yang tersimpan |
| `docker volume create <nama-volume>` | Membuat *named volume* baru secara manual |
| `docker volume inspect <nama-volume>` | Melihat lokasi penyimpanan volume di host dan detail metadata-nya |
| `docker run -v <nama-volume>:/data <image>` | Memasang *named volume* ke direktori `/data` di dalam container |
| `docker run -v "$(pwd)":/app <image>` | Memasang folder aktif host (*bind mount*) ke `/app` untuk development |
| `docker volume rm <nama-volume>` | Menghapus volume yang sudah tidak dipakai container mana pun |

## Jaringan dan port

Atur jaringan internal antar container agar layanan seperti aplikasi backend dan database bisa saling memanggil lewat nama container tanpa mengekspos port ke publik.

| Perintah | Kegunaan |
| --- | --- |
| `docker network ls` | Menampilkan daftar jaringan Docker (`bridge`, `host`, `none`, dan custom) |
| `docker network create <nama-network>` | Membuat jaringan bridge terpisah agar container bisa berkomunikasi lewat nama |
| `docker network inspect <nama-network>` | Melihat subnet, gateway, dan daftar container yang terhubung ke jaringan |
| `docker run --network <nama-network> <image>` | Menjalankan container langsung terhubung ke jaringan tertentu |
| `docker network connect <nama-network> <container>` | Menghubungkan container yang sudah berjalan ke jaringan tambahan |
| `docker network disconnect <nama-network> <container>` | Memutus koneksi container dari sebuah jaringan |
| `docker port <container>` | Menampilkan daftar port host yang dipetakan ke container |
| `docker network rm <nama-network>` | Menghapus jaringan Docker yang sudah tidak memiliki container aktif |

## Docker Compose

Perintah untuk menjalankan seluruh stack aplikasi multi-container yang didefinisikan di file `compose.yaml` atau `docker-compose.yml`.

> **Peringatan:** Opsi `-v` pada `docker compose down -v` menghapus seluruh volume yang terdaftar di Compose. Jangan jalankan perintah ini di server produksi jika database atau file persisten disimpan di volume Compose.

| Perintah | Kegunaan |
| --- | --- |
| `docker compose up -d` | Membuat dan menjalankan seluruh layanan Compose di latar belakang |
| `docker compose up -d --build` | Membangun ulang image terlebih dahulu lalu menjalankan layanan |
| `docker compose down` | Menghentikan dan menghapus container serta jaringan Compose (volume tetap aman) |
| `docker compose down -v` | Menghentikan stack sekaligus menghapus container, jaringan, dan volume data |
| `docker compose ps` | Melihat status dan port seluruh service dalam proyek Compose |
| `docker compose logs -f` | Memantau gabungan log semua service secara *real-time* |
| `docker compose logs -f <service>` | Memantau log hanya untuk satu service tertentu |
| `docker compose exec <service> sh` | Membuka shell di dalam container service yang sedang berjalan |
| `docker compose pull` | Mengunduh versi image terbaru untuk semua service di file Compose |
| `docker compose restart <service>` | Memulai ulang satu service spesifik tanpa mengganggu service lain |
| `docker compose config` | Memvalidasi sintaks file Compose dan menampilkan hasil konfigurasi final |

## Bersihkan ruang disk (prune)

Image lama, build cache, dan container bekas sering menumpuk dan memenuhi disk server. Gunakan perintah `prune` untuk membersihkannya.

> **Peringatan:** Perintah `docker volume prune` dan `docker system prune -a --volumes` menghapus permanen seluruh volume yang tidak sedang dipasang oleh container aktif. Pastikan tidak ada data penting di volume yang sedang berhenti sebelum menjalankannya.

| Perintah | Kegunaan |
| --- | --- |
| `docker container prune` | Menghapus semua container yang sudah berhenti |
| `docker image prune` | Menghapus *dangling image* (image tak bernama hasil build ulang) |
| `docker image prune -a` | Menghapus seluruh image yang tidak dipakai oleh container mana pun |
| `docker volume prune` | Menghapus permanen seluruh volume yang tidak terhubung ke container |
| `docker builder prune` | Membersihkan cache hasil `docker build` yang menumpuk |
| `docker system prune -a` | Menghapus container berhenti, jaringan tak terpakai, dan image yang tidak dipakai |
| `docker system prune -a --volumes` | Pembersihan menyeluruh termasuk menghapus volume yang tidak dipakai container |

## Panduan lanjutan di nixkom.id

Jika kamu ingin membaca penjelasan konsep, contoh `Dockerfile`, dan alur deploy lengkapnya, lanjutkan ke seri panduan Docker berikut:

- [Mengenal Docker dan alur development dari laptop ke VPS](/posts/docker-cicd-arsitektur/)
- [Install Docker di Ubuntu, Debian, Fedora, dan RHEL/Rocky](/posts/docker-install-linux/)
- [Cara Install Docker di Windows (WSL 2) dan macOS + Setup Lokal](/posts/docker-install-mac-windows/)
- [Proyek lokal siap CI/CD: Dockerfile, .dockerignore, Compose](/posts/docker-dev-lokal-compose/)
- [CI GitHub Actions: tes otomatis dan push image ke GHCR](/posts/docker-ci-github-actions/)
- [Continuous Deployment (CD) ke VPS dengan Aman + Rollback](/posts/docker-cd-vps-deploy/)
