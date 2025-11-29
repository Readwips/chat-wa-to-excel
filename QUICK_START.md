# ⚡ Quick Start - Pilih Metode Deploy

## 🎯 **OPSI TERCEPAT: PM2 (PC Harus Menyala)**

Jika PC/laptop Anda akan tetap menyala, gunakan PM2:

```bash
# 1. Install PM2
npm install -g pm2

# 2. Buat folder logs
mkdir logs

# 3. Jalankan
pm2 start ecosystem.config.js

# 4. Cek status
pm2 status

# 5. Lihat log
pm2 logs whatsapp-bot
```

**Selesai!** Aplikasi berjalan di background dan auto-restart jika crash.

---

## 🌐 **OPSI TERBAIK: Deploy ke Cloud (PC Bisa Dimatikan)**

### **Railway (Paling Mudah - Gratis)**

1. Daftar di [railway.app](https://railway.app)
2. Klik "New Project" → "Deploy from GitHub repo"
3. Connect repository Anda
4. Setup Environment Variables:
   - `GOOGLE_SHEETS_ID=1DfASlEzMlpCirmkPSMJFC76-NOaLzGivuM9upEBxXEQ`
   - `GOOGLE_CREDENTIALS_PATH=./credentials.json`
5. Upload `credentials.json` via Railway dashboard
6. Deploy!

**Selesai!** Aplikasi berjalan 24/7 di cloud, PC bisa dimatikan.

---

### **Render (Alternatif Gratis)**

1. Daftar di [render.com](https://render.com)
2. Klik "New" → "Web Service"
3. Connect GitHub repo
4. Setup:
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
5. Setup Environment Variables (sama seperti Railway)
6. Upload `credentials.json`
7. Deploy!

---

## 📋 **Checklist Sebelum Deploy ke Cloud:**

- [ ] File `credentials.json` sudah ada dan valid
- [ ] Google Sheet sudah di-share ke email service account
- [ ] Environment variables sudah disetup
- [ ] File `railway.json` atau `render.yaml` sudah ada (optional)

---

## 🔧 **Troubleshooting:**

### PM2 tidak jalan:
```bash
pm2 logs whatsapp-bot --err
```

### Cloud deployment gagal:
- Cek log di dashboard Railway/Render
- Pastikan `credentials.json` sudah di-upload
- Pastikan environment variables sudah benar

---

**Pilih salah satu metode di atas dan ikuti langkah-langkahnya!** 🚀

