// Cek otomatis saat halaman dimuat: Apakah pengguna mengakses link shorten?
document.addEventListener("DOMContentLoaded", () => {
    checkAndRedirect();
});

// Fungsi untuk memeriksa URL dan melakukan Redirect Otomatis
function checkAndRedirect() {
    const searchParam = window.location.search; // Mengambil query "?/nama-link"
    
    if (searchParam.startsWith("?/")) {
        const slug = searchParam.replace("?/", "").trim();
        const links = getStoredLinks();
        const foundLink = links.find(item => item.slug === slug);

        if (foundLink) {
            const now = new Date().getTime();

            // Cek apakah link memiliki durasi custom dan sudah kedaluwarsa
            if (foundLink.durationType === "custom" && foundLink.expiry) {
                const expiryTime = new Date(foundLink.expiry).getTime();
                if (now > expiryTime) {
                    document.body.innerHTML = `
                        <div style="color: white; text-align: center; margin-top: 50px; font-family: sans-serif;">
                            <h2 style="color: #ff004f;">Link Kedaluwarsa!</h2>
                            <p>Maaf, link ini sudah tidak aktif lagi.</p>
                            <br>
                            <a href="${window.location.origin}" style="color: #25f4ee;">Kembali ke Beranda</a>
                        </div>
                    `;
                    return;
                }
            }

            // Pengalihan Otomatis ke Link Asli jika permanen atau belum kedaluwarsa
            window.location.href = foundLink.originalUrl;
        } else {
            document.body.innerHTML = `
                <div style="color: white; text-align: center; margin-top: 50px; font-family: sans-serif;">
                    <h2 style="color: #ff004f;">Link Tidak Ditemukan!</h2>
                    <p>Link pendek yang Anda tuju tidak terdaftar.</p>
                    <br>
                    <a href="${window.location.origin}" style="color: #25f4ee;">Kembali ke Beranda</a>
                </div>
            `;
        }
    }
}

// Ambil data dari LocalStorage
function getStoredLinks() {
    return JSON.parse(localStorage.getItem("daus_shortened_links")) || [];
}

// Simpan data ke LocalStorage
function saveLinks(links) {
    localStorage.setItem("daus_shortened_links", JSON.stringify(links));
}

// Render daftar link di index.html
function renderList() {
    const listContainer = document.getElementById("linkList");
    if (!listContainer) return;

    const links = getStoredLinks();
    listContainer.innerHTML = "";

    if (links.length === 0) {
        listContainer.innerHTML = "<p style='text-align:center; color: #888;'>Belum ada link yang diperpendek.</p>";
        return;
    }

    const now = new Date().getTime();

    links.forEach((item, index) => {
        let expiryText = "";
        let isExpired = false;

        if (item.durationType === "permanent") {
            expiryText = "<b style='color:#25f4ee;'>Permanen</b>";
        } else if (item.expiry) {
            const expiryTime = new Date(item.expiry).getTime();
            isExpired = now > expiryTime;
            expiryText = `${new Date(item.expiry).toLocaleString('id-ID')} ${isExpired ? '<b style="color:#ff004f;">(Kedaluwarsa)</b>' : ''}`;
        }

        const card = document.createElement("div");
        card.className = "link-card";
        card.innerHTML = `
            <h3>${item.title}</h3>
            <div class="link-info">
                <p><strong>Link Pendek:</strong> <a href="${item.shortUrl}" target="_blank">${item.shortUrl}</a></p>
                <p><strong>URL Asli:</strong> ${item.originalUrl}</p>
                <p><strong>Durasi Aktif:</strong> ${expiryText}</p>
            </div>
            <div class="actions">
                <button class="btn" onclick="copyToClipboard('${item.shortUrl}')">Salin Link</button>
                <button class="btn" style="background-color: #333;" onclick="deleteLink(${index})">Hapus</button>
            </div>
        `;
        listContainer.appendChild(card);
    });
}

// Proses Pembuatan Link
function handleCreateLink(e) {
    e.preventDefault();

    const title = document.getElementById("title").value.trim();
    const originalUrl = document.getElementById("originalUrl").value.trim();
    const customSlug = document.getElementById("customSlug").value.trim().replace(/\s+/g, '-');
    const durationType = document.getElementById("durationType").value;
    const expiry = document.getElementById("expiry").value;

    // --- FIX VALIDASI: Title, URL Asli, dan Nama Link tidak boleh sama ---
    const lowerTitle = title.toLowerCase();
    const lowerOriginal = originalUrl.toLowerCase();
    const lowerSlug = customSlug.toLowerCase();

    if (lowerTitle === lowerOriginal || lowerTitle === lowerSlug || lowerOriginal === lowerSlug) {
        alert("Validasi Gagal: Title, Link Asli, dan Nama Link (Custom Slug) tidak boleh ada yang sama persis!");
        return;
    }

    const shortUrl = window.location.origin + "/?/" + customSlug;

    // Cek duplikasi slug
    const links = getStoredLinks();
    if (links.some(link => link.slug === customSlug)) {
        alert("Nama link (slug) sudah digunakan, gunakan nama lain!");
        return;
    }

    // Tampilkan Loading Bar
    const loadingBox = document.getElementById("loadingBox");
    const progressBar = document.getElementById("progressBar");
    loadingBox.style.display = "block";

    let progress = 0;
    const interval = setInterval(() => {
        progress += 5;
        progressBar.style.width = progress + "%";
        progressBar.innerText = progress + "%";

        if (progress >= 100) {
            clearInterval(interval);
            
            // Simpan Data
            links.push({ title, originalUrl, shortUrl, slug: customSlug, durationType, expiry });
            saveLinks(links);

            alert("Link berhasil diperpendek!");
            window.location.href = "index.html";
        }
    }, 40);
}

// Fungsi Salin Link
function copyToClipboard(text) {
    navigator.clipboard.writeText(text).then(() => {
        alert("Link berhasil disalin: " + text);
    }).catch(() => {
        alert("Gagal menyalin link.");
    });
}

// Fungsi Hapus Link dengan Konfirmasi Kode Acak
function deleteLink(index) {
    const randomCode = Math.floor(1000 + Math.random() * 9000).toString();
    const userInput = prompt(`Untuk menghapus link ini, masukkan kode konfirmasi berikut: ${randomCode}`);

    if (userInput === randomCode) {
        const links = getStoredLinks();
        links.splice(index, 1);
        saveLinks(links);
        alert("Link berhasil dihapus!");
        renderList();
    } else if (userInput !== null) {
        alert("Kode konfirmasi salah. Penghapusan dibatalkan.");
    }
}
