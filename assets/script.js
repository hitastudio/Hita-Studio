document.addEventListener('DOMContentLoaded', () => {
    const productList = document.getElementById('product-list');
    const searchInput = document.querySelector('.search-input');
    const searchBtn = document.querySelector('.btn-search');
    const filterBtns = document.querySelectorAll('.filter-btn');
    
    // Variabel global agar bisa diakses fungsi lain
    window.allProducts = []; 

    // 1. Fungsi untuk Menampilkan Produk ke Layar
    function displayProducts(products) {
        if (!productList) return; 
        productList.innerHTML = ''; 

        if (products.length === 0) {
            productList.innerHTML = '<p style="text-align:center; grid-column: 1 / -1; padding: 2rem; color: #8a8a8a;">Produk tidak ditemukan.</p>';
            return;
        }

        // Ambil data keranjang dari penyimpanan browser (localStorage)
        let cart = JSON.parse(localStorage.getItem('hita_cart')) || [];

        products.forEach(produk => {
            let badgeClass = produk.tipe === 'Premium' ? 'badge-paid' : 'badge-free';
            let priceClass = produk.tipe === 'Premium' ? '' : 'text-free';
            
            // Cek apakah produk ini sudah ada di dalam keranjang
            let isAlreadyInCart = cart.some(item => item.id === produk.id);

            // LOGIKA TOMBOL BERDASARKAN TIPE PRODUK
            let buttonHTML = '';
            
            if (produk.tipe === 'Premium') {
                if (isAlreadyInCart) {
                    // Kalau sudah di keranjang, tombol jadi warna hijau & ikon centang
                    buttonHTML = `
                        <a href="cart.html" title="Sudah di keranjang, pergi ke Checkout" class="btn-buy" style="background: #25D366; color: #000;">
                            <i class="fas fa-check"></i>
                        </a>
                    `;
                } else {
                    // Kalau belum di keranjang, tombol biasa
                    buttonHTML = `
                        <a href="#" onclick="addToCart(event, ${produk.id}, this)" title="Tambah ke Keranjang" class="btn-buy">
                            <i class="fas fa-shopping-cart"></i>
                        </a>
                    `;
                }
            } else {
                // Kalau produk Gratis, tombol langsung download
                buttonHTML = `
                    <a href="${produk.link}" download="${produk.judul}.rbxm" title="Download Gratis" class="btn-buy">
                        <i class="fas fa-download"></i>
                    </a>
                `;
            }

            let visualMedia = (produk.ikon.includes('.') || produk.ikon.startsWith('assets/'))
                ? `<img src="${produk.ikon}" alt="${produk.judul}" style="width: 100%; height: 100%; object-fit: cover;">`
                : `<i class="fas ${produk.ikon} image-icon"></i>`;

            const cardHTML = `
                <div class="product-card">
                    <div class="product-image">
                        <div class="badge ${badgeClass}">${produk.tipe}</div>
                        ${visualMedia}
                    </div>
                    <div class="product-info">
                        <span class="product-category">${produk.kategori}</span>
                        <h3 class="product-title">${produk.judul}</h3>
                        <p class="product-desc">${produk.deskripsi}</p>
                        <div class="product-bottom">
                            <span class="product-price ${priceClass}">${produk.harga}</span>
                            ${buttonHTML}
                        </div>
                    </div>
                </div>
            `;
            productList.innerHTML += cardHTML;
        });
    }

    // 2. Fungsi Filter Gabungan (Search + Category)
    function filterAll() {
        const searchText = searchInput ? searchInput.value.toLowerCase() : '';
        const activeBtn = document.querySelector('.filter-btn.active');
        const activeCategory = activeBtn ? activeBtn.textContent : 'Semua';

        const filtered = window.allProducts.filter(p => {
            const matchesSearch = p.judul.toLowerCase().includes(searchText) || 
                                 p.deskripsi.toLowerCase().includes(searchText);
            
            let matchesCategory = true;
            if (activeCategory !== 'Semua') {
                if (activeCategory === 'Free Assets') {
                    matchesCategory = (p.tipe === 'Gratis');
                } else {
                    matchesCategory = (p.kategori === activeCategory);
                }
            }

            return matchesSearch && matchesCategory;
        });

        displayProducts(filtered);
    }

    // 3. Ambil Data Awal dari JSON
    if (productList) {
        fetch('data.json')
            .then(response => response.json())
            .then(data => {
                window.allProducts = data; 
                displayProducts(window.allProducts); 
            })
            .catch(err => {
                console.error("Error fetching data:", err);
                productList.innerHTML = '<p style="color:#ef4444; text-align:center; grid-column: 1 / -1;">Gagal memuat data. Pastikan pakai Live Server.</p>';
            });
    }

    // 4. Event Listeners untuk Filter
    if (searchBtn) searchBtn.addEventListener('click', filterAll);
    if (searchInput) searchInput.addEventListener('keyup', filterAll);

    if (filterBtns) {
        filterBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                filterBtns.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                filterAll();
            });
        });
    }
});

