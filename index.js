require('dotenv').config();
const express = require('express');
const { Client, LocalAuth } = require('whatsapp-web.js');
const qrcodeTerminal = require('qrcode-terminal');
const QRCode = require('qrcode');
const { parseMessage } = require('./parser');
const { addToSheet } = require('./googleSheets');

// Setup Express server untuk serve QR code online
const app = express();
const PORT = process.env.PORT || 3000;

// Store QR code data
let currentQR = null;
let qrDataUrl = null;

// Serve QR code page
app.get('/', (req, res) => {
    if (!qrDataUrl) {
        return res.send(`
            <!DOCTYPE html>
            <html>
            <head>
                <meta charset="UTF-8">
                <title>WhatsApp Bot - Menunggu QR Code</title>
                <style>
                    body {
                        font-family: Arial, sans-serif;
                        display: flex;
                        align-items: center;
                        justify-content: center;
                        min-height: 100vh;
                        margin: 0;
                        background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                        color: white;
                        text-align: center;
                    }
                    .container {
                        background: white;
                        padding: 40px;
                        border-radius: 10px;
                        box-shadow: 0 10px 30px rgba(0,0,0,0.3);
                        color: #333;
                    }
                    .spinner {
                        border: 4px solid #f3f3f3;
                        border-top: 4px solid #25D366;
                        border-radius: 50%;
                        width: 50px;
                        height: 50px;
                        animation: spin 1s linear infinite;
                        margin: 20px auto;
                    }
                    @keyframes spin {
                        0% { transform: rotate(0deg); }
                        100% { transform: rotate(360deg); }
                    }
                </style>
                <meta http-equiv="refresh" content="3">
            </head>
            <body>
                <div class="container">
                    <h1>⏳ Menunggu QR Code...</h1>
                    <div class="spinner"></div>
                    <p>Halaman ini akan otomatis refresh setiap 3 detik.</p>
                    <p>Pastikan aplikasi WhatsApp bot sudah berjalan!</p>
                </div>
            </body>
            </html>
        `);
    }

    res.send(`
<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <title>WhatsApp QR Code</title>
    <style>
        body {
            font-family: Arial, sans-serif;
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            min-height: 100vh;
            margin: 0;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;
        }
        .container {
            background: white;
            padding: 30px;
            border-radius: 10px;
            box-shadow: 0 10px 30px rgba(0,0,0,0.3);
            text-align: center;
            color: #333;
            max-width: 500px;
        }
        h1 {
            margin-top: 0;
            color: #25D366;
        }
        img {
            max-width: 100%;
            margin: 20px 0;
            border: 5px solid #25D366;
            border-radius: 10px;
        }
        .instructions {
            background: #f0f0f0;
            padding: 20px;
            border-radius: 5px;
            margin-top: 20px;
            text-align: left;
        }
        .instructions ol {
            margin: 10px 0;
            padding-left: 20px;
        }
        .instructions li {
            margin: 10px 0;
        }
        .status {
            background: #e8f5e9;
            padding: 15px;
            border-radius: 5px;
            margin-top: 20px;
            color: #2e7d32;
        }
    </style>
</head>
<body>
    <div class="container">
        <h1>📱 Scan QR Code WhatsApp</h1>
        <img src="${qrDataUrl}" alt="WhatsApp QR Code">
        <div class="instructions">
            <h3>📋 Cara Menghubungkan:</h3>
            <ol>
                <li>Buka WhatsApp di HP Anda</li>
                <li>Pergi ke <strong>Pengaturan</strong> → <strong>Perangkat Tertaut</strong></li>
                <li>Klik <strong>Tautkan Perangkat</strong></li>
                <li>Scan QR Code di atas dengan kamera HP</li>
                <li>Tunggu sampai muncul "✅ WhatsApp Client siap!" di log</li>
            </ol>
        </div>
        <div class="status">
            <strong>💡 Tips:</strong> Setelah scan pertama kali, Anda tidak perlu scan lagi karena session sudah tersimpan!
        </div>
    </div>
</body>
</html>
    `);
});

