# Tugas 12 — Full-Stack CRUD Product dengan JWT Authentication

Proyek ini sudah **jadi dan teruji** (backend & frontend sudah di-build dan
di-tes end-to-end: register → login → 401 tanpa token → CRUD produk dengan
token). Kamu tinggal menjalankannya di laptop, ambil screenshot sesuai daftar
di bawah, lalu susun laporannya.

## 📁 Struktur Folder

```
tugas12/
├── backend/     -> NestJS + TypeORM + JWT + bcrypt (API)
├── frontend/    -> React + Vite + React Router + Axios (UI)
└── Tugas12_JWT_Product_CRUD.postman_collection.json  -> import ke Postman
```

## 🚀 Cara Menjalankan

### 1. Backend (NestJS)

```bash
cd backend
npm install
npm run start:dev
```

- Backend akan jalan di **http://localhost:3000**
- Database default: **SQLite** (file `database.sqlite` otomatis dibuat, tidak
  perlu install MySQL). Kalau dosen mewajibkan MySQL, tinggal edit file
  `.env`:
  ```
  DB_TYPE=mysql
  DB_HOST=localhost
  DB_PORT=3306
  DB_USERNAME=root
  DB_PASSWORD=
  DB_DATABASE=nestjs_jwt_product_crud
  ```
  (pastikan MySQL server sudah jalan dan database sudah dibuat).
- Konfigurasi JWT ada di `.env` (`JWT_SECRET`, `JWT_EXPIRES_IN`).

### 2. Frontend (React + Vite)

Buka terminal baru:

```bash
cd frontend
npm install
npm run dev
```

- Frontend jalan di **http://localhost:5173**
- Buka browser ke alamat itu → akan diarahkan ke halaman `/login`.

### 3. Testing API dengan Postman

Import file `Tugas12_JWT_Product_CRUD.postman_collection.json` ke Postman.
Urutan request sudah diberi nomor (1–11): Register → Register Duplicate (409)
→ Login (token otomatis tersimpan ke variable) → Profile → Get Products tanpa
token (401) → Create/Get/Search/Update/Delete Product.

## ✅ Alur yang Sudah Diuji Berhasil

1. Register user baru → `201` + `accessToken`
2. Register email yang sama → `409 Conflict`
3. Login → `200` + `accessToken` + data user
4. Akses `GET /api/v1/products` **tanpa token** → `401 Unauthorized`
5. Akses `GET/POST/PUT/DELETE /api/v1/products` **dengan token** → berhasil
6. Password user tersimpan ter-hash (bcrypt), bukan plain text
7. Frontend: Login/Register page, Protected Route, Axios interceptor otomatis
   menyisipkan token, Logout, error 401 auto-redirect ke `/login`

## 📸 Checklist Screenshot untuk Laporan (sesuai modul)

Jalankan backend & frontend, lalu ambil screenshot berikut:

- [ ] 1. Register berhasil (Postman/response) + Register gagal (email duplikat, 409)
- [ ] 2. Login berhasil (Postman/response) + Login gagal (password salah, 401)
- [ ] 3. Response login yang memperlihatkan `accessToken` (JWT)
- [ ] 4. Protected endpoint (GET/POST/PUT/DELETE `/api/v1/products`) **dengan** token → berhasil
- [ ] 5. Protected endpoint **tanpa** token → `401 Unauthorized`
- [ ] 6. Halaman Login di frontend (`http://localhost:5173/login`)
- [ ] 7. Halaman Register di frontend (`/register`)
- [ ] 8. Halaman utama/produk (`/products`) — hanya bisa diakses setelah login
- [ ] 9. Console browser (F12) yang menunjukkan Axios interceptor mengirim
      header `Authorization: Bearer ...`
- [ ] 10. Contoh error 401 (misalnya hapus token manual di localStorage lalu
      refresh) yang otomatis redirect ke halaman login
- [ ] 11. Isi tabel `users` di database (`database.sqlite`, buka pakai
      **DB Browser for SQLite**, atau tabel di MySQL kalau pakai `DB_TYPE=mysql`)
      — pastikan kolom `password` terlihat ter-hash (contoh: `$2b$10$...`)

## 🧠 Penjelasan Kode Singkat (untuk bagian "Penjelasan Kode" di laporan)

**1. Flow autentikasi JWT (backend)** — `src/auth/auth.service.ts`
Saat register, password di-hash dengan bcrypt (`bcrypt.hash(password, 10)`)
sebelum disimpan. Saat login, password yang diinput dibandingkan dengan hash
tersimpan (`bcrypt.compare`). Jika cocok, backend membuat JWT
(`jwtService.sign(payload)`) berisi `sub` (id user), `email`, `name`, lalu
mengembalikannya sebagai `accessToken`.

**2. Cara kerja JWT Guard** — `src/auth/jwt-auth.guard.ts`
Guard ini adalah `CanActivate` yang berjalan sebelum controller diproses. Ia
mengambil token dari header `Authorization: Bearer <token>`, memverifikasinya
dengan `jwtService.verifyAsync()` memakai `JWT_SECRET`. Jika token tidak ada
atau tidak valid/kedaluwarsa → melempar `UnauthorizedException` (401). Jika
valid → payload token ditempel ke `request.user` supaya bisa dipakai di
controller.

**3. Cara kerja Axios interceptor** — `src/api/axiosInstance.js` (frontend)
*Request interceptor* mengambil `accessToken` dari `localStorage` dan
menambahkannya otomatis ke header setiap request keluar, sehingga kita tidak
perlu menulis header manual di setiap pemanggilan API. *Response interceptor*
memantau setiap balasan API; kalau backend membalas `401`, token dihapus dari
`localStorage` dan user diarahkan paksa ke halaman login.

**4. Cara kerja ProtectedRoute di frontend** — `src/components/ProtectedRoute.jsx`
Komponen ini membungkus route yang butuh login (`/products`). Sebelum
merender halaman, ia mengecek apakah `accessToken` ada di `localStorage`.
Kalau tidak ada, ia mengarahkan (`<Navigate>`) ke `/login` alih-alih
menampilkan halaman produk.

## 📝 Contoh Poin Kesimpulan (boleh dipakai/dikembangkan di laporan)

1. JWT memungkinkan autentikasi stateless — server tidak perlu menyimpan
   session, cukup memverifikasi tanda tangan token pada setiap request.
2. Kombinasi bcrypt (hashing password) dan JWT Guard di backend memastikan
   data sensitif tidak tersimpan dalam bentuk plain text dan endpoint CRUD
   hanya bisa diakses oleh pengguna yang sudah terautentikasi.
3. Axios interceptor di frontend menyederhanakan pengelolaan token —
   penambahan header otomatis dan penanganan sesi kedaluwarsa (401) dilakukan
   di satu tempat terpusat, tidak perlu diulang di setiap komponen.

## 📦 Yang Perlu Ditambahkan Sendiri Sebelum Upload Laporan

- Link GitHub repository (buat repo baru, push folder `backend` dan
  `frontend`, lalu jadikan public).
- Screenshot sesuai checklist di atas.
- Halaman judul (Nama, NIM, Kelas, Judul Tugas) sesuai format akademik.

Selamat mengerjakan! 🎉
