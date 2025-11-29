/**
 * Parser untuk mengekstrak item dan jumlah dari pesan WhatsApp
 * Format yang didukung (hanya perlu ada angka):
 * - "bawang merah 8 bawang putih 2"
 * - "8 bawang merah, 2 bawang putih"
 * - "bawang merah 5 dan bawang putih 3"
 * - "saya butuh 10 kg beras"
 * - "tolong kirim 2 botol minyak"
 */

function parseMessage(message) {
    const lowerMessage = message.toLowerCase().trim();
    
    // Cek apakah pesan mengandung angka
    const hasNumber = /\d+/.test(lowerMessage);
    
    if (!hasNumber) {
        return null; // Tidak ada angka, bukan pesanan
    }

    const items = [];
    
    // Pola 1: [jumlah] [nama item]
    // Contoh: "8 bawang merah", "2 bawang putih"
    const pattern1 = /(\d+)\s+([a-z\s]+?)(?=\s+\d+|$|,|dan|&|kg|liter|pcs|buah|pack|bungkus|botol|kaleng)/gi;
    
    let match;
    while ((match = pattern1.exec(lowerMessage)) !== null) {
        const quantity = parseInt(match[1], 10);
        let itemName = match[2].trim();
        
        // Bersihkan item name dari kata penghubung dan kata umum
        itemName = itemName
            .replace(/\b(dan|&|,|tolong|saya|butuh|mau|ingin|pesan|order|beli|kirim|minta|mohon)\b/g, '')
            .replace(/\s+/g, ' ')
            .trim();
        
        // Skip jika item name terlalu pendek atau hanya angka
        if (itemName && itemName.length >= 2 && !/^\d+$/.test(itemName) && quantity > 0) {
            items.push({
                name: itemName,
                quantity: quantity
            });
        }
    }

    // Pola 2: [nama item] [jumlah]
    // Contoh: "bawang merah 8", "bawang putih 2"
    if (items.length === 0) {
        const pattern2 = /([a-z\s]+?)\s+(\d+)(?=\s|$|,|dan|&|kg|liter|pcs|buah|pack|bungkus|botol|kaleng)/gi;
        while ((match = pattern2.exec(lowerMessage)) !== null) {
            let itemName = match[1].trim();
            const quantity = parseInt(match[2], 10);
            
            // Bersihkan item name
            itemName = itemName
                .replace(/\b(dan|&|,|tolong|saya|butuh|mau|ingin|pesan|order|beli|kirim|minta|mohon)\b/g, '')
                .replace(/\s+/g, ' ')
                .trim();
            
            // Skip jika item name terlalu pendek atau hanya angka
            if (itemName && itemName.length >= 2 && !/^\d+$/.test(itemName) && quantity > 0) {
                items.push({
                    name: itemName,
                    quantity: quantity
                });
            }
        }
    }

    // Pola 3: Format dengan satuan (opsional)
    // Contoh: "8 kg beras", "2 liter minyak"
    if (items.length === 0) {
        const pattern3 = /(\d+)\s*(kg|liter|pcs|buah|pack|bungkus|botol|kaleng)?\s+([a-z\s]+?)(?=\s+\d+|$|,|dan|&)/gi;
        while ((match = pattern3.exec(lowerMessage)) !== null) {
            const quantity = parseInt(match[1], 10);
            const unit = match[2] || '';
            let itemName = (unit ? unit + ' ' : '') + match[3].trim();
            
            itemName = itemName
                .replace(/\b(dan|&|,|tolong|saya|butuh|mau|ingin|pesan|order|beli|kirim|minta|mohon)\b/g, '')
                .replace(/\s+/g, ' ')
                .trim();
            
            if (itemName && itemName.length >= 2 && quantity > 0) {
                items.push({
                    name: itemName,
                    quantity: quantity
                });
            }
        }
    }

    return items.length > 0 ? { items } : null;
}

module.exports = { parseMessage };

