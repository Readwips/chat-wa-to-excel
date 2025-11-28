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
 * Menambahkan data ke Google Sheets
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
        const range = process.env.GOOGLE_SHEETS_RANGE || 'Sheet1!A1';

        // Format data untuk setiap item
        const rows = data.items.map(item => [
            data.timestamp,
            data.sender,
            data.phoneNumber,
            data.message,
            item.name,
            item.quantity
        ]);

        // Tambahkan header jika sheet kosong (opsional)
        // Anda bisa skip ini jika header sudah ada di sheet
        const headerRow = [
            ['Waktu', 'Pengirim', 'Nomor HP', 'Pesan Asli', 'Item', 'Jumlah']
        ];

        // Cek apakah sheet sudah ada data
        let existingData;
        try {
            const response = await sheets.spreadsheets.values.get({
                spreadsheetId,
                range: 'Sheet1!A1:F1',
            });
            existingData = response.data.values;
        } catch (error) {
            // Jika sheet kosong atau error, anggap belum ada header
            existingData = null;
        }

        // Tambahkan header jika belum ada
        if (!existingData || existingData.length === 0) {
            await sheets.spreadsheets.values.append({
                spreadsheetId,
                range: 'Sheet1!A1',
                valueInputOption: 'USER_ENTERED',
                resource: {
                    values: headerRow,
                },
            });
        }

        // Tambahkan data
        await sheets.spreadsheets.values.append({
            spreadsheetId,
            range: 'Sheet1!A:F',
            valueInputOption: 'USER_ENTERED',
            resource: {
                values: rows,
            },
        });

        console.log(`✅ Berhasil menambahkan ${rows.length} baris ke Google Sheets`);
    } catch (error) {
        console.error('❌ Error menambahkan data ke Google Sheets:', error.message);
        throw error;
    }
}

module.exports = { addToSheet };

