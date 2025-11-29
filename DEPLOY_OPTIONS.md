# 🚀 Opsi Deploy - Aplikasi Berjalan 24/7

Ada beberapa cara agar aplikasi WhatsApp bot Anda berjalan terus tanpa harus menyalakan PC/laptop:

---

## ✅ **OPSI 1: PM2 Process Manager (MUDAH - Rekomendasi untuk PC Lokal)**

PM2 adalah process manager yang bisa menjalankan aplikasi di background dan auto-restart jika crash.

### Install PM2:
```bash
npm install -g pm2
```

### Jalankan aplikasi dengan PM2:
```bash
pm2 start index.js --name whatsapp-bot
```

### Command PM2 yang berguna:
```bash
# Lihat status
pm2 status

# Lihat log
pm2 logs whatsapp-bot

# Restart aplikasi
pm2 restart whatsapp-bot

# Stop aplikasi
pm2 stop whatsapp-bot

# Hapus dari PM2
pm2 delete whatsapp-bot

# Auto-start saat Windows boot (opsional)
pm2 startup
pm2 save
```

**Keuntungan:**
- ✅ Mudah setup
- ✅ Auto-restart jika crash
- ✅ Bisa lihat log
- ✅ Tidak perlu install software tambahan

**Kekurangan:**
- ❌ PC tetap harus menyala
- ❌ Jika mati listrik, aplikasi mati

---

## ✅ **OPSI 2: Deploy ke Cloud (TERBAIK - PC Bisa Dimatikan)**

Deploy aplikasi ke server cloud sehingga berjalan 24/7 tanpa perlu PC menyala.

### **A. Railway.app (Gratis - Paling Mudah)**

1. **Daftar di [Railway.app](https://railway.app)** (gratis dengan credit)

2. **Buat project baru** → Connect GitHub atau upload project

3. **Setup Environment Variables:**
   - `GOOGLE_SHEETS_ID=1DfASlEzMlpCirmkPSMJFC76-NOaLzGivuM9upEBxXEQ`
   - `GOOGLE_CREDENTIALS_PATH=./credentials.json`
   - Upload file `credentials.json` ke Railway

4. **Deploy!** Railway akan otomatis menjalankan `npm start`

**Keuntungan:**
- ✅ Gratis untuk mulai
- ✅ Mudah setup
- ✅ Auto-deploy dari GitHub
- ✅ PC bisa dimatikan

---

### **B. Render.com (Gratis)**

1. **Daftar di [Render.com](https://render.com)**

2. **Buat Web Service baru**

3. **Setup:**
   - Build Command: `npm install`
   - Start Command: `npm start`
   - Environment Variables: sama seperti Railway

4. **Upload credentials.json** via Environment atau file upload

**Keuntungan:**
- ✅ Gratis tier tersedia
- ✅ Mudah digunakan
- ✅ PC bisa dimatikan

---

### **C. VPS (Virtual Private Server)**

Jika ingin kontrol penuh, sewa VPS murah seperti:
- **DigitalOcean** ($5/bulan)
- **Vultr** ($5/bulan)
- **Linode** ($5/bulan)
- **Contabo** (lebih murah, sekitar $3-4/bulan)

Setup di VPS:
```bash
# Install Node.js
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt-get install -y nodejs

# Install PM2
sudo npm install -g pm2

# Clone/upload project
# Setup .env dan credentials.json

# Jalankan dengan PM2
pm2 start index.js --name whatsapp-bot
pm2 startup
pm2 save
```

**Keuntungan:**
- ✅ Kontrol penuh
- ✅ Bisa install apapun
- ✅ Lebih stabil

**Kekurangan:**
- ❌ Perlu bayar (tapi murah)
- ❌ Perlu setup manual

---

## ✅ **OPSI 3: Windows Service (Untuk PC Lokal)**

Mengubah aplikasi menjadi Windows Service sehingga berjalan di background.

### Install node-windows:
```bash
npm install -g node-windows
```

### Buat file `install-service.js`:
```javascript
const Service = require('node-windows').Service;
const svc = new Service({
  name: 'WhatsApp Bot Service',
  description: 'WhatsApp to Google Sheets Bot',
  script: require('path').join(__dirname, 'index.js')
});

svc.on('install', function(){
  svc.start();
});

svc.install();
```

### Jalankan (sebagai Administrator):
```bash
node install-service.js
```

**Keuntungan:**
- ✅ Berjalan sebagai service Windows
- ✅ Auto-start saat boot

**Kekurangan:**
- ❌ PC tetap harus menyala
- ❌ Setup lebih kompleks

---

## 🎯 **REKOMENDASI SAYA:**

1. **Untuk testing/development:** Gunakan **PM2** (Opsi 1)
2. **Untuk production 24/7:** Deploy ke **Railway** atau **Render** (Opsi 2A/2B)
3. **Jika butuh kontrol penuh:** Sewa **VPS** (Opsi 2C)

---

## 📝 **Catatan Penting untuk Cloud Deployment:**

1. **WhatsApp Web Session:**
   - Session akan tersimpan di server cloud
   - Jika server restart, mungkin perlu scan QR lagi
   - Pastikan session folder (`sessions/`) tidak di-delete

2. **Chrome/Chromium:**
   - Di cloud, perlu install Chromium
   - Update `puppeteer` config untuk headless mode
   - Railway/Render biasanya sudah include Chromium

3. **Environment Variables:**
   - Jangan commit `.env` ke GitHub
   - Setup semua env vars di platform cloud

4. **File credentials.json:**
   - Upload via dashboard cloud platform
   - Atau gunakan environment variables untuk private key

---

## 🚀 **Quick Start dengan Railway (Paling Mudah):**

1. Install Railway CLI:
```bash
npm i -g @railway/cli
```

2. Login:
```bash
railway login
```

3. Init project:
```bash
railway init
```

4. Deploy:
```bash
railway up
```

5. Setup environment variables di Railway dashboard

6. Upload `credentials.json` via Railway dashboard

**Selesai!** Aplikasi akan berjalan 24/7 di cloud! 🎉

