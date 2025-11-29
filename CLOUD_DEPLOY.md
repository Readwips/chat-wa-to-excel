# ☁️ Cloud Deployment Guide

## Masalah yang Sering Terjadi

Error `Missing X server or $DISPLAY` terjadi karena Puppeteer mencoba menjalankan browser non-headless di Linux tanpa display server.

## ✅ Solusi yang Sudah Diterapkan

1. **Auto-detect cloud environment** - Aplikasi otomatis mendeteksi apakah berjalan di cloud
2. **Headless mode untuk cloud** - Menggunakan `headless: 'new'` di cloud
3. **Puppeteer args yang tepat** - Menambahkan `--single-process` dan args lainnya untuk Linux

## 🚀 Deploy ke Railway

### 1. Setup di Railway Dashboard

1. Buat project baru di [Railway](https://railway.app)
2. Connect GitHub repository
3. Railway akan otomatis detect `railway.json` atau `package.json`

### 2. Environment Variables

Tambahkan di Railway dashboard:
```
GOOGLE_SHEETS_ID=1DfASlEzMlpCirmkPSMJFC76-NOaLzGivuM9upEBxXEQ
GOOGLE_CREDENTIALS_PATH=./credentials.json
NODE_ENV=production
```

### 3. Upload credentials.json

- Via Railway dashboard → Variables → Add File
- Atau via Railway CLI:
```bash
railway variables set GOOGLE_CREDENTIALS="$(cat credentials.json)"
```

### 4. Deploy

Railway akan otomatis:
- Install dependencies
- Build aplikasi
- Jalankan `npm start`

## 🚀 Deploy ke Render

### 1. Setup di Render Dashboard

1. Buat Web Service baru di [Render](https://render.com)
2. Connect GitHub repository
3. Render akan detect `render.yaml`

### 2. Environment Variables

Tambahkan di Render dashboard (sama seperti Railway)

### 3. Build Settings

Render akan otomatis menggunakan:
- **Build Command:** `npm install`
- **Start Command:** `npm start`

## 🔧 Troubleshooting

### Error: "Missing X server or $DISPLAY"

✅ **Sudah diperbaiki** - Aplikasi sekarang auto-detect cloud dan menggunakan headless mode

### Error: "Failed to launch browser"

1. Pastikan dependencies Chromium terinstall (sudah ada di Dockerfile)
2. Cek log di dashboard untuk detail error
3. Pastikan `--single-process` ada di Puppeteer args

### QR Code tidak muncul di cloud

QR code akan muncul sebagai:
- ASCII art di terminal/logs
- Data URL yang bisa dibuka di browser

**Cara scan QR di cloud:**
1. Buka log di Railway/Render dashboard
2. Copy data URL yang muncul (format: `data:image/png;base64,...`)
3. Paste di browser → gambar QR akan muncul
4. Scan dengan WhatsApp

### Session hilang setelah restart

- Session tersimpan di folder `sessions/`
- Pastikan folder `sessions/` tidak di-delete
- Railway/Render biasanya persist volume, tapi cek di dashboard

## 📝 Checklist Sebelum Deploy

- [ ] File `credentials.json` sudah valid
- [ ] Google Sheet sudah di-share ke service account
- [ ] Environment variables sudah disetup
- [ ] File `railway.json` atau `render.yaml` ada (optional)
- [ ] Kode sudah di-push ke GitHub

## 🎯 Quick Deploy Commands

### Railway CLI:
```bash
railway login
railway init
railway up
```

### Render CLI:
```bash
render deploy
```

---

**Setelah deploy, aplikasi akan berjalan 24/7 di cloud!** 🎉

