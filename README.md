# Pemrograman Web — Back-End Node.js, Express, MySQL & Session

Repositori ini berisi implementasi lengkap tugas praktikum mata kuliah **Pemrograman Web & Praktikum Pemrograman Web** dari Pertemuan 5, 6, 7, dan 9:

1. **`pertemuan-5/`** — Dasar Node.js & Express REST API Mahasiswa (penyimpanan *in-memory*, middleware *logger*, parameter & *query string*, validasi, serta penanganan status HTTP).
2. **`pertemuan-6/`** — Integrasi Express dengan Basis Data Relasional **MySQL** (`mysql2/promise` connection pool, query berparameter `?`, operasi CRUD penuh, serta penanganan galat terpusat).
3. **`pertemuan-7/`** — Halaman Web Front-End (`HTML`, `CSS`, `JavaScript` dengan `fetch`) yang terhubung ke API Express-MySQL, validasi sisi server, proteksi XSS (`textContent`), serta filter program studi.
4. **`pertemuan-9/`** — Autentikasi Pengguna: Fitur Register, Login, Logout, *Password Hashing* dengan `bcryptjs`, dan Manajemen Sesi dengan `express-session` + fitur ganti password.

---

## Prasyarat

- **Node.js** versi LTS (minimal v20, direkomendasikan v22+)
- **MySQL Server** atau **MariaDB** (melalui XAMPP, Laragon, atau MySQL Installer) & MySQL Workbench
- **Git**

---

## Cara Menjalankan Proyek

### 1. Clone Repositori
```bash
git clone <url-repositori-github-anda>
cd pemrograman-web-nodejs-express
```

### 2. Siapkan Database MySQL (Untuk Pertemuan 6, 7, dan 9)
Buka **MySQL Workbench** (atau terminal MySQL sebagai `root`), lalu jalankan skrip SQL yang tersedia pada masing-masing folder (`schema.sql`), atau jalankan `pertemuan-6/schema.sql` dan `pertemuan-9/schema.sql` untuk membuat database `kuliah_web`, user `webuser`, tabel `mahasiswa`, dan tabel `users`.

### 3. Jalankan Masing-Masing Proyek

#### A. Pertemuan 5 (API In-Memory)
```bash
cd pertemuan-5
npm install
npm start
```
Server berjalan di `http://localhost:3000`.

#### B. Pertemuan 6 (API Express + MySQL)
```bash
cd pertemuan-6
npm install
cp .env.example .env
npm start
```
> Sesuaikan isi `.env` dengan kredensial MySQL lokal Anda jika berbeda dari pengaturan default.

#### C. Pertemuan 7 (Full-Stack CRUD Mahasiswa)
```bash
cd pertemuan-7
npm install
cp .env.example .env
npm start
```
Buka browser ke `http://localhost:3000/`.

#### D. Pertemuan 9 (Autentikasi Register, Login & Session)
```bash
cd pertemuan-9
npm install
cp .env.example .env
```
Buat kunci acak untuk `SESSION_SECRET` pada file `.env` dengan perintah:
```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```
Tempel hasilnya ke `SESSION_SECRET` di `.env`, lalu jalankan:
```bash
npm start
```
Buka browser ke `http://localhost:3000/`.

---

## Catatan Keamanan Git
- Folder `node_modules/` dan file `.env` sudah didaftarkan di `.gitignore` agar tidak ikut terunggah ke GitHub.
- Gunakan `.env.example` sebagai templat variabel lingkungan untuk kolaborator lain.
