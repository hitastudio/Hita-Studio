document.addEventListener('DOMContentLoaded', renderCart);

function parsePrice(priceStr) {
    if (!priceStr || priceStr.toLowerCase() === 'gratis') return 0;
    return parseInt(priceStr.replace(/[^0-9]/g, ''));
}

function formatPrice(num) {
    return 'Rp ' + num.toLocaleString('id-ID');
}

function renderCart() {
    const cartMain = document.getElementById('cart-main');
    if (!cartMain) return;

    let cart = JSON.parse(localStorage.getItem('hita_cart')) || [];

    if (cart.length === 0) {
        cartMain.innerHTML = `
            <div style="background: #0a0a0a; border: 1px solid #1f1f1f; border-radius: 16px; padding: 4rem 2rem; text-align: center;">
                <i class="fas fa-box-open" style="font-size: 4rem; color: #334155; margin-bottom: 1rem;"></i>
                <h2 style="color: #fff; margin-bottom: 0.5rem;">Keranjang Masih Kosong</h2>
                <p style="color: #8a8a8a; margin-bottom: 2rem;">Kamu belum menambahkan asset atau script apapun.</p>
                <a href="catalog.html" class="btn-action btn-primary" style="display: inline-flex; width: auto; padding: 0.8rem 2rem;">Mulai Belanja</a>
            </div>
        `;
        return;
    }

    let html = '';
    let totalCost = 0;

    cart.forEach(produk => {
        totalCost += parsePrice(produk.harga);
        let visualMedia = (produk.ikon.includes('.') || produk.ikon.startsWith('assets/'))
            ? `<img src="${produk.ikon}" alt="${produk.judul}" style="width: 100%; height: 100%; object-fit: cover;">`
            : `<i class="fas ${produk.ikon}"></i>`;

        html += `
            <div class="cart-item">
                <div class="cart-item-img">${visualMedia}</div>
                <div class="cart-item-info">
                    <h3 class="cart-item-title">${produk.judul}</h3>
                    <span class="cart-item-category">${produk.kategori}</span>
                </div>
                <div class="cart-item-price">${produk.harga}</div>
                <button class="btn-remove" onclick="removeFromCart(${produk.id})" title="Hapus dari Keranjang">
                    <i class="fas fa-trash"></i>
                </button>
            </div>
        `;
    });

    html += `
        <div class="cart-summary">
            <p style="color: #8a8a8a; font-size: 1.1rem; margin-bottom: 0.5rem;">Total Pembayaran</p>
            <div class="total-price">${formatPrice(totalCost)}</div>
            
            <div style="margin-bottom: 1.5rem; text-align: right; width: 100%; display: flex; flex-direction: column; align-items: flex-end;">
                <label for="customerName" style="color: #a3a3a3; font-size: 0.95rem; margin-bottom: 0.5rem; font-weight: 600;">Nama Panggilan / Username:</label>
                <input type="text" id="customerName" placeholder="Masukkan namamu..." style="padding: 0.8rem 1rem; border-radius: 10px; border: 1px solid #334155; background: #121212; color: #fff; width: 100%; max-width: 320px; font-family: 'Plus Jakarta Sans', sans-serif; outline: none;">
            </div>

            <div class="checkout-buttons">
                <button class="btn-checkout-real" onclick="processCheckout('WA')">
                    <i class="fab fa-whatsapp" style="font-size: 1.5rem;"></i> WhatsApp
                </button>
                <button class="btn-checkout-dc" onclick="processCheckout('DC')">
                    <i class="fab fa-discord" style="font-size: 1.5rem;"></i> Discord
                </button>
            </div>
        </div>
    `;
    cartMain.innerHTML = html;
}

window.removeFromCart = function(productId) {
    let cart = JSON.parse(localStorage.getItem('hita_cart')) || [];
    cart = cart.filter(item => item.id !== productId);
    localStorage.setItem('hita_cart', JSON.stringify(cart));
    renderCart();
}

function clearCartAfterCheckout() {
    localStorage.removeItem('hita_cart');
    renderCart();
}

