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
        const expiryTime = new Date(item.expiry).getTime();
        const isExpired = now > expiryTime;

        const card = document.createElement("div");
        card.className = "link-card";
        card.innerHTML = `
            <h3>${item.title}</h3>
            <div class="link-info">
                <p><strong>Link Pendek:</strong> <a href="${item.originalUrl}" target="_blank">${item.shortUrl}</a></p>
                <p><strong>URL Asli:</strong> ${item.originalUrl}</p>
                <p><strong>Durasi Aktif Hingga:</strong> ${new Date(item.expiry).toLocaleString('id-ID')} ${isExpired ? '<b style="color:#ff004f;">(Kedaluwarsa)</b>' : ''}</p>
            </div>
            <div class="actions">
                <button class="btn" onclick="copyToClipboard('${item.shortUrl}')">Salin Link</button>
                <button class="btn" style="background-color: #333;" onclick="deleteLink(${index})">Hapus</button>
            </div>
        `;
        listContainer.appendChild(card);
    });
}

// Proses Pembuatan Link dengan Loading & Progress Bar
function handleCreateLink(e) {
    e.preventDefault();

    const title = document.getElementById("title").value;
    const originalUrl = document.getElementById("originalUrl").value;
    const customSlug = document.getElementById("customSlug").value.trim();
    const expiry = document.getElementById("expiry").value;

    const shortUrl = window.location.origin + "/" + customSlug;

    // Cek duplikasi slug
    const links = getStoredLinks();
    if (links.some(link => link.shortUrl === shortUrl)) {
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
            links.push({ title, originalUrl, shortUrl, expiry });
            saveLinks(links);

            alert("Link berhasil diperpendek!");
            window.location.href = "index.html";
        }
    }, 40); // Kecepatan loading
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