// Health check endpoint
app.get('/health', (req, res) => {
    res.json({ 
        status: 'ok', 
        hasQR: !!qrDataUrl,
        ready: false // Will be updated when client is ready
    });
});

// Start Express server
app.listen(PORT, () => {
    console.log(`\n🌐 Web server berjalan di port ${PORT}`);
    console.log(`📱 Buka link ini di browser untuk scan QR code:`);
    console.log(`   http://localhost:${PORT}`);
    if (process.env.RAILWAY_PUBLIC_DOMAIN) {
        console.log(`   https://${process.env.RAILWAY_PUBLIC_DOMAIN}`);
    } else if (process.env.RENDER_EXTERNAL_URL) {
        console.log(`   ${process.env.RENDER_EXTERNAL_URL}`);
    }
    console.log('');
});

// Deteksi environment: cloud (Linux) atau local (Windows)
const isCloud = process.env.RAILWAY_ENVIRONMENT || process.env.RENDER || process.env.NODE_ENV === 'production' || process.platform !== 'win32';

const DEFAULT_CHROME_PATH = process.platform === 'win32'
    ? 'C:\\\\Program Files\\\\Google\\\\Chrome\\\\Application\\\\chrome.exe'
    : undefined;
const chromeExecutable = process.env.CHROME_PATH || DEFAULT_CHROME_PATH;

// Konfigurasi Puppeteer untuk cloud (headless) atau local (non-headless)
const puppeteerConfig = {
    headless: isCloud ? 'new' : false, // 'new' untuk headless mode terbaru
    args: [
        '--no-sandbox',
        '--disable-setuid-sandbox',
        '--disable-dev-shm-usage',
        '--disable-gpu',
        '--disable-software-rasterizer',
        '--disable-extensions',
        '--disable-background-timer-throttling',
        '--disable-backgrounding-occluded-windows',
        '--disable-renderer-backgrounding',
        '--disable-features=TranslateUI',
        '--disable-ipc-flooding-protection',
        '--single-process' // Penting untuk cloud environment
    ]
};

// Hanya set executablePath jika di Windows dan Chrome tersedia
if (!isCloud && chromeExecutable) {
    puppeteerConfig.executablePath = chromeExecutable;
}

// Di cloud, gunakan Chromium dari puppeteer
if (isCloud) {
    console.log('🌐 Running in cloud environment - using headless mode');
    // Puppeteer akan otomatis menggunakan Chromium yang terinstall
}

const client = new Client({
    authStrategy: new LocalAuth({
        dataPath: './sessions'
    }),
    puppeteer: puppeteerConfig
});

// Event: QR Code untuk scan - serve via web server
client.on('qr', async (qr) => {
    console.log('\n═══════════════════════════════════════════════════════════');
    console.log('🔗 QR CODE TERSEDIA ONLINE!');
    console.log('═══════════════════════════════════════════════════════════\n');
    
    try {
        currentQR = qr;
        qrDataUrl = await QRCode.toDataURL(qr);
        
        // Tampilkan link online
        const localUrl = `http://localhost:${PORT}`;
        const cloudUrl = process.env.RAILWAY_PUBLIC_DOMAIN 
            ? `https://${process.env.RAILWAY_PUBLIC_DOMAIN}`
            : process.env.RENDER_EXTERNAL_URL 
            ? process.env.RENDER_EXTERNAL_URL
            : null;
        
        console.log('✅ QR Code sudah tersedia online!');
        console.log('\n🌐 Buka link ini di browser untuk scan QR code:');
        if (cloudUrl) {
            console.log(`   ${cloudUrl}`);
            console.log(`   (Link online - bisa diakses dari mana saja)`);
        } else {
            console.log(`   ${localUrl}`);
            console.log(`   (Link local - hanya bisa diakses di komputer ini)`);
        }
        console.log('\n📱 Cara scan:');
        console.log('   1. Buka link di atas di browser (bisa di HP atau komputer)');
        console.log('   2. Buka WhatsApp di HP → Pengaturan → Perangkat Tertaut');
        console.log('   3. Klik "Tautkan Perangkat"');
        console.log('   4. Scan QR Code yang muncul di browser');
        console.log('\n💡 Setelah scan pertama, session tersimpan dan tidak perlu scan lagi!');
        console.log('═══════════════════════════════════════════════════════════\n');
        
    } catch (error) {
        console.error('❌ Gagal membuat QR code:', error.message);
        // Fallback ke QR terminal
        console.log('📱 Scan QR Code ini dengan WhatsApp Anda:');
        qrcodeTerminal.generate(qr, { small: true });
    }
});