// ====================================================
// FUNGSI UTAMA: BUAT PDF LALU CHECKOUT (NO ALERT BUG)
// ====================================================
window.processCheckout = function(platform) {
    let cart = JSON.parse(localStorage.getItem('hita_cart')) || [];
    if (cart.length === 0) return;

    let customerNameInput = document.getElementById('customerName');
    let customerName = customerNameInput.value.trim();

    if (!customerName) {
        alert("⚠️ Mohon isi Nama/Username kamu terlebih dahulu sebelum melanjutkan!");
        customerNameInput.focus();
        return;
    }

    let totalCost = 0;
    
    // 1. TAMPILKAN UI LOADING 
    const loaderOverlay = document.createElement('div');
    loaderOverlay.className = 'checkout-loader-overlay';
    loaderOverlay.innerHTML = `
        <div class="loader-spinner"></div>
        <div class="loader-text">Menyiapkan Invoice PDF...</div>
        <div class="loader-subtext">Mohon tunggu sebentar, file akan otomatis ter-download.</div>
    `;
    document.body.appendChild(loaderOverlay);

    // 2. BUAT DESAIN INVOICE 
    setTimeout(() => {
        let invoiceRows = '';
        cart.forEach(p => {
            totalCost += parsePrice(p.harga);
            invoiceRows += `
                <tr>
                    <td style="padding: 12px; border-bottom: 1px solid #e2e8f0;">
                        <strong style="color: #0f172a; font-size: 16px;">${p.judul}</strong><br>
                        <span style="font-size: 12px; color: #64748b;">${p.kategori}</span>
                    </td>
                    <td style="text-align: right; padding: 12px; border-bottom: 1px solid #e2e8f0; color: #0f172a;">${p.harga}</td>
                </tr>
            `;
        });

        const today = new Date().toLocaleDateString('id-ID');
        const invoiceHTML = `
            <div style="padding: 40px; font-family: Helvetica, Arial, sans-serif; background: #fff; color: #1e293b; width: 700px;">
                <div style="display: flex; justify-content: space-between; border-bottom: 2px solid #e2e8f0; padding-bottom: 20px; margin-bottom: 30px;">
                    <div style="font-size: 28px; font-weight: bold; color: #0f172a;">Hita<span style="color: #3b82f6;">Studio</span></div>
                    <div style="text-align: right;">
                        <h1 style="font-size: 24px; margin: 0; color: #3b82f6; letter-spacing: 2px;">INVOICE</h1>
                        <p style="margin: 5px 0 0; color: #64748b; font-size: 14px;">Tanggal: ${today}</p>
                    </div>
                </div>
                <div style="display: flex; justify-content: space-between; margin-bottom: 40px;">
                    <div>
                        <p style="font-size: 12px; color: #94a3b8; text-transform: uppercase; margin: 0 0 5px;">Ditagihkan Kepada:</p>
                        <p style="margin: 0; font-weight: bold; font-size: 18px; color: #0f172a;">${customerName}</p>
                    </div>
                    <div style="text-align: right;">
                        <p style="font-size: 12px; color: #94a3b8; text-transform: uppercase; margin: 0 0 5px;">Dibayarkan Kepada:</p>
                        <p style="margin: 0; font-weight: bold; font-size: 16px; color: #0f172a;">HitaStudio Dev</p>
                    </div>
                </div>
                <table style="width: 100%; border-collapse: collapse; margin-bottom: 30px;">
                    <thead>
                        <tr>
                            <th style="text-align: left; padding: 12px; border-bottom: 2px solid #cbd5e1; color: #475569;">Deskripsi Produk</th>
                            <th style="text-align: right; padding: 12px; border-bottom: 2px solid #cbd5e1; color: #475569;">Harga</th>
                        </tr>
                    </thead>
                    <tbody>${invoiceRows}</tbody>
                </table>
                <div style="text-align: right; font-size: 20px; margin-bottom: 40px;">
                    <span style="color: #64748b;">Total Tagihan: </span>
                    <strong style="color: #3b82f6;">${formatPrice(totalCost)}</strong>
                </div>
                <div style="background: #f8fafc; padding: 15px; border-left: 4px solid #3b82f6; color: #475569; font-size: 12px;">
                    <strong>Instruksi:</strong> Silakan lampirkan file PDF ini ke chat Admin untuk melanjutkan proses pembayaran.
                </div>
            </div>
        `;

        const tempContainer = document.createElement('div');
        tempContainer.innerHTML = invoiceHTML;
        document.body.appendChild(tempContainer);
        tempContainer.style.position = 'absolute';
        tempContainer.style.left = '-9999px'; 

        // 3. PROSES DOWNLOAD PDF
        const opt = {
            margin:       0,
            filename:     `Invoice_HitaStudio_${customerName.replace(/\s+/g, '_')}.pdf`,
            image:        { type: 'jpeg', quality: 0.98 },
            html2canvas:  { scale: 2 },
            jsPDF:        { unit: 'in', format: 'letter', orientation: 'portrait' }
        };

        html2pdf().set(opt).from(tempContainer.firstElementChild).save().then(() => {
            // Hapus elemen sementara & hilangkan UI Loading
            document.body.removeChild(tempContainer);
            loaderOverlay.remove();

            // 4. LANJUT KE WHATSAPP / DISCORD
            if (platform === 'WA') {
                let textWA = `Halo HitaStudio! Saya *${customerName}* ingin checkout pesanan.%0A%0A(File Invoice PDF saya lampirkan di bawah).%0A%0AMohon info cara pembayarannya. Terima kasih!`;
                window.location.href = `https://wa.me/6282114325603?text=${textWA}`; 
                
            } else if (platform === 'DC') {
                let textDC = `Halo HitaStudio! Saya **${customerName}** ingin checkout pesanan.\n\n(File Invoice PDF saya lampirkan di bawah).\n\nMohon info cara pembayarannya. Terima kasih!`;
                
                // Menyalin teks ke clipboard diam-diam tanpa alert yang mengganggu
                navigator.clipboard.writeText(textDC).then(() => {
                    // PENJELASAN UNTUKMU (DEV):
                    // Karena alert sudah dihapus, teks pesanan otomatis tersalin (copy) di memori HP/Komputer pembeli.
                    // Saat aplikasi Discord terbuka, pembeli hanya tinggal menekan "Paste" (Ctrl+V) 
                    // di kolom chat dan melampirkan file PDF-nya.
                    
                    // Langsung pindahkan halaman ke Discord kamu
                    window.location.href = "https://discord.com/users/1387401205285654653";
                }).catch(err => {
                    // Jika gagal copy (biasanya karena strict mode browser), tetap arahkan ke Discord
                    console.error("Gagal copy otomatis:", err);
                    window.location.href = "https://discord.com/users/1387401205285654653";
                });
            }

            // 5. KOSONGKAN KERANJANG SELESAI TRANSAKSI
            clearCartAfterCheckout();

        }).catch(err => {
            loaderOverlay.remove();
            alert("Terjadi kesalahan saat membuat PDF. Coba lagi.");
            console.error(err);
        });

    }, 200); 
}