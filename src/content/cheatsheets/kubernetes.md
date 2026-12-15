---
title: "Kubernetes"
date: 2026-12-15T22:10:00+07:00
tags: ["kubernetes", "k8s", "kubectl", "devops", "container", "cheatsheet"]
description: "Cheatsheet perintah Kubernetes (kubectl) paling sering dipakai dan dicari: get pods, logs, exec, port-forward, apply, rollout, service, secret, hingga drain node."
placeholder: "Contoh: get pods, logs, exec, apply, rollout, port-forward, secret, top..."
order: 4
---

Kumpulan perintah `kubectl` berikut siap kamu salin langsung untuk mengelola cluster Kubernetes, mulai dari cluster lokal (`k3s`, `kind`, `minikube`) hingga layanan terkelola seperti EKS, GKE, dan AKS. Ganti bagian di dalam tanda kurung sudut seperti `<pod>`, `<namespace>`, atau `<file.yaml>` dengan nama resource di clustermu.

## Cek cluster, context, dan namespace

Sebelum menjalankan perintah apa pun, pastikan kamu terhubung ke cluster (*context*) dan *namespace* yang benar.

| Perintah | Kegunaan |
| --- | --- |
| `kubectl version` | Menampilkan versi client `kubectl` dan server API cluster |
| `kubectl cluster-info` | Memeriksa alamat control plane dan layanan inti cluster |
| `kubectl config get-contexts` | Menampilkan seluruh daftar context cluster yang tersimpan di kubeconfig |
| `kubectl config current-context` | Menampilkan nama context cluster yang sedang aktif |
| `kubectl config use-context <context>` | Berpindah ke cluster atau context lain |
| `kubectl config set-context --current --namespace=<namespace>` | Mengatur namespace bawaan agar tidak perlu mengetik `-n` berulang kali |
| `kubectl get namespaces` | Melihat daftar seluruh namespace di cluster |
| `kubectl create namespace <namespace>` | Membuat namespace baru untuk memisahkan environment atau aplikasi |
| `kubectl get nodes -o wide` | Menampilkan status seluruh node beserta IP internal, versi OS, dan kernel |

## Lihat dan kelola pod

Perintah paling sering dipakai untuk memantau status pod (`Running`, `Pending`, `CrashLoopBackOff`) dan memeriksa penyebab kegagalan.

| Perintah | Kegunaan |
| --- | --- |
| `kubectl get pods` | Melihat daftar pod di namespace aktif |
| `kubectl get pods -A` | Melihat seluruh pod di semua namespace (`--all-namespaces`) |
| `kubectl get pods -n <namespace> -o wide` | Melihat pod di namespace tertentu beserta alamat IP pod dan node tempatnya berjalan |
| `kubectl get pods -w` | Memantau perubahan status pod secara langsung (*watch*) |
| `kubectl describe pod <pod>` | Menampilkan detail konfigurasi, status container, dan riwayat event pod untuk debug |
| `kubectl run <nama> --image=<image>` | Membuat satu pod cepat langsung dari image tanpa file YAML |
| `kubectl run debug --rm -it --image=busybox -- sh` | Menjalankan pod sementara untuk tes koneksi jaringan lalu otomatis dihapus saat keluar |
| `kubectl delete pod <pod>` | Menghapus pod secara normal (jika dikelola Deployment, pod baru akan dibuat ulang) |
| `kubectl delete pod <pod> --grace-period=0 --force` | Menghapus paksa pod yang tersangkut di status `Terminating` |

## Debug, log, exec, dan port-forward

Gunakan perintah ini saat aplikasi crash, butuh membaca log error, masuk ke terminal container, atau mengakses port layanan secara lokal.

| Perintah | Kegunaan |
| --- | --- |
| `kubectl logs <pod>` | Menampilkan log dari container utama di dalam pod |
| `kubectl logs -f <pod>` | Memantau aliran log pod secara langsung (*real-time*) |
| `kubectl logs <pod> -c <container>` | Mengambil log dari salah satu container pada pod multi-container |
| `kubectl logs <pod> --previous` | Melihat log dari instance container sebelumnya yang baru saja crash atau restart |
| `kubectl logs -l app=<nama> --tail=100` | Mengambil 100 baris log terakhir dari seluruh pod berlabel `app=<nama>` |
| `kubectl exec -it <pod> -- sh` | Membuka sesi shell interaktif di dalam container pod |
| `kubectl exec -it <pod> -c <container> -- bash` | Membuka shell Bash pada container spesifik di dalam pod |
| `kubectl port-forward pod/<pod> 8080:80` | Meneruskan port lokal `8080` langsung ke port `80` milik pod |
| `kubectl port-forward svc/<service> 8080:80` | Meneruskan port lokal `8080` ke Service tanpa perlu mengekspos ke internet |
| `kubectl cp <pod>:/path/file ./file` | Menyalin file dari dalam pod ke komputer lokal |

