# Panduan Docker & Multi-Database

Aplikasi portal sekolah ini dapat dijalankan secara penuh di Docker Engine menggunakan **SQLite bawaan (zero-config)**, **PostgreSQL**, **MySQL / MariaDB**, **JSON File Store**, atau **Firebase Firestore**.

---

## 1. Build & Push ke Docker Hub

Untuk mempublikasikan image ke akun Docker Hub Anda:

```bash
# Login ke Docker Hub
docker login

# Build image (ganti username-anda dengan akun Docker Hub Anda)
docker build -t username-anda/smk-bakti-nusantara:latest .

# Push ke Docker Hub
docker push username-anda/smk-bakti-nusantara:latest
```

Untuk build multi-arsitektur (Linux amd64 + arm64/Apple Silicon):

```bash
docker buildx build --platform linux/amd64,linux/arm64 \
  -t username-anda/smk-bakti-nusantara:latest --push .
```

### Build & Push Otomatis via GitHub Actions

Repositori ini sudah menyertakan workflow **`.github/workflows/docker-publish.yml`** yang otomatis menguji TypeScript, membangun image multi-arsitektur (`linux/amd64` dan `linux/arm64`), memberi tag otomatis, lalu mem-push ke Docker Hub.

1. Buka repositori GitHub Anda -> **Settings -> Secrets and variables -> Actions**.
2. Tambahkan **Repository Secrets**:
   - `DOCKERHUB_USERNAME`: username Docker Hub Anda.
   - `DOCKERHUB_TOKEN`: Access Token Docker Hub (buat di *Docker Hub -> Account Settings -> Security*).
3. *(Opsional)* Tambahkan **Repository Variable** `DOCKERHUB_IMAGE` (misal `username/smk-bakti-nusantara`) jika ingin memakai nama repositori Docker Hub kustom (bawaan: `<DOCKERHUB_USERNAME>/<nama-repo-github>`).
4. **Penamaan Tag Otomatis**:
   - Push ke branch `main`/`master`: otomatis menghasilkan `:latest`, `:main`, `:build-<nomor>`, `:YYYYMMDD-<sha>`, dan `:sha-<commit>`.
   - Push Git Tag versi (misal `git tag v1.0.0 && git push origin v1.0.0`): otomatis menghasilkan `:1.0.0`, `:1.0`, `:v1.0.0`, `:latest`, dan `:sha-<commit>`.
   - Jalankan manual dari tab **Actions -> Build & Push Docker Hub -> Run workflow** jika ingin menambahkan `custom_tag` opsional.

---

## 2. Menjalankan Langsung dari Docker Hub (1 Perintah)

Pengguna akhir cukup menjalankan perintah berikut (database SQLite & folder upload otomatis dibuat):

```bash
docker run -d \
  --name smk-portal \
  -p 3000:3000 \
  -e DB_DRIVER=sqlite \
  -e ADMIN_PASSWORD="password-admin-kuat" \
  -v smk_data:/app/data \
  -v smk_uploads:/app/uploads \
  --restart unless-stopped \
  username-anda/smk-bakti-nusantara:latest
```

Lalu buka:
- **Portal Publik**: `http://localhost:3000`
- **Panel Admin (`/su`)**: `http://localhost:3000/su`

> **Catatan**: Jika `ADMIN_PASSWORD` tidak diisi saat menjalankan kontainer, pada kunjungan pertama ke `/su`, admin akan diminta membuat password admin baru (First-Run Claim).

---

## 3. Menjalankan dengan Docker Compose

### A. Mode Default (SQLite Terpadu — Paling Praktis)
```bash
docker compose up -d
```

### B. Mode PostgreSQL
Buat file `.env` di sebelah `docker-compose.yml` (atau kirim lewat environment):
```bash
DB_DRIVER=postgres \
POSTGRES_PASSWORD=password_kuat_anda \
DATABASE_URL=postgres://smk_admin:password_kuat_anda@postgres:5432/smk_portal \
ADMIN_PASSWORD=password_admin_su \
docker compose --profile postgres up -d
```

### C. Mode MySQL / MariaDB
```bash
DB_DRIVER=mysql \
MYSQL_PASSWORD=password_kuat_anda \
MYSQL_ROOT_PASSWORD=root_password_kuat_anda \
MYSQL_URL=mysql://smk_admin:password_kuat_anda@mysql:3306/smk_portal \
ADMIN_PASSWORD=password_admin_su \
docker compose --profile mysql up -d
```

### D. Mode JSON File Store atau Firestore
```bash
DB_DRIVER=json docker compose up -d
# atau untuk menggunakan Firebase Firestore:
DB_DRIVER=firestore docker compose up -d
```

---

## 4. Berpindah Database dari Panel `/su`

Setelah masuk ke `/su` -> tab **Database & Docker**, admin juga dapat:
1. Menguji koneksi ke SQLite, PostgreSQL, MySQL/MariaDB, JSON File Store, atau Firebase Firestore.
2. Memilih opsi **Migrasi data website saat ini ke database tujuan** agar seluruh konten, tema, jurusan, berita, video, kegiatan, dan media ikut disalin ke database baru.
3. Mengunggah gambar/video/PDF pada tab **Storage Media** yang otomatis tersimpan di volume `/app/uploads` saat memakai database self-hosted.
