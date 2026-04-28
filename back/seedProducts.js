require('dotenv').config();
const mongoose = require('mongoose');
const Product = require('./models/Product');

const img = (cat) => `https://placehold.co/600x400/1a1a2e/ffffff?text=${encodeURIComponent(cat)}`;

const products = [
    // ── LAPTOPS ──────────────────────────────────────────────────
    { name: 'Apple MacBook Air M2', brand: 'Apple', category: 'Laptops', price: 114900, originalPrice: 119900, stock: 25, badge: 'Hot', featured: true, description: '13.6-inch Liquid Retina display, Apple M2 chip, 8GB RAM, 256GB SSD. All-day battery life.' },
    { name: 'Dell XPS 15', brand: 'Dell', category: 'Laptops', price: 139990, originalPrice: 159990, stock: 15, badge: 'Sale', featured: false, description: '15.6-inch OLED display, Intel Core i7, 16GB RAM, 512GB SSD, NVIDIA RTX 3050.' },
    { name: 'HP Spectre x360 14', brand: 'HP', category: 'Laptops', price: 129990, originalPrice: 139990, stock: 18, badge: '', featured: true, description: 'OLED 2-in-1 convertible, Intel Core i7, 16GB RAM, 512GB SSD, Intel Iris Xe.' },
    { name: 'Lenovo ThinkPad X1 Carbon', brand: 'Lenovo', category: 'Laptops', price: 155000, originalPrice: 170000, stock: 10, badge: 'New', featured: false, description: 'Ultra-lightweight business laptop, Intel Core i7, 16GB RAM, 1TB SSD, military-grade tested.' },
    { name: 'ASUS ROG Zephyrus G14', brand: 'ASUS', category: 'Laptops', price: 109990, originalPrice: 124990, stock: 20, badge: 'Hot', featured: true, description: 'AMD Ryzen 9, NVIDIA RTX 4060, 16GB RAM, 1TB SSD. The ultimate gaming laptop.' },
    { name: 'Microsoft Surface Pro 9', brand: 'Microsoft', category: 'Laptops', price: 139999, originalPrice: 149999, stock: 12, badge: '', featured: false, description: '13-inch PixelSense display, Intel Core i5, 8GB RAM, 256GB SSD, Windows 11.' },
    { name: 'Acer Swift 5', brand: 'Acer', category: 'Laptops', price: 89990, originalPrice: 99990, stock: 22, badge: 'Sale', featured: false, description: 'Ultra-light 15-inch laptop under 1kg, Intel Core i7, 16GB RAM, 512GB SSD.' },
    { name: 'Samsung Galaxy Book3 Pro', brand: 'Samsung', category: 'Laptops', price: 134990, originalPrice: 149990, stock: 14, badge: '', featured: false, description: 'Dynamic AMOLED 2X display, Intel Core i7, 16GB RAM, 512GB SSD, slim design.' },
    { name: 'MacBook Pro 14 M3 Pro', brand: 'Apple', category: 'Laptops', price: 199900, originalPrice: 209900, stock: 8, badge: 'New', featured: true, description: 'Apple M3 Pro chip, 18GB RAM, 512GB SSD, Liquid Retina XDR display, 22-hour battery.' },
    { name: 'Lenovo IdeaPad Gaming 3', brand: 'Lenovo', category: 'Laptops', price: 61990, originalPrice: 74990, stock: 30, badge: 'Sale', featured: false, description: 'AMD Ryzen 5, NVIDIA GTX 1650, 8GB RAM, 512GB SSD. Best budget gaming laptop.' },

    // ── TVs ──────────────────────────────────────────────────────
    { name: 'Samsung 65" QLED 4K Smart TV', brand: 'Samsung', category: 'TVs', price: 119990, originalPrice: 149990, stock: 15, badge: 'Sale', featured: true, description: 'QLED 4K display, 120Hz refresh, Tizen OS, Dolby Atmos, 4 HDMI ports.' },
    { name: 'LG C3 55" OLED evo 4K', brand: 'LG', category: 'TVs', price: 109990, originalPrice: 134990, stock: 12, badge: 'Hot', featured: true, description: 'OLED evo panel, α9 Gen6 AI Processor, G-Sync, FreeSync, Dolby Vision IQ.' },
    { name: 'Sony Bravia XR A80L 55"', brand: 'Sony', category: 'TVs', price: 134990, originalPrice: 159990, stock: 10, badge: '', featured: false, description: 'OLED 4K HDR, Cognitive Processor XR, Perfect for PlayStation 5.' },
    { name: 'OnePlus TV 65 Y1S Pro', brand: 'OnePlus', category: 'TVs', price: 46999, originalPrice: 54999, stock: 25, badge: 'New', featured: false, description: '65-inch 4K QLED, Gamma Engine, O4A Certification, 30W Stereo Sound.' },
    { name: 'Xiaomi Smart TV 5X 55"', brand: 'Xiaomi', category: 'TVs', price: 34999, originalPrice: 44999, stock: 30, badge: 'Sale', featured: false, description: '55-inch 4K 60Hz, PatchWall OS, Dolby Vision, HDR10+, 30W Speakers.' },
    { name: 'TCL C835 65" Mini LED', brand: 'TCL', category: 'TVs', price: 89999, originalPrice: 109999, stock: 18, badge: 'Hot', featured: false, description: 'Mini LED 144Hz, AMD FreeSync Premium Pro, Game Master Pro, Dolby Atmos.' },
    { name: 'Samsung 75" Crystal 4K UHD', brand: 'Samsung', category: 'TVs', price: 89990, originalPrice: 119990, stock: 8, badge: 'Sale', featured: false, description: '75-inch Crystal UHD, PurColor, Mega Contrast, Tizen Smart TV, AirSlim.' },
    { name: 'LG NanoCell 75" NANO75 4K', brand: 'LG', category: 'TVs', price: 79990, originalPrice: 99990, stock: 10, badge: '', featured: false, description: 'NanoCell 4K, α5 Gen6 AI Processor, ThinQ AI, webOS 23, Filmmaker Mode.' },
    { name: 'Sony Bravia X80L 43"', brand: 'Sony', category: 'TVs', price: 49990, originalPrice: 59990, stock: 20, badge: 'New', featured: false, description: '4K HDR, X-Reality PRO, Triluminos PRO, Google TV, Voice Search.' },
    { name: 'Vu 55" Premium 4K Android TV', brand: 'Vu', category: 'TVs', price: 28999, originalPrice: 35999, stock: 35, badge: 'Sale', featured: false, description: '55-inch 4K Android TV, 30W Sound Bar, Dolby Audio, Netflix/Prime certified.' },

    // ── WATCHES ──────────────────────────────────────────────────
    { name: 'Apple Watch Series 9', brand: 'Apple', category: 'Watches', price: 41900, originalPrice: 44900, stock: 30, badge: 'New', featured: true, description: 'Always-On Retina display, S9 SiP chip, double-tap gesture, blood oxygen sensor, GPS.' },
    { name: 'Samsung Galaxy Watch 6 Classic', brand: 'Samsung', category: 'Watches', price: 36999, originalPrice: 42999, stock: 25, badge: 'Hot', featured: false, description: 'Super AMOLED, rotating bezel, sapphire crystal glass, advanced health tracking, 40 hours battery.' },
    { name: 'Garmin Fenix 7X Solar', brand: 'Garmin', category: 'Watches', price: 74990, originalPrice: 84990, stock: 12, badge: '', featured: false, description: 'Solar charging, titanium body, 28-day battery, multi-GNSS, topo maps, military-grade toughness.' },
    { name: 'Fitbit Sense 2', brand: 'Fitbit', category: 'Watches', price: 19999, originalPrice: 24999, stock: 40, badge: 'Sale', featured: false, description: 'Advanced health smartwatch, stress management, ECG app, skin temperature sensor, 6-day battery.' },
    { name: 'OnePlus Watch 2', brand: 'OnePlus', category: 'Watches', price: 24999, originalPrice: 29999, stock: 35, badge: 'New', featured: false, description: 'AMOLED display, dual-OS, 100+ workout modes, 100-hour battery, Snapdragon W5 Gen1.' },
    { name: 'boAt Wave Sigma', brand: 'boAt', category: 'Watches', price: 1999, originalPrice: 3499, stock: 100, badge: 'Sale', featured: false, description: '1.85-inch HD display, Bluetooth calling, 700 nits brightness, SpO2 monitoring, 7-day battery.' },
    { name: 'Noise ColorFit Ultra 3', brand: 'Noise', category: 'Watches', price: 2999, originalPrice: 4999, stock: 80, badge: '', featured: false, description: '1.96-inch AMOLED, Bluetooth calling, 100+ sports modes, IP68, stress & sleep tracking.' },
    { name: 'Apple Watch Ultra 2', brand: 'Apple', category: 'Watches', price: 89900, originalPrice: 89900, stock: 8, badge: 'New', featured: true, description: 'Titanium case, 49mm display, ocean band, extreme sports ready, 60-hour battery life.' },
    { name: 'Amazfit GTR 4', brand: 'Amazfit', category: 'Watches', price: 14999, originalPrice: 19999, stock: 45, badge: 'Sale', featured: false, description: '1.43-inch AMOLED, 150+ sports modes, Alexa built-in, GPS+GLONASS, 14-day battery.' },
    { name: 'Fossil Gen 6 Hybrid', brand: 'Fossil', category: 'Watches', price: 12995, originalPrice: 17995, stock: 30, badge: '', featured: false, description: 'Classic analog design with digital heart rate monitoring, 2-week battery, Alexa built-in.' },

    // ── AUDIO ────────────────────────────────────────────────────
    { name: 'Sony WH-1000XM5', brand: 'Sony', category: 'Audio', price: 29990, originalPrice: 34990, stock: 30, badge: 'Hot', featured: true, description: 'Industry-leading noise cancelling, 30hr battery, crystal clear calls, multipoint connection.' },
    { name: 'Apple AirPods Pro 2nd Gen', brand: 'Apple', category: 'Audio', price: 24900, originalPrice: 26900, stock: 40, badge: 'New', featured: true, description: 'Active Noise Cancellation, Transparency mode, Adaptive EQ, MagSafe charging, H2 chip.' },
    { name: 'Bose QuietComfort 45', brand: 'Bose', category: 'Audio', price: 29900, originalPrice: 32900, stock: 20, badge: '', featured: false, description: 'Acclaimed noise cancellation, 24hr battery, lightweight design, multipoint Bluetooth.' },
    { name: 'JBL Flip 6', brand: 'JBL', category: 'Audio', price: 9999, originalPrice: 12999, stock: 50, badge: 'Sale', featured: false, description: 'Portable speaker, IP67 waterproof, 12hr playing time, JBL PartyBoost, punchy bass.' },
    { name: 'boAt Rockerz 550 Pro', brand: 'boAt', category: 'Audio', price: 1799, originalPrice: 4999, stock: 80, badge: 'Sale', featured: false, description: 'Over-ear Bluetooth headphone, 50-hour playtime, ASAP Charge, ENx tech for calls.' },
    { name: 'Samsung Galaxy Buds2 Pro', brand: 'Samsung', category: 'Audio', price: 12999, originalPrice: 17999, stock: 35, badge: 'Sale', featured: false, description: '360° Audio, ANC, ergonomic fit, 8hr battery, IPX7 water resistance.' },
    { name: 'Sennheiser Momentum 4', brand: 'Sennheiser', category: 'Audio', price: 29990, originalPrice: 34990, stock: 15, badge: '', featured: false, description: '60-hour ANC headphones, hi-fi sound, Bluetooth 5.2, adaptive noise cancellation.' },
    { name: 'Marshall Emberton II', brand: 'Marshall', category: 'Audio', price: 9999, originalPrice: 12999, stock: 45, badge: 'New', featured: false, description: 'IP67 waterproof portable speaker, 30-hour playtime, 360° sound, True Wireless Stereo.' },
    { name: 'Apple AirPods 3rd Gen', brand: 'Apple', category: 'Audio', price: 19900, originalPrice: 19900, stock: 55, badge: '', featured: false, description: 'Spatial Audio with dynamic head tracking, Adaptive EQ, MagSafe charging, 30hr with case.' },
    { name: 'Bose SoundLink Revolve+', brand: 'Bose', category: 'Audio', price: 24900, originalPrice: 29900, stock: 20, badge: '', featured: false, description: '360° portable speaker, 17hr battery, IPX4 water resistant, built-in speakerphone.' },

    // ── CAMERAS ──────────────────────────────────────────────────
    { name: 'Sony Alpha A7 IV Mirrorless', brand: 'Sony', category: 'Cameras', price: 259990, originalPrice: 279990, stock: 8, badge: 'Hot', featured: true, description: '33MP full-frame sensor, 4K 60fps video, real-time eye tracking, 10fps burst, touchscreen.' },
    { name: 'Canon EOS R6 Mark II', brand: 'Canon', category: 'Cameras', price: 249990, originalPrice: 269990, stock: 10, badge: '', featured: false, description: '40fps RAW burst, 6K RAW video, IBIS, dual card slots, subject detection AF.' },
    { name: 'Nikon Z6 III', brand: 'Nikon', category: 'Cameras', price: 219990, originalPrice: 239990, stock: 12, badge: 'New', featured: false, description: '24.5MP BSI CMOS, 6K 60fps video, Expeed 7, subject detection, IBIS, dual Cardslot.' },
    { name: 'Fujifilm X100VI', brand: 'Fujifilm', category: 'Cameras', price: 149990, originalPrice: 164990, stock: 6, badge: 'New', featured: false, description: '40MP APS-C X-Trans sensor, 6.2K video, IBIS, Film Simulations, fixed 23mm f/2 lens.' },
    { name: 'GoPro HERO12 Black', brand: 'GoPro', category: 'Cameras', price: 40990, originalPrice: 47990, stock: 25, badge: 'Sale', featured: true, description: '5.3K video, HyperSmooth 6.0 stabilization, waterproof to 10m, HDR photo/video.' },
    { name: 'DJI Osmo Action 4', brand: 'DJI', category: 'Cameras', price: 33990, originalPrice: 38990, stock: 20, badge: '', featured: false, description: '4K 120fps, -20°C cold resistance, 10m waterproof, 2.5hr battery, magnetic quick-release.' },
    { name: 'Canon PowerShot G7X Mark III', brand: 'Canon', category: 'Cameras', price: 57990, originalPrice: 62990, stock: 15, badge: 'Sale', featured: false, description: '20.1MP, 4K video, 4.2x zoom, pop-up EVF, vertical video recording, Wi-Fi & Bluetooth.' },
    { name: 'Sony ZV-E10', brand: 'Sony', category: 'Cameras', price: 59990, originalPrice: 69990, stock: 18, badge: '', featured: false, description: 'APS-C mirrorless vlog camera, 4K video, directional 3-capsule mic, bokeh switch, E-mount.' },
    { name: 'Nikon Z50 II', brand: 'Nikon', category: 'Cameras', price: 79990, originalPrice: 89990, stock: 14, badge: 'New', featured: false, description: '20.9MP APS-C, 4K 30fps, Expeed 7, 11fps continuous, Bluetooth & Wi-Fi.' },
    { name: 'DJI Mini 4 Pro Drone', brand: 'DJI', category: 'Cameras', price: 76900, originalPrice: 84900, stock: 10, badge: 'Hot', featured: false, description: '4K 60fps drone under 249g, omnidirectional obstacle sensing, 34-min flight time, ActiveTrack 360.' },

    // ── SMARTPHONES ──────────────────────────────────────────────
    { name: 'Apple iPhone 15 Pro', brand: 'Apple', category: 'Smartphones', price: 134900, originalPrice: 139900, stock: 30, badge: 'Hot', featured: true, description: 'A17 Pro chip, titanium design, 48MP main camera, Action button, USB-C, ProMotion 120Hz.' },
    { name: 'Samsung Galaxy S24 Ultra', brand: 'Samsung', category: 'Smartphones', price: 134999, originalPrice: 149999, stock: 25, badge: 'New', featured: true, description: '200MP camera, built-in S Pen, Snapdragon 8 Gen 3, 5000mAh, 12GB RAM, 45W fast charging.' },
    { name: 'OnePlus 12', brand: 'OnePlus', category: 'Smartphones', price: 64999, originalPrice: 69999, stock: 40, badge: 'Hot', featured: false, description: 'Snapdragon 8 Gen 3, 100W SUPERVOOC, 50MP Hasselblad triple camera, 5400mAh, 6.82" LTPO AMOLED.' },
    { name: 'Google Pixel 8 Pro', brand: 'Google', category: 'Smartphones', price: 106999, originalPrice: 119999, stock: 20, badge: 'Sale', featured: false, description: 'Google Tensor G3, 50MP triple camera, 7 years updates, temperature sensor, Magic Eraser.' },
    { name: 'Xiaomi 14', brand: 'Xiaomi', category: 'Smartphones', price: 69999, originalPrice: 79999, stock: 35, badge: 'New', featured: false, description: 'Snapdragon 8 Gen 3, Leica camera, 90W HyperCharge, IP68, 6.36" LTPO AMOLED, 4610mAh.' },
    { name: 'Nothing Phone (2)', brand: 'Nothing', category: 'Smartphones', price: 44999, originalPrice: 49999, stock: 45, badge: '', featured: false, description: 'Snapdragon 8+ Gen 1, Glyph Interface, 50MP Sony IMX890, 4700mAh, 45W fast charge.' },
    { name: 'realme GT 5 Pro', brand: 'realme', category: 'Smartphones', price: 45999, originalPrice: 52999, stock: 50, badge: 'Sale', featured: false, description: 'Snapdragon 8 Gen 3, 144Hz ProRes display, 50MP Sony camera, 5400mAh, 100W SuperVOOC.' },
    { name: 'Apple iPhone 15', brand: 'Apple', category: 'Smartphones', price: 79900, originalPrice: 84900, stock: 35, badge: '', featured: false, description: 'A16 Bionic, 48MP main camera, Dynamic Island, USB-C, 6.1-inch Super Retina XDR.' },
    { name: 'Samsung Galaxy A55 5G', brand: 'Samsung', category: 'Smartphones', price: 34999, originalPrice: 39999, stock: 60, badge: 'New', featured: false, description: 'Exynos 1480, 50MP triple camera, IP67, 120Hz AMOLED, 5000mAh, OIS, 25W charging.' },
    { name: 'Vivo X100 Pro', brand: 'Vivo', category: 'Smartphones', price: 89999, originalPrice: 99999, stock: 25, badge: 'Hot', featured: false, description: 'Dimensity 9300, 50MP ZEISS triple periscope camera, 100W FlashCharge, 6.78" LTPO AMOLED.' },

    // ── TABLETS ──────────────────────────────────────────────────
    { name: 'Apple iPad Pro 12.9" M2', brand: 'Apple', category: 'Tablets', price: 112900, originalPrice: 119900, stock: 15, badge: 'Hot', featured: true, description: 'M2 chip, Liquid Retina XDR display, ProMotion 120Hz, Apple Pencil 2, 5G option, Thunderbolt.' },
    { name: 'Samsung Galaxy Tab S9 Ultra', brand: 'Samsung', category: 'Tablets', price: 108999, originalPrice: 124999, stock: 12, badge: 'New', featured: false, description: '14.6-inch Dynamic AMOLED 2X, Snapdragon 8 Gen 2, S Pen included, DeX mode, IP68.' },
    { name: 'Apple iPad Air 5th Gen', brand: 'Apple', category: 'Tablets', price: 59900, originalPrice: 64900, stock: 20, badge: '', featured: false, description: 'M1 chip, 10.9-inch Liquid Retina display, Touch ID, USB-C, 5G capable, 10hr battery.' },
    { name: 'Lenovo Tab P12 Pro', brand: 'Lenovo', category: 'Tablets', price: 54999, originalPrice: 64999, stock: 18, badge: 'Sale', featured: false, description: '12.6-inch AMOLED, Snapdragon 870, 8GB RAM, 256GB storage, Precision Pen 3 included.' },
    { name: 'Samsung Galaxy Tab S9 FE', brand: 'Samsung', category: 'Tablets', price: 44999, originalPrice: 54999, stock: 25, badge: 'Sale', featured: false, description: '10.9-inch TFT, Exynos 1380, S Pen included, 8090mAh, IP68, 45W fast charging.' },
    { name: 'Apple iPad 10th Gen', brand: 'Apple', category: 'Tablets', price: 44900, originalPrice: 47900, stock: 30, badge: '', featured: false, description: 'A14 Bionic, 10.9-inch Liquid Retina, USB-C, 12MP Wide camera, Wi-Fi 6, all-day battery.' },
    { name: 'Xiaomi Pad 6', brand: 'Xiaomi', category: 'Tablets', price: 26999, originalPrice: 34999, stock: 35, badge: 'Sale', featured: false, description: 'Snapdragon 870, 11-inch 144Hz LCD, 8840mAh, 33W charging, 2.8K resolution, quad speakers.' },
    { name: 'OnePlus Pad Go', brand: 'OnePlus', category: 'Tablets', price: 19999, originalPrice: 24999, stock: 40, badge: 'New', featured: false, description: '11.35-inch 90Hz LCD, MediaTek Helio G99, 8GB RAM, 256GB, 8000mAh, 18W charging.' },
    { name: 'realme Pad 2', brand: 'realme', category: 'Tablets', price: 17999, originalPrice: 21999, stock: 45, badge: '', featured: false, description: '11.5-inch 8MP display, Unisoc T616, 7050mAh, Quad speakers, 18W fast charge, RAM extension.' },
    { name: 'Amazon Kindle Paperwhite', brand: 'Amazon', category: 'Tablets', price: 14999, originalPrice: 17999, stock: 60, badge: 'Sale', featured: false, description: '6.8-inch glare-free Paperwhite display, 3-month free Kindle Unlimited, waterproof, 10 weeks battery.' },

    // ── ACCESSORIES ──────────────────────────────────────────────
    { name: 'Apple MagSafe Charger 15W', brand: 'Apple', category: 'Accessories', price: 4900, originalPrice: 4900, stock: 100, badge: '', featured: false, description: 'Magnetic alignment, up to 15W wireless charging for iPhone 12 and later, USB-C connector.' },
    { name: 'Anker 65W GaN Prime Charger', brand: 'Anker', category: 'Accessories', price: 3499, originalPrice: 4999, stock: 80, badge: 'Sale', featured: false, description: '3-port 65W GaN charger, 2× USB-C + 1× USB-A, compact design, folds flat, fast charge.' },
    { name: 'Samsung 45W Super Fast Charger', brand: 'Samsung', category: 'Accessories', price: 2999, originalPrice: 3499, stock: 90, badge: '', featured: false, description: 'USB-C 45W, compatible with Galaxy S/Note/Tab, Adaptive Fast Charging, travel-ready compact.' },
    { name: 'Belkin 3-in-1 MagSafe Charger', brand: 'Belkin', category: 'Accessories', price: 14999, originalPrice: 17999, stock: 30, badge: 'New', featured: false, description: 'Charge iPhone+Apple Watch+AirPods simultaneously, 15W MagSafe, foldable design, MFi certified.' },
    { name: 'Logitech MX Master 3S Mouse', brand: 'Logitech', category: 'Accessories', price: 9995, originalPrice: 12995, stock: 40, badge: 'Hot', featured: true, description: '8000 DPI, MagSpeed scroll, Bluetooth, USB-C, works on glass, 70-day battery, 7 buttons.' },
    { name: 'Apple USB-C to Lightning Cable', brand: 'Apple', category: 'Accessories', price: 1900, originalPrice: 1900, stock: 150, badge: '', featured: false, description: 'MFi certified, 1m braided cable, fast charging up to 20W, durable woven design.' },
    { name: 'Spigen Ultra Hybrid Case iPhone 15', brand: 'Spigen', category: 'Accessories', price: 1499, originalPrice: 2499, stock: 120, badge: 'Sale', featured: false, description: 'Transparent back, military-grade drop protection, precise cutouts, raised bezels, slim profile.' },
    { name: 'JBL Clip 4 Portable Speaker', brand: 'JBL', category: 'Accessories', price: 4499, originalPrice: 5999, stock: 55, badge: 'Sale', featured: false, description: 'IP67 waterproof, built-in carabiner, 10hr battery, JBL Pure Bass, USB-C charging.' },
    { name: 'SanDisk 1TB Portable SSD', brand: 'SanDisk', category: 'Accessories', price: 9999, originalPrice: 13999, stock: 35, badge: 'Hot', featured: false, description: 'USB 3.2 Gen 2, 1050MB/s read speed, IP55 water/dust resistance, 3-year warranty.' },
    { name: 'Ugreen 10-in-1 USB-C Hub', brand: 'Ugreen', category: 'Accessories', price: 4599, originalPrice: 6599, stock: 60, badge: 'New', featured: false, description: '4K HDMI, 100W PD, USB 3.0, SD/TF card reader, Ethernet, VGA — all in one hub.' },
];

mongoose.connect(process.env.MONGO_URI).then(async () => {
    let added = 0, skipped = 0;
    for (const p of products) {
        const exists = await Product.findOne({ name: p.name });
        if (!exists) {
            await Product.create({
                ...p,
                rating: +(Math.random() * 1.5 + 3.5).toFixed(1),
                numReviews: Math.floor(Math.random() * 180 + 20),
                images: [img(p.category)]
            });
            added++;
        } else { skipped++; }
    }
    console.log(`✅ Done! Added: ${added}, Skipped: ${skipped}`);
    process.exit(0);
}).catch(e => { console.error('❌', e.message); process.exit(1); });