## Deployment, scaling, dan rollout

Atur jumlah replika aplikasi, perbarui versi image, pantau proses *rollout*, dan kembalikan versi (*rollback*) jika rilis baru bermasalah.

| Perintah | Kegunaan |
| --- | --- |
| `kubectl get deployments` | Melihat daftar Deployment beserta jumlah replika yang siap (`READY`) |
| `kubectl scale deployment <nama> --replicas=3` | Mengubah jumlah replika pod Deployment menjadi 3 |
| `kubectl set image deployment/<nama> <container>=<image>:<tag>` | Memperbarui tag image container untuk memicu *rolling update* |
| `kubectl rollout status deployment/<nama>` | Memantau progres pembaruan Deployment hingga selesai |
| `kubectl rollout history deployment/<nama>` | Melihat riwayat revisi Deployment yang pernah diterapkan |
| `kubectl rollout undo deployment/<nama>` | Mengembalikan Deployment ke versi revisi tepat sebelumnya (*rollback*) |
| `kubectl rollout undo deployment/<nama> --to-revision=<angka>` | Mengembalikan Deployment ke nomor revisi tertentu |
| `kubectl rollout restart deployment/<nama>` | Memulai ulang seluruh pod di Deployment secara bergantian (*zero-downtime*) |

## Apply, create, edit, dan hapus manifest YAML

Kelola infrastruktur deklaratif menggunakan file YAML atau Kustomize.

> **Peringatan:** Selalu cek `kubectl config current-context` sebelum menjalankan `kubectl apply` atau `kubectl delete` agar konfigurasi tidak salah diterapkan ke cluster produksi.

| Perintah | Kegunaan |
| --- | --- |
| `kubectl apply -f <file.yaml>` | Membuat atau memperbarui resource berdasarkan file manifest YAML |
| `kubectl apply -f <direktori>/` | Menerapkan seluruh file manifest YAML di dalam sebuah folder |
| `kubectl apply -k <direktori>/` | Menerapkan manifest yang dikelola menggunakan Kustomize (`kustomization.yaml`) |
| `kubectl diff -f <file.yaml>` | Membandingkan perubahan pada file YAML terhadap kondisi cluster saat ini sebelum apply |
| `kubectl create deployment <nama> --image=<image> --dry-run=client -o yaml` | Menghasilkan template YAML Deployment tanpa langsung mengirimkannya ke cluster |
| `kubectl edit deployment <nama>` | Mengedit konfigurasi resource yang sudah berjalan langsung di editor teks |
| `kubectl delete -f <file.yaml>` | Menghapus seluruh resource yang didefinisikan di file manifest tersebut |

## Service, Ingress, dan jaringan

Periksa port internal cluster, daftar endpoint pod tujuan, serta aturan Ingress dan NetworkPolicy.

| Perintah | Kegunaan |
| --- | --- |
| `kubectl get svc` | Melihat daftar Service, tipe (`ClusterIP`, `NodePort`, `LoadBalancer`), dan port-nya |
| `kubectl get svc -A` | Melihat seluruh Service di semua namespace |
| `kubectl describe svc <service>` | Memeriksa detail selector, port, dan IP endpoint milik Service |
| `kubectl get endpoints <service>` | Memastikan Service sudah mengarah ke IP pod yang benar dan aktif |
| `kubectl expose deployment <nama> --port=80 --target-port=8080` | Membuat Service baru untuk mengekspos Deployment yang sudah berjalan |
| `kubectl get ingress` | Melihat daftar rule Ingress, domain host, dan alamat IP/LoadBalancer-nya |
| `kubectl describe ingress <ingress>` | Memeriksa detail routing path, backend Service, dan konfigurasi TLS pada Ingress |
| `kubectl get networkpolicy` | Melihat daftar aturan firewall antar pod di namespace aktif |

## ConfigMap dan Secret

Kelola konfigurasi aplikasi dan data sensitif terpisah dari image container.