// ==========================================
// FUNGSI UNTUK MENAMBAH KE KERANJANG
// ==========================================
window.addToCart = function(event, productId, btnElement) {
    event.preventDefault(); // Mencegah halaman scroll ke atas saat diklik

    // Ambil data keranjang saat ini (atau buat array kosong jika belum ada)
    let cart = JSON.parse(localStorage.getItem('hita_cart')) || [];
    
    // Cari detail produk berdasarkan ID yang diklik
    const productToAdd = window.allProducts.find(p => p.id === productId);
    
    // Pastikan produk ditemukan dan belum ada di keranjang
    if (productToAdd && !cart.some(item => item.id === productId)) {
        
        // Masukkan ke array keranjang
        cart.push(productToAdd);
        
        // Simpan kembali ke penyimpanan browser
        localStorage.setItem('hita_cart', JSON.stringify(cart));
        
        // UBAH TAMPILAN TOMBOL SECARA LANGSUNG (Tanpa perlu loading ulang)
        btnElement.innerHTML = '<i class="fas fa-check"></i>';
        btnElement.style.background = '#25D366'; // Hijau terang
        btnElement.style.color = '#000000'; // Ikon jadi hitam
        btnElement.href = "cart.html"; // Ubah link menuju halaman keranjang
        btnElement.title = "Sudah di keranjang, pergi ke Checkout";
        
        // Matikan fungsi klik "Tambah" agar tidak dobel
        btnElement.onclick = null; 
    }
}

// ==========================================
// FUNGSI UNTUK MENAMBAH KE KERANJANG (ANIMASI IKON BOX)
// ==========================================
window.addToCart = function(event, productId, btnElement) {
    event.preventDefault(); 

    // 1. Cari elemen ikon keranjang di atas (Navbar)
    const cartIconNavbar = document.querySelector('.cart-icon');

    // --- LOGIKA ANIMASI IKON TERBANG ---
    if (cartIconNavbar) {
        // Ambil posisi awal (tombol yang diklik) dan posisi tujuan (keranjang navbar)
        const btnRect = btnElement.getBoundingClientRect();
        const cartRect = cartIconNavbar.getBoundingClientRect();

        // Buat elemen ikon box baru
        const flyingIcon = document.createElement('i');
        flyingIcon.className = 'fas fa-box flying-icon'; // Pakai ikon kardus (box)

        // Set posisi awal tepat di tengah tombol yang diklik
        flyingIcon.style.left = `${btnRect.left + (btnRect.width / 2)}px`;
        flyingIcon.style.top = `${btnRect.top + (btnRect.height / 2)}px`;
        flyingIcon.style.transform = 'translate(-50%, -50%) scale(1)';

        // Masukkan ke dalam layar
        document.body.appendChild(flyingIcon);

        // Mulai animasi terbang ke atas
        requestAnimationFrame(() => {
            // Bergerak ke posisi keranjang navbar, mengecil, dan sedikit transparan
            flyingIcon.style.left = `${cartRect.left + (cartRect.width / 2)}px`;
            flyingIcon.style.top = `${cartRect.top + (cartRect.height / 2)}px`;
            flyingIcon.style.transform = 'translate(-50%, -50%) scale(0.3)';
            flyingIcon.style.opacity = '0.3';
        });

        // Hapus ikon setelah animasi selesai (0.6 detik)
        setTimeout(() => {
            flyingIcon.remove();
            
            // Efek membesar (bounce) pada ikon keranjang navbar saat dimasukkan
            cartIconNavbar.style.transition = "transform 0.2s ease";
            cartIconNavbar.style.transform = "scale(1.2)";
            setTimeout(() => {
                cartIconNavbar.style.transform = "scale(1)";
            }, 200);
        }, 600);
    }

    // --- LOGIKA PENYIMPANAN DATA KERANJANG ---
    let cart = JSON.parse(localStorage.getItem('hita_cart')) || [];
    const productToAdd = window.allProducts.find(p => p.id === productId);
    
    if (productToAdd && !cart.some(item => item.id === productId)) {
        cart.push(productToAdd);
        localStorage.setItem('hita_cart', JSON.stringify(cart));
        
        // Ubah tampilan tombol jadi centang hijau saat animasi hampir selesai
        setTimeout(() => {
            btnElement.innerHTML = '<i class="fas fa-check"></i>';
            btnElement.style.background = '#25D366'; 
            btnElement.style.color = '#000000'; 
            btnElement.style.borderColor = '#25D366';
            btnElement.href = "cart.html"; 
            btnElement.title = "Sudah di keranjang, pergi ke Checkout";
            btnElement.onclick = null; 
        }, 400); 
    }
}
