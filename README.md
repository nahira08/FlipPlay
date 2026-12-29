
# FlipPlay - Media Catalog & Creator Studio

FlipPlay merupakan aplikasi katalog film, anime, dan series berbasis web yang mengintegrasikan frontend Vanilla JavaScript dengan REST API Laravel.

Project ini dikembangkan untuk memenuhi Demo Modul 4, 5, dan 6 Praktikum Pemrograman Web.

## Features

### User
- Register dan login.
- Melihat katalog film, anime, dan series.
- Melihat detail media.
- Pencarian media berdasarkan judul.
- Filter media berdasarkan genre.
- Menambahkan media ke My Collection.
- Melihat daftar My Collection.
- Menghapus media dari My Collection.
- Logout.

### Creator
- Mengakses Creator Studio.
- Melihat daftar media.
- Menambahkan media baru.
- Mengubah data media.
- Menghapus media.
- Upload dan preview thumbnail.
- Menampilkan thumbnail melalui URL dari API.

### System
- JWT Authentication.
- Role-Based Access Control.
- Creator Route Guard.
- REST API Integration.
- Centralized API Fetch.
- Loading State.
- Error Handling.
- Field Validation.
- Responsive Design.
- Postman API Testing.

## Tech Stack

- HTML5
- CSS3
- Vanilla JavaScript
- PHP
- Laravel
- MySQL
- JWT Authentication
- Postman
- Laragon
- Visual Studio Code
- Five Server

## Installation

### Backend

1. Clone repository:

   ```bash
   git clone https://github.com/nahira08/FlipPlay.git
   ```

2. Masuk ke folder project:

   ```bash
   cd FlipPlay
   ```

3. Install dependency Laravel:

   ```bash
   composer install
   ```

4. Salin file `.env.example` menjadi `.env`.

   Untuk Windows PowerShell:

   ```powershell
   Copy-Item .env.example .env
   ```

5. Buat database MySQL dengan nama:

   ```text
   flipplay
   ```

6. Sesuaikan konfigurasi database pada file `.env`:

   ```env
   DB_CONNECTION=mysql
   DB_HOST=127.0.0.1
   DB_PORT=3306
   DB_DATABASE=flipplay
   DB_USERNAME=root
   DB_PASSWORD=
   ```

7. Generate application key:

   ```bash
   php artisan key:generate
   ```

8. Generate JWT secret:

   ```bash
   php artisan jwt:secret
   ```

9. Jalankan migration dan seeder:

   ```bash
   php artisan migrate --seed
   ```

10. Jalankan seeder Creator:

    ```bash
    php artisan db:seed --class=CreatorSeeder
    ```

11. Buat symbolic link untuk penyimpanan file:

    ```bash
    php artisan storage:link
    ```

12. Jalankan backend:

    ```bash
    php artisan serve
    ```

Backend URL:

```text
http://127.0.0.1:8000
```

### Frontend

1. Buka folder `frontend` menggunakan Visual Studio Code.
2. Pastikan extension Five Server sudah terpasang.
3. Buka file `index.html` menggunakan Five Server.
4. Pastikan konfigurasi `API_BASE_URL` pada `frontend/js/config.js` sesuai dengan alamat backend.

Konfigurasi API:

```javascript
const API_BASE_URL = "http://127.0.0.1:8000/api";
```

Frontend URL:

```text
http://localhost:5500
```

## Demo Accounts

Akun berikut disediakan untuk pengujian lokal.

| Role | Email | Password |
|------|-------|----------|
| User | nahira@example.com | password123 |
| User | alex@example.com | password123 |
| Creator | creator@example.com | Creator12345 |

**Catatan:**
- Akun User dibuat melalui `FlipPlaySeeder`.
- Akun Creator dibuat melalui `CreatorSeeder`.
- Jalankan kedua seeder sesuai langkah instalasi di atas.
- Akun baru yang mendaftar melalui halaman Register otomatis mendapatkan role User.

## API Documentation

Base URL:

```text
http://127.0.0.1:8000/api
```

### Authentication