| Perintah | Kegunaan |
| --- | --- |
| `kubectl get configmap` | Melihat daftar ConfigMap di namespace aktif |
| `kubectl create configmap <nama> --from-literal=<key>=<value>` | Membuat ConfigMap langsung dari pasangan key dan value |
| `kubectl create configmap <nama> --from-file=<file>` | Membuat ConfigMap dari isi sebuah file konfigurasi |
| `kubectl describe configmap <nama>` | Melihat isi key dan nilai di dalam ConfigMap |
| `kubectl get secrets` | Melihat daftar Secret di namespace aktif |
| `kubectl create secret generic <nama> --from-literal=<key>=<value>` | Membuat Secret baru untuk menyimpan token, password, atau API key |
| `kubectl get secret <nama> -o jsonpath='{.data.<key>}' \| base64 -d` | Mengambil dan mendekode nilai Secret dari format base64 |

## Storage (PV dan PVC)

Cek status penyimpanan persisten (*PersistentVolume* dan *PersistentVolumeClaim*) saat pod tertahan di status `Pending` karena disk gagal dipasang.

| Perintah | Kegunaan |
| --- | --- |
| `kubectl get pv` | Melihat daftar seluruh PersistentVolume di tingkat cluster |
| `kubectl get pvc` | Melihat daftar PersistentVolumeClaim dan status ikatannya (`Bound`/`Pending`) |
| `kubectl get pvc -A` | Melihat seluruh PVC di semua namespace |
| `kubectl describe pvc <pvc>` | Memeriksa event error jika volume gagal dibuat atau gagal di-attach ke node |
| `kubectl get storageclass` | Melihat daftar kelas penyimpanan (*StorageClass*) yang tersedia di cluster |

## Monitoring resource, event, dan pemeliharaan node

Pantau pemakaian CPU/RAM, urutkan event error terbaru, dan amankan node saat hendak di-upgrade atau reboot.

> **Catatan:** Perintah `kubectl top` membutuhkan `metrics-server` yang sudah terpasang di cluster, sedangkan `kubectl drain` akan mengosongkan seluruh pod non-DaemonSet dari node ke node lain sebelum pemeliharaan.

| Perintah | Kegunaan |
| --- | --- |
| `kubectl get all` | Menampilkan ringkasan pod, service, deployment, dan replicaset di namespace aktif |
| `kubectl get events --sort-by=.metadata.creationTimestamp` | Melihat daftar event cluster terbaru secara berurutan untuk melacak error |
| `kubectl top nodes` | Memantau pemakaian CPU dan memori tiap node di cluster |
| `kubectl top pods` | Memantau pemakaian CPU dan memori tiap pod di namespace aktif |
| `kubectl top pods -A --sort-by=memory` | Mencari pod paling boros RAM di seluruh cluster |
| `kubectl get pods --field-selector=status.phase!=Running` | Menyaring pod yang bermasalah atau tidak dalam status `Running` |
| `kubectl cordon <node>` | Menandai node agar tidak menerima penjadwalan pod baru |
| `kubectl drain <node> --ignore-daemonsets --delete-emptydir-data` | Memindahkan seluruh pod dari node dengan aman sebelum maintenance |
| `kubectl uncordon <node>` | Mengaktifkan kembali penjadwalan pod pada node setelah maintenance selesai |
| `kubectl explain pod.spec.containers` | Membaca dokumentasi struktur field YAML langsung dari API server cluster |

## Singkatan resource kubectl

Gunakan singkatan resmi berikut agar perintah `kubectl get` atau `kubectl describe` lebih ringkas diketik.

| Singkatan | Resource lengkap |
| --- | --- |
| `po` | `pods` |
| `deploy` | `deployments` |
| `svc` | `services` |
| `ing` | `ingresses` |
| `ns` | `namespaces` |
| `no` | `nodes` |
| `cm` | `configmaps` |
| `pvc` | `persistentvolumeclaims` |
| `sts` | `statefulsets` |
| `ds` | `daemonsets` |
| `cj` | `cronjobs` |
| `rs` | `replicasets` |

## Panduan terkait di nixkom.id

Jika kamu ingin memperkuat pemahaman dasar container, jaringan, dan troubleshooting memori sebelum mengelola Kubernetes, baca panduan berikut:

- [Mengenal Docker dan alur development dari laptop ke VPS](/posts/docker-cicd-arsitektur/)
- [Memahami Jaringan Docker, Kubernetes, dan VPC Cloud untuk Developer](/posts/net-dev-jaringan-docker-vpc-cloud/)
- [Reverse Proxy dan Load Balancer (Nginx, Caddy, Traefik) untuk Developer](/posts/net-dev-reverse-proxy-load-balancer/)
- [RAM Penuh & Service Mati Mendadak (OOM Killer): Cara Cek & Mengamankannya](/posts/troubleshoot-ram-habis-oom-killer/)
