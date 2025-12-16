# WhatsApp to Google Sheets Automation

Sistem otomatis untuk memasukkan pesan WhatsApp ke Google Sheets secara real-time.

## Fitur

- ✅ Mendeteksi pesan WhatsApp masuk secara otomatis
- ✅ Mengekstrak item dan jumlah dari pesan (contoh: "mau pesan bawang merah 8 bawang putih 2")
- ✅ Menyimpan data ke Google Sheets secara otomatis
- ✅ Mendukung berbagai format pesan

## Prerequisites

1. **Node.js** (v14 atau lebih baru)
2. **Akun Google** dengan akses ke Google Sheets
3. **WhatsApp** yang bisa di-scan untuk QR code

## Setup

### 1. Install Dependencies

```bash
npm install
```

### 2. Setup Google Sheets API

#### a. Buat Google Cloud Project

1. Buka [Google Cloud Console](https://console.cloud.google.com/)
2. Buat project baru atau pilih project yang sudah ada
3. Aktifkan **Google Sheets API**

#### b. Buat Service Account

1. Pergi ke **IAM & Admin** > **Service Accounts**
2. Klik **Create Service Account**
3. Beri nama (contoh: "whatsapp-sheets-bot")
4. Klik **Create and Continue**
5. Skip role untuk sekarang, klik **Done**

#### c. Buat Key untuk Service Account

1. Klik service account yang baru dibuat
2. Pergi ke tab **Keys**
3. Klik **Add Key** > **Create new key**
4. Pilih format **JSON**
5. Download file JSON (simpan dengan aman!)

#### d. Setup Google Sheet

1. Buat Google Sheet baru atau gunakan yang sudah ada
2. **Share** sheet tersebut dengan email service account (dari file JSON, field `client_email`)
3. Berikan akses **Editor**

#### e. Dapatkan Sheet ID

Dari URL Google Sheet:
```
https://docs.google.com/spreadsheets/d/SHEET_ID_HERE/edit
```
Copy `SHEET_ID_HERE` sebagai Sheet ID Anda dan simpan di `.env`
(`GOOGLE_SHEETS_ID`). Jangan membagikan ID milik spreadsheet produksi di repo
publik.

### 3. Letakkan File JSON Credentials

**Cara termudah (REKOMENDASI):**

1. Download file JSON dari Google Cloud Console (dari langkah 2c di atas)
2. **Letakkan file JSON tersebut di folder proyek ini** (folder `C:\CDIG\3.1`)
3. **Rename file menjadi:** `credentials.json`

   Contoh: Jika file aslinya bernama `my-project-12345-abcde.json`, rename menjadi `credentials.json`

4. Pastikan file berada di lokasi yang sama dengan `index.js`:
   ```
   C:\CDIG\3.1\
   ├── index.js
   ├── credentials.json  ← File JSON di sini! (JANGAN di-commit)
   ├── package.json
   └── ...
   ```

### 4. Konfigurasi Environment Variables

1. Buat file `.env` di folder proyek (copy dari `env.example`):
```bash
copy env.example .env
```

2. Edit file `.env` dan isi dengan Sheet ID Anda (jangan commit file ini):

```env
# Google Sheets Configuration
GOOGLE_SHEETS_ID=your-google-sheet-id
GOOGLE_SHEETS_RANGE=Sheet1!A:F

# Opsi 1: Gunakan file JSON (LEBIH MUDAH - rekomendasi)
GOOGLE_CREDENTIALS_PATH=./credentials.json

# Opsi 2: Atau gunakan environment variables (jika tidak pakai file JSON)
# GOOGLE_SERVICE_ACCOUNT_EMAIL=your-service-account@project.iam.gserviceaccount.com
# GOOGLE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\nYour private key here\n-----END PRIVATE KEY-----\n"
```

**Catatan:** Jika Anda sudah meletakkan file `credentials.json` di folder proyek, tidak perlu mengisi `GOOGLE_SERVICE_ACCOUNT_EMAIL` dan `GOOGLE_PRIVATE_KEY`. Aplikasi akan otomatis membaca dari file JSON.

## Cara Menjalankan

1. Jalankan aplikasi:
```bash
npm start
```

2. Scan QR Code yang muncul di terminal dengan WhatsApp Anda
3. Setelah terhubung, aplikasi akan mulai mendengarkan pesan masuk

## Format Pesan yang Didukung

Aplikasi dapat mengenali berbagai format pesan:

- ✅ "mau pesan bawang merah 8 bawang putih 2"
- ✅ "pesan: bawang merah 5, bawang putih 3"
- ✅ "order: 10 bawang merah, 2 bawang putih"
- ✅ "beli 5 bawang merah dan 3 bawang putih"
- ✅ "bawang merah 8, bawang putih 2"

## Struktur Data di Google Sheets

Data akan disimpan dengan kolom berikut:
- **Waktu**: Timestamp pesan
- **Pengirim**: Nama kontak WhatsApp
- **Nomor HP**: Nomor telepon pengirim
- **Pesan Asli**: Isi pesan lengkap
- **Item**: Nama item yang dipesan
- **Jumlah**: Jumlah item

Setiap item akan ditulis dalam baris terpisah.

## Troubleshooting

### QR Code tidak muncul
- Pastikan terminal mendukung QR code display
- Coba jalankan ulang aplikasi

### QR hanya menampilkan teks acak (bukan gambar)
1. Pastikan Google Chrome sudah terpasang. Secara default aplikasi memakai `C:\Program Files\Google\Chrome\Application\chrome.exe`. Jika berbeda, set env `CHROME_PATH` dengan lokasi Chrome di komputer Anda.
2. Hapus folder `sessions/`, `.wwebjs_auth/`, `.wwebjs_cache/`, serta `node_modules/.cache/puppeteer`, lalu jalankan ulang `npm start`.
3. Jalankan terminal sebagai Administrator agar Chrome bisa membuat cache tanpa kendala izin.
4. Gunakan versi terbaru `whatsapp-web.js` dan `puppeteer` dengan `npm install whatsapp-web.js@latest puppeteer@latest`.
5. Setelah langkah di atas, jendela Chrome (non-headless) akan muncul dan menampilkan QR asli yang bisa discan langsung.

### Error autentikasi Google
- Pastikan Service Account email sudah di-share ke Google Sheet
- Pastikan format `GOOGLE_PRIVATE_KEY` benar (dengan `\n` untuk newline)
- Pastikan Google Sheets API sudah diaktifkan

### Pesan tidak terdeteksi
- Pastikan pesan mengandung kata kunci: "pesan", "order", "beli", "mau", dll
- Format harus: `[jumlah] [nama item]` atau `[nama item] [jumlah]`

## Catatan Keamanan

- ⚠️ Jangan commit file `.env` atau `credentials.json` (sudah di-ignore di `.gitignore`)
- ⚠️ Simpan file Service Account JSON dengan aman di mesin lokal atau secret manager
- ⚠️ Jangan share credentials atau Sheet ID produksi di repository publik

## Lisensi

ISC

