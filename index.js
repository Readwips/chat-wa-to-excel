require('dotenv').config();
const { Client, LocalAuth } = require('whatsapp-web.js');
const qrcodeTerminal = require('qrcode-terminal');
const QRCode = require('qrcode');
const { parseMessage } = require('./parser');
const { addToSheet } = require('./googleSheets');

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

// Event: QR Code untuk scan - menggunakan link WhatsApp Web
client.on('qr', async (qr) => {
    console.log('\n═══════════════════════════════════════════════════════════');
    console.log('🔗 CARA MENGHUBUNGKAN WHATSAPP (TANPA SCAN QR DI TERMINAL)');
    console.log('═══════════════════════════════════════════════════════════\n');
    
    // Buat link WhatsApp Web dengan QR code
    try {
        const dataUrl = await QRCode.toDataURL(qr);
        
        // Simpan QR ke file HTML yang bisa dibuka di browser
        const fs = require('fs');
        const path = require('path');
        const htmlContent = `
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
        }
        h1 {
            margin-top: 0;
            color: #25D366;
        }
        img {
            max-width: 400px;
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
    </style>
</head>
<body>
    <div class="container">
        <h1>📱 Scan QR Code WhatsApp</h1>
        <img src="${dataUrl}" alt="WhatsApp QR Code">
        <div class="instructions">
            <h3>📋 Cara Menghubungkan:</h3>
            <ol>
                <li>Buka WhatsApp di HP Anda</li>
                <li>Pergi ke <strong>Pengaturan</strong> → <strong>Perangkat Tertaut</strong></li>
                <li>Klik <strong>Tautkan Perangkat</strong></li>
                <li>Scan QR Code di atas dengan kamera HP</li>
                <li>Tunggu sampai muncul "✅ WhatsApp Client siap!" di terminal</li>
            </ol>
            <p><strong>💡 Tips:</strong> Setelah scan pertama kali, Anda tidak perlu scan lagi karena session sudah tersimpan!</p>
        </div>
    </div>
</body>
</html>
        `;
        
        const htmlPath = path.join(__dirname, 'whatsapp-qr.html');
        fs.writeFileSync(htmlPath, htmlContent);
        
        const fileUrl = `file://${htmlPath.replace(/\\/g, '/')}`;
        
        console.log('✅ QR Code sudah disimpan ke file HTML!');
        console.log('\n📂 Buka file ini di browser:');
        console.log(`   ${htmlPath}`);
        console.log('\n🔗 Atau copy link ini ke browser:');
        console.log(`   ${fileUrl}`);
        console.log('\n📱 Setelah file terbuka di browser:');
        console.log('   1. Buka WhatsApp di HP');
        console.log('   2. Pengaturan → Perangkat Tertaut → Tautkan Perangkat');
        console.log('   3. Scan QR Code yang muncul di browser');
        console.log('\n💡 Setelah scan pertama, session tersimpan dan tidak perlu scan lagi!');
        console.log('═══════════════════════════════════════════════════════════\n');
        
    } catch (error) {
        console.error('❌ Gagal membuat file QR:', error.message);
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
    console.log('📝 Bot siap menerima pesan dan akan otomatis menyimpan ke Google Sheets.\n');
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

