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
Copy `SHEET_ID_HERE` sebagai Sheet ID Anda.

**Sheet ID Anda:** `1DfASlEzMlpCirmkPSMJFC76-NOaLzGivuM9upEBxXEQ`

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
   ├── credentials.json  ← File JSON di sini!
   ├── package.json
   └── ...
   ```

### 4. Konfigurasi Environment Variables

1. Buat file `.env` di folder proyek (copy dari `env.example.txt`):
```bash
copy env.example.txt .env
```

2. Edit file `.env` dan isi dengan Sheet ID Anda:

```env
# Google Sheets Configuration
GOOGLE_SHEETS_ID=1DfASlEzMlpCirmkPSMJFC76-NOaLzGivuM9upEBxXEQ
GOOGLE_SHEETS_RANGE=A1:D1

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

Aplikasi dapat mengenali pesanan **hanya dengan melihat angka** dalam pesan. Tidak perlu kata kunci seperti "pesan", "order", dll.

**Format yang didukung:**

- ✅ "bawang merah 8 bawang putih 2"
- ✅ "8 bawang merah, 2 bawang putih"
- ✅ "bawang merah 5 dan bawang putih 3"
- ✅ "saya butuh 10 kg beras"
- ✅ "tolong kirim 2 botol minyak"
- ✅ "mau 5 bawang merah dan 3 bawang putih" (dengan atau tanpa kata kunci)

**Catatan:** Asalkan ada **angka** dalam pesan, aplikasi akan otomatis mendeteksi sebagai pesanan dan mengekstrak item beserta jumlahnya.

## Struktur Data di Google Sheets

Setiap pesanan akan membuat **tabel terpisah** dengan format berikut:

### Format Tabel per Pesanan:

```
┌───────────┬──────────────────┬──────┐
│ Waktu     │ [timestamp]      │      │
│ Pengirim  │ [nama pengirim]  │      │
│ No HP     │ [nomor HP]       │      │
├───────────┴──────────────────┴──────┤
│ PESANAN (header merged)              │
├───────────┬──────────────────┬──────┤
│ [jumlah]  │ [nama item]      │      │
│ [jumlah]  │ [nama item]      │      │
│ ...       │ ...              │      │
│ (min 5    │ baris)           │      │
├───────────┴──────────────────┴──────┤
│ Total     │ [total jumlah]   │      │
└───────────┴──────────────────┴──────┘
```

**Catatan:**
- Setiap pesanan membuat tabel baru dengan spacing 2 baris
- Minimal 5 baris untuk item (jika kurang, baris kosong ditambahkan)
- Total dihitung otomatis dari jumlah semua item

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
- Pastikan pesan mengandung **angka** (tidak perlu kata kunci)
- Format harus: `[jumlah] [nama item]` atau `[nama item] [jumlah]`
- Contoh: "bawang merah 8" atau "8 bawang merah"

## Catatan Keamanan

- ⚠️ Jangan commit file `.env` ke repository
- ⚠️ Simpan file Service Account JSON dengan aman
- ⚠️ Jangan share credentials dengan siapapun

## Lisensi

ISC

