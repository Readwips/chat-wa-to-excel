require('dotenv').config();
const { google } = require('googleapis');
const path = require('path');
const fs = require('fs');

// Inisialisasi Google Sheets API
async function getAuth() {
    try {
        let credentials;

        // Opsi 1: Gunakan file JSON jika ada
        const jsonPath = process.env.GOOGLE_CREDENTIALS_PATH || path.join(__dirname, 'credentials.json');
        
        if (fs.existsSync(jsonPath)) {
            console.log(`📁 Menggunakan file credentials: ${jsonPath}`);
            credentials = require(jsonPath);
        } 
        // Opsi 2: Gunakan environment variables
        else if (process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL && process.env.GOOGLE_PRIVATE_KEY) {
            console.log('📝 Menggunakan environment variables');
            credentials = {
                client_email: process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL,
                private_key: process.env.GOOGLE_PRIVATE_KEY.replace(/\\n/g, '\n'),
            };
        } else {
            throw new Error('❌ Credentials tidak ditemukan! Pastikan file credentials.json ada atau set environment variables');
        }

        const auth = new google.auth.GoogleAuth({
            credentials: credentials,
            scopes: ['https://www.googleapis.com/auth/spreadsheets'],
        });

        return auth;
    } catch (error) {
        console.error('❌ Error autentikasi Google:', error);
        throw error;
    }
}

/**
 * Mencari baris kosong berikutnya untuk menempatkan tabel baru
 */
async function findNextEmptyRow(sheets, spreadsheetId) {
    try {
        // Cek semua data di sheet (ambil lebih banyak baris untuk memastikan)
        const response = await sheets.spreadsheets.values.get({
            spreadsheetId,
            range: 'Sheet1!A1:C1000', // Cek 1000 baris pertama
        });

        const values = response.data.values || [];
        
        if (values.length === 0) {
            return 1; // Sheet kosong, mulai dari baris 1
        }

        // Cari baris terakhir yang berisi data
        let lastRow = values.length;
        
        // Setiap tabel butuh sekitar 10-15 baris (header + items + total + spacing)
        // Cari baris kosong setelah tabel terakhir dengan spacing 2 baris
        const startRow = lastRow + 2;
        
        return startRow;
    } catch (error) {
        // Jika error (misalnya sheet kosong), mulai dari baris 1
        console.log('ℹ️  Sheet kosong atau error, mulai dari baris 1');
        return 1;
    }
}

/**
 * Menambahkan data ke Google Sheets dalam format tabel terpisah per pesanan
 * @param {Object} data - Data yang akan ditambahkan
 * @param {string} data.timestamp - Waktu pesan
 * @param {string} data.sender - Nama pengirim
 * @param {string} data.phoneNumber - Nomor telepon
 * @param {string} data.message - Isi pesan asli
 * @param {Array} data.items - Array item yang dipesan
 */
async function addToSheet(data) {
    try {
        const auth = await getAuth();
        const sheets = google.sheets({ version: 'v4', auth });

        const spreadsheetId = process.env.GOOGLE_SHEETS_ID;

        // Cari baris kosong berikutnya
        const startRow = await findNextEmptyRow(sheets, spreadsheetId);
        
        // Hitung total jumlah item
        const totalQuantity = data.items.reduce((sum, item) => sum + item.quantity, 0);

        // Format tabel sesuai contoh:
        // Baris 1: Waktu | [nilai waktu]
        // Baris 2: Pengirim | [nama pengirim]
        // Baris 3: No HP | [nomor HP]
        // Baris 4: PESANAN (header, merge 3 kolom)
        // Baris 5-9: *[jumlah] [nama item] (format dengan asterisk)
        // Baris terakhir: Total | [total]

        const tableRows = [
            // Header informasi (3 baris)
            ['Waktu', data.timestamp],
            ['Pengirim', data.sender],
            ['No HP', data.phoneNumber],
            // Header PESANAN (akan di-merge nanti)
            ['PESANAN', ''],
        ];

        // Tambahkan item items dengan format "*[jumlah] [nama item]"
        // Minimal 5 baris sesuai template
        data.items.forEach(item => {
            const itemText = `*${item.quantity} ${item.name}`;
            tableRows.push([itemText, '']);
        });

        // Jika item kurang dari 5, tambahkan baris kosong sampai 5 baris
        const itemRowsCount = data.items.length;
        const minItemRows = 5;
        if (itemRowsCount < minItemRows) {
            for (let i = itemRowsCount; i < minItemRows; i++) {
                tableRows.push(['', '']);
            }
        }

        // Tambahkan baris Total
        tableRows.push(['Total', totalQuantity.toString()]);

        // Tentukan range untuk menulis data (2 kolom: A dan B)
        const endRow = startRow + tableRows.length - 1;
        const range = `Sheet1!A${startRow}:B${endRow}`;

        // Tulis data ke sheet
        await sheets.spreadsheets.values.update({
            spreadsheetId,
            range: range,
            valueInputOption: 'USER_ENTERED',
            resource: {
                values: tableRows,
            },
        });

        // Format header PESANAN (merge cells untuk 2 kolom)
        try {
            await sheets.spreadsheets.batchUpdate({
                spreadsheetId,
                resource: {
                    requests: [
                        {
                            mergeCells: {
                                range: {
                                    sheetId: 0, // Sheet1
                                    startRowIndex: startRow + 3, // Baris ke-4 (0-indexed, header PESANAN)
                                    endRowIndex: startRow + 4,
                                    startColumnIndex: 0,
                                    endColumnIndex: 2, // Merge 2 kolom (A dan B)
                                },
                                mergeType: 'MERGE_ALL',
                            },
                        },
                    ],
                },
            });
        } catch (mergeError) {
            console.warn('⚠️ Gagal merge cell PESANAN (tidak masalah):', mergeError.message);
        }

        console.log(`✅ Berhasil menambahkan tabel pesanan ke baris ${startRow}-${endRow}`);
        console.log(`   Total item: ${data.items.length}, Total jumlah: ${totalQuantity}`);
    } catch (error) {
        console.error('❌ Error menambahkan data ke Google Sheets:', error.message);
        throw error;
    }
}

module.exports = { addToSheet };