// Event: Client siap
client.on('ready', () => {
    console.log('\n═══════════════════════════════════════════════════════════');
    console.log('✅ WhatsApp Client siap!');
    console.log('👂 Mendengarkan pesan masuk...');
    console.log('═══════════════════════════════════════════════════════════\n');
    console.log('💡 Session sudah tersimpan. Jika restart aplikasi, tidak perlu scan QR lagi!');
    console.log('📝 Bot siap menerima pesan dan akan otomatis menyimpan ke Google Sheets.');
    
    // Clear QR setelah connected
    currentQR = null;
    qrDataUrl = null;
    
    console.log('\n🌐 Web server tetap berjalan untuk monitoring.');
    console.log('   Buka http://localhost:' + PORT + ' untuk status\n');
});

// Event: Autentikasi berhasil
client.on('authenticated', () => {
    console.log('✅ Autentikasi berhasil!');
});

// Event: Autentikasi gagal
client.on('auth_failure', (msg) => {
    console.error('❌ Autentikasi gagal:', msg);
});

// Event: Pesan masuk
client.on('message', async (message) => {
    try {
        if (message.from === 'status@broadcast') {
            return;
        }

        const timestamp = new Date().toLocaleString('id-ID');

        let contact;
        let senderName;
        let phoneNumber;

        try {
            contact = await message.getContact();
            senderName = contact.pushname || contact.name || contact.number;
            phoneNumber = contact.number || contact.id?.user || message.from;
        } catch (contactError) {
            console.warn('⚠️ Gagal mengambil contact detail, memakai fallback:', contactError.message);
            senderName = message._data?.notifyName || message.from;
            phoneNumber = message.from?.replace(/@.*/, '') || 'unknown';
        }

        console.log(`\n📨 Pesan baru dari: ${senderName}`);
        console.log(`📝 Isi pesan: ${message.body}`);

        const parsedData = parseMessage(message.body);

        if (parsedData && parsedData.items.length > 0) {
            console.log('✅ Data berhasil di-parse:', parsedData);

            const sheetData = {
                timestamp,
                sender: senderName,
                phoneNumber,
                message: message.body,
                items: parsedData.items
            };

            await addToSheet(sheetData);
            console.log('✅ Data berhasil ditambahkan ke Google Sheets!');
        } else {
            console.log('⚠️  Pesan tidak mengandung format pesanan yang valid');
        }
    } catch (error) {
        console.error('❌ Error memproses pesan:', error);
    }
});

// Event: Disconnect
client.on('disconnected', (reason) => {
    console.log('❌ Client terputus:', reason);
});

// Cek apakah session sudah ada
const fs = require('fs');
const path = require('path');
const sessionPath = path.join(__dirname, 'sessions');

// Mulai client
console.log('🚀 Memulai WhatsApp Client...');

// Cek session
if (fs.existsSync(sessionPath)) {
    const sessionFiles = fs.readdirSync(sessionPath, { recursive: true });
    const hasSession = sessionFiles.some(file => 
        file.includes('Default') || file.includes('Local Storage') || file.includes('session')
    );
    
    if (hasSession) {
        console.log('✅ Session ditemukan! Mencoba restore session...');
        console.log('💡 Jika gagal, session akan dihapus dan Anda perlu scan QR lagi.');
    } else {
        console.log('ℹ️  Session belum ada. Anda akan diminta scan QR code.');
    }
} else {
    console.log('ℹ️  Session belum ada. Anda akan diminta scan QR code.');
}

client.initialize();

