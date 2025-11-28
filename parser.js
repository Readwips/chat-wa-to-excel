/**
 * Parser untuk mengekstrak item dan jumlah dari pesan WhatsApp
 * Format yang didukung:
 * - "mau pesan bawang merah 8 bawang putih 2"
 * - "pesan: bawang merah 5, bawang putih 3"
 * - "order: 10 bawang merah, 2 bawang putih"
 */

function parseMessage(message) {
    const lowerMessage = message.toLowerCase().trim();
    
    // Daftar kata kunci yang mengindikasikan pesanan
    const orderKeywords = ['pesan', 'order', 'beli', 'mau', 'ingin', 'butuh'];
    
    // Cek apakah pesan mengandung kata kunci pesanan
    const hasOrderKeyword = orderKeywords.some(keyword => 
        lowerMessage.includes(keyword)
    );

    if (!hasOrderKeyword) {
        return null;
    }

    const items = [];
    
    // Pola regex untuk mengekstrak: [jumlah] [nama item]
    // Contoh: "8 bawang merah", "2 bawang putih"
    const pattern = /(\d+)\s+([a-z\s]+?)(?=\s+\d+|$|,|dan|&)/gi;
    
    let match;
    while ((match = pattern.exec(lowerMessage)) !== null) {
        const quantity = parseInt(match[1], 10);
        const itemName = match[2].trim();
        
        // Bersihkan item name dari kata penghubung
        const cleanedItemName = itemName
            .replace(/\b(dan|&|,)\b/g, '')
            .trim();
        
        if (cleanedItemName && quantity > 0) {
            items.push({
                name: cleanedItemName,
                quantity: quantity
            });
        }
    }

    // Alternatif: jika tidak ada pola angka di depan, coba cari format lain
    if (items.length === 0) {
        // Format: "bawang merah 8, bawang putih 2"
        const altPattern = /([a-z\s]+?)\s+(\d+)/gi;
        while ((match = altPattern.exec(lowerMessage)) !== null) {
            const itemName = match[1].trim();
            const quantity = parseInt(match[2], 10);
            
            const cleanedItemName = itemName
                .replace(/\b(dan|&|,|pesan|order|beli|mau|ingin|butuh)\b/g, '')
                .trim();
            
            if (cleanedItemName && quantity > 0) {
                items.push({
                    name: cleanedItemName,
                    quantity: quantity
                });
            }
        }
    }

    return items.length > 0 ? { items } : null;
}

module.exports = { parseMessage };