| Method | Endpoint | Auth | Role | Description |
|--------|----------|------|------|-------------|
| POST | /auth/register | No | Public | Register user baru |
| POST | /auth/login | No | Public | Login dan mendapatkan JWT |
| GET | /auth/me | Yes | User/Creator | Mendapatkan profil pengguna |
| POST | /auth/logout | Yes | User/Creator | Mengakhiri sesi login |

### Media

| Method | Endpoint | Auth | Role | Description |
|--------|----------|------|------|-------------|
| GET | /media | No | Public | Menampilkan katalog media |
| GET | /media/{id} | No | Public | Menampilkan detail media |
| GET | /creator/media | Yes | Creator | Menampilkan daftar media Creator |
| POST | /creator/media | Yes | Creator | Menambahkan media |
| GET | /creator/media/{id} | Yes | Creator | Menampilkan detail media |
| PATCH | /creator/media/{id} | Yes | Creator | Memperbarui media |
| DELETE | /creator/media/{id} | Yes | Creator | Menghapus media |

### My Collection

| Method | Endpoint | Auth | Role | Description |
|--------|----------|------|------|-------------|
| GET | /users/{user}/collection | Yes | Owner User | Melihat koleksi pribadi |
| POST | /users/{user}/collection | Yes | Owner User | Menambahkan media ke koleksi |
| DELETE | /users/{user}/collection/{media} | Yes | Owner User | Menghapus media dari koleksi |

### User Management

| Method | Endpoint | Auth | Role | Description |
|--------|----------|------|------|-------------|
| GET | /users | Yes | Creator | Menampilkan daftar pengguna |

### Authentication Header

Protected routes memerlukan JWT Bearer Token.

```http
Authorization: Bearer <token>
Accept: application/json
```

### File Upload

Penambahan media menggunakan `multipart/form-data` dengan field:

| Field | Type | Description |
|-------|------|-------------|
| title | Text | Judul media |
| genre | Text | Genre media |
| year | Number | Tahun rilis |
| type | Text | Jenis media |
| thumbnail_path | File | Gambar thumbnail |

Untuk memperbarui media menggunakan upload file, gunakan POST dengan FormData dan `_method=PATCH`.

## HTTP Status Codes

| Code | Description |
|------|-------------|
| 200 | OK |
| 201 | Created |
| 401 | Unauthenticated / Invalid credentials |
| 403 | Forbidden |
| 404 | Not Found |
| 409 | Conflict / Media already exists in collection |
| 422 | Validation Error |
| 500 | Internal Server Error |

## Postman Collection

Project menyediakan Postman Collection untuk pengujian REST API.

File:

```text
docs/FlipPlay.postman_collection.json
```

Collection mencakup pengujian:

- Authentication: Register, Login, Profile, dan Logout.
- Media: Get All Media, Search, dan Detail.
- Creator Studio: Create, Read, Update, dan Delete Media.
- My Collection: Get, Add, dan Remove Media.

Untuk menjalankan pengujian:

1. Jalankan backend Laravel.
2. Buka Postman.
3. Klik Import.
4. Pilih file `docs/FlipPlay.postman_collection.json`.
5. Jalankan request sesuai urutan pengujian.

## Project Structure

```text
FlipPlay/
├── app/
│   ├── Http/
│   │   ├── Controllers/
│   │   ├── Middleware/
│   │   ├── Requests/
│   │   └── Resources/
│   └── Models/
│
├── database/
│   ├── migrations/
│   └── seeders/
│
├── docs/
│   └── FlipPlay.postman_collection.json
│
├── frontend/
│   ├── css/
│   │   └── style.css
│   ├── js/
│   │   ├── config.js
│   │   ├── api.js
│   │   ├── auth.js
│   │   ├── home.js
│   │   ├── creator.js
│   │   ├── detail.js
│   │   └── collection.js
│   ├── index.html
│   ├── login.html
│   ├── register.html
│   ├── creator.html
│   ├── detail.html
│   └── collection.html
│
├── routes/
│   └── api.php
│
├── .env.example
├── .gitignore
└── README.md
```

## Author

Nur Aini

202410370110381

Informatics Engineering

Universitas Muhammadiyah Malang
