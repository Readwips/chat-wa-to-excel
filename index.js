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

// Event: QR Code untuk scan
client.on('qr', async (qr) => {
    console.log('📱 Scan QR Code ini dengan WhatsApp Anda:');
    qrcodeTerminal.generate(qr, { small: true });

    try {
        const dataUrl = await QRCode.toDataURL(qr);
        console.log('\n🔗 Jika kamera tidak bisa membaca QR di terminal, buka link ini di browser lalu scan gambar yang muncul:');
        console.log(dataUrl);
        console.log('💡 Tips: copy link ke browser, gambar QR akan terbuka penuh.');
    } catch (error) {
        console.error('❌ Gagal membuat link QR:', error.message);
    }
});

// Event: Client siap
client.on('ready', () => {
    console.log('✅ WhatsApp Client siap!');
    console.log('👂 Mendengarkan pesan masuk...');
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

// Mulai client
console.log('🚀 Memulai WhatsApp Client...');
client.initialize();

