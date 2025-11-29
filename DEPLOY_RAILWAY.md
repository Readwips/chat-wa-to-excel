# 🚀 Deploy ke Railway - QR Code Online

Panduan lengkap untuk deploy aplikasi WhatsApp bot ke Railway dengan QR code yang bisa diakses online.

---

## ✅ **Yang Sudah Disiapkan:**

1. ✅ **Web server Express** - QR code bisa diakses via HTTP
2. ✅ **Auto-detect Railway** - Aplikasi otomatis detect environment cloud
3. ✅ **Public URL** - QR code bisa diakses dari mana saja (tidak hanya local)

---

## 📋 **Langkah-langkah Deploy:**

### **1. Push Kode ke GitHub**

```bash
git add .
git commit -m "Add web server for online QR code"
git push
```

### **2. Buat Project di Railway**

1. Buka [Railway.app](https://railway.app)
2. Login dengan GitHub
3. Klik **"New Project"**
4. Pilih **"Deploy from GitHub repo"**
5. Pilih repository Anda

### **3. Setup Environment Variables**

Di Railway dashboard, pergi ke **Variables** tab dan tambahkan:

```
GOOGLE_SHEETS_ID=1DfASlEzMlpCirmkPSMJFC76-NOaLzGivuM9upEBxXEQ
GOOGLE_CREDENTIALS_PATH=./credentials.json
NODE_ENV=production
```

### **4. Upload credentials.json**

**Opsi A: Via Railway Dashboard**
1. Di Railway dashboard → **Variables** tab
2. Klik **"Add File"** atau **"Raw Editor"**
3. Upload file `credentials.json`
4. Atau paste isi JSON ke editor

**Opsi B: Via Railway CLI**
```bash
# Install Railway CLI
npm i -g @railway/cli

# Login
railway login

# Link project
railway link

# Upload file
railway variables set GOOGLE_CREDENTIALS="$(cat credentials.json)"
```

### **5. Deploy**

Railway akan otomatis:
- ✅ Detect `railway.json`
- ✅ Install dependencies
- ✅ Build aplikasi
- ✅ Jalankan `npm start`

### **6. Dapatkan Public URL**

1. Di Railway dashboard → **Settings** tab
2. Klik **"Generate Domain"** untuk mendapatkan public URL
3. Atau gunakan custom domain jika ada

**Contoh URL:** `https://your-app-name.up.railway.app`

---

## 🔗 **Cara Menggunakan QR Code Online:**

### **Setelah Deploy:**

1. **Buka Railway dashboard** → **Deployments** → **View Logs**
2. Cari log yang menampilkan:
   ```
   🌐 Web server berjalan di port 3000
   📱 Buka link ini di browser untuk scan QR code:
      https://your-app-name.up.railway.app
   ```

3. **Buka link tersebut di browser** (bisa di HP atau komputer)
4. **QR code akan muncul** di halaman web
5. **Scan dengan WhatsApp:**
   - Buka WhatsApp di HP
   - Pengaturan → Perangkat Tertaut → Tautkan Perangkat
   - Scan QR code yang muncul di browser

### **Keuntungan:**

✅ **Bisa diakses dari mana saja** - Tidak perlu akses ke server  
✅ **QR code jelas** - Tampil besar di browser  
✅ **Mudah di-scan** - Bisa buka di HP dan scan langsung  
✅ **Session tersimpan** - Setelah scan pertama, tidak perlu scan lagi  

---

## 🔧 **Troubleshooting:**

### **QR Code tidak muncul di web:**

1. Cek log di Railway dashboard
2. Pastikan aplikasi sudah jalan (lihat log)
3. Refresh halaman web
4. Pastikan environment variable `PORT` tidak di-set manual (Railway set otomatis)

### **Error "Missing X server":**

✅ **Sudah diperbaiki** - Aplikasi auto-detect cloud dan menggunakan headless mode

### **Session hilang setelah restart:**

- Railway biasanya persist volume
- Cek di Railway dashboard → **Settings** → **Volumes**
- Pastikan folder `sessions/` tidak di-delete

### **Port tidak terbuka:**

- Railway otomatis set `PORT` environment variable
- Aplikasi sudah menggunakan `process.env.PORT || 3000`
- Tidak perlu set manual

---

## 📝 **Checklist Sebelum Deploy:**

- [ ] Kode sudah di-push ke GitHub
- [ ] File `credentials.json` sudah siap
- [ ] Google Sheet sudah di-share ke service account
- [ ] Environment variables sudah disetup di Railway
- [ ] `railway.json` sudah ada di repository

---

## 🎯 **Setelah Deploy Berhasil:**

1. ✅ Aplikasi berjalan 24/7 di Railway
2. ✅ QR code bisa diakses via public URL
3. ✅ Setelah scan, bot siap menerima pesan
4. ✅ Data otomatis tersimpan ke Google Sheets

---

## 💡 **Tips:**

1. **Simpan public URL** - Bookmark URL Railway untuk akses cepat
2. **Monitor logs** - Cek Railway dashboard untuk melihat aktivitas
3. **Backup session** - Jika perlu, backup folder `sessions/` dari Railway

---

**Selamat! Aplikasi Anda sekarang berjalan 24/7 di cloud dengan QR code yang bisa diakses online!** 🎉

