# 🚀 Setup PM2 untuk Menjalankan Bot 24/7

## Langkah 1: Install PM2

Buka PowerShell sebagai Administrator dan jalankan:

```bash
npm install -g pm2
```

## Langkah 2: Buat Folder Logs

```bash
mkdir logs
```

## Langkah 3: Jalankan dengan PM2

```bash
npm run pm2:start
```

Atau:

```bash
pm2 start ecosystem.config.js
```

## Langkah 4: Cek Status

```bash
pm2 status
```

## Langkah 5: Lihat Log

```bash
npm run pm2:logs
```

Atau:

```bash
pm2 logs whatsapp-bot
```

## Langkah 6: Auto-Start saat Windows Boot (Opsional)

```bash
pm2 startup
pm2 save
```

Ini akan membuat aplikasi otomatis jalan saat Windows boot.

## Command Berguna Lainnya

```bash
# Restart aplikasi
npm run pm2:restart

# Stop aplikasi
npm run pm2:stop

# Hapus dari PM2
pm2 delete whatsapp-bot

# Monitor (real-time)
pm2 monit

# Cek info detail
pm2 info whatsapp-bot
```

## Troubleshooting

### Jika QR Code tidak muncul:
- Cek log: `pm2 logs whatsapp-bot`
- Pastikan Chrome terinstall di `C:\Program Files\Google\Chrome\Application\chrome.exe`
- Restart: `pm2 restart whatsapp-bot`

### Jika aplikasi crash:
- PM2 akan auto-restart
- Cek log untuk error: `pm2 logs whatsapp-bot --err`

### Hapus dari startup:
```bash
pm2 unstartup
```

---

**Catatan:** Dengan PM2, aplikasi akan berjalan di background. PC tetap harus menyala, tapi aplikasi akan auto-restart jika crash.

Untuk menjalankan tanpa PC menyala, gunakan opsi cloud deployment (Railway/Render/VPS).

