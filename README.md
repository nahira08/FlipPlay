
# FlipPlay - Media Catalog & Creator Studio

FlipPlay merupakan aplikasi katalog film, anime, dan series berbasis web yang mengintegrasikan frontend Vanilla JavaScript dengan REST API Laravel.

Project ini dikembangkan untuk memenuhi Demo Modul 4, 5, dan 6 Praktikum Pemrograman Web.

## Features

### User
- Register dan login
- Melihat katalog media
- Pencarian berdasarkan judul
- Filter berdasarkan genre
- Logout

### Creator
- Mengakses Creator Studio
- Menambahkan media
- Mengubah data media
- Menghapus media
- Upload dan preview thumbnail

### System
- JWT Authentication
- Role-Based Access Control
- Route Guard
- REST API Integration
- Centralized API Fetch
- Loading State
- Error Handling
- Field Validation
- Responsive Design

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
- Five Server

## Installation

### Backend

1. Clone repository.
2. Jalankan composer install.
3. Salin .env.example menjadi .env.
4. Sesuaikan konfigurasi database MySQL.
5. Jalankan php artisan key:generate.
6. Jalankan php artisan jwt:secret.
7. Jalankan php artisan migrate.
8. Jalankan php artisan storage:link.
9. Jalankan php artisan serve.

Backend URL: http://127.0.0.1:8000

### Frontend

1. Buka folder frontend menggunakan VS Code.
2. Install extension Five Server.
3. Buka index.html menggunakan Five Server.

Frontend URL: http://localhost:5500

Pastikan API_BASE_URL pada frontend/js/config.js
sesuai dengan alamat backend.

## Demo Accounts

| Role | Email | Password |
|------|-------|----------|
| User | user.demo@example.com | UserDemo2026! |
| Creator | creator@example.com | FlipPlayTest2026! |

Akun tersebut diperuntukkan untuk pengujian lokal.
Akun user demo perlu didaftarkan terlebih dahulu.
Akun creator perlu disiapkan dengan role creator.

## API Documentation

Base URL: http://127.0.0.1:8000/api

| Method | Endpoint | Auth | Role | Description |
|--------|----------|------|------|-------------|
| POST | /auth/register | No | Public | Register user |
| POST | /auth/login | No | Public | Login user |
| GET | /auth/me | Yes | User/Creator | Get profile |
| POST | /auth/logout | Yes | User/Creator | Logout |
| GET | /media | No | Public | Get media catalog |
| GET | /media/{id} | No | Public | Get media details |
| GET | /creator/media | Yes | Creator | Get media list |
| POST | /creator/media | Yes | Creator | Create media |
| GET | /creator/media/{id} | Yes | Creator | Get media details |
| PATCH | /creator/media/{id} | Yes | Creator | Update media |
| DELETE | /creator/media/{id} | Yes | Creator | Delete media |

Protected routes require the following header:

Authorization: Bearer <token>

For updating media with a file upload, use POST with
FormData and _method=PATCH.

## HTTP Status Codes

| Code | Description |
|------|-------------|
| 200 | OK |
| 201 | Created |
| 401 | Unauthenticated / Invalid credentials |
| 403 | Forbidden |
| 404 | Not Found |
| 422 | Validation Error |
| 500 | Internal Server Error |

## Project Structure

flipplay-modul4/
├── app/
├── config/
├── database/
├── frontend/
│   ├── css/
│   │   └── style.css
│   ├── js/
│   │   ├── config.js
│   │   ├── api.js
│   │   ├── auth.js
│   │   ├── home.js
│   │   └── creator.js
│   ├── index.html
│   ├── login.html
│   ├── register.html
│   └── creator.html
├── routes/
├── .env.example
└── README.md

## Author

Nur Aini
202410370110381

Informatics Engineering
Universitas Muhammadiyah Malang
