
let allMedia = [];
let selectedGenre = "All";

// ========================================
// 1. NAVIGATION
// ========================================

function updateNavigation() {

    const loggedIn = isLoggedIn();
    const user = getUser();

    document.getElementById("login-link").hidden = loggedIn;

    document.getElementById("logout-btn").hidden = !loggedIn;

    document.getElementById("creator-menu").hidden =
        !loggedIn || getRole() !== "creator";

    const userName = document.getElementById("user-name");

    userName.hidden = !loggedIn;
    userName.textContent = user ? user.name : "";
}

document.getElementById("logout-btn")
    .addEventListener("click", logout);


// ========================================
// 2. GET MEDIA
// ========================================

async function loadMedia() {

    const loading = document.getElementById("loading");
    const errorElement = document.getElementById("fetch-error");

    loading.hidden = false;
    errorElement.textContent = "";

    try {

        allMedia = [];

        let page = 1;
        let lastPage = 1;

        // Mengambil semua halaman data dari API
        do {

            const { data } = await apiFetch(`/media?page=${page}`);

            allMedia.push(...data.data);

            lastPage = data.meta?.last_page || 1;

            page++;

        } while (page <= lastPage);

        renderHero();
        renderCategories();
        filterMedia();

    } catch (error) {

        errorElement.textContent =
            "Gagal memuat media: " + error.message;

    } finally {

        loading.hidden = true;

    }
}


// ========================================
// 3. HERO BANNER
// ========================================

function renderHero() {

    if (allMedia.length === 0) return;

    // Prioritaskan media yang memiliki thumbnail
    const featured = allMedia.find(
        media => media.thumbnail_url
    ) || allMedia[0];

    const heroBanner = document.getElementById("hero-banner");

    document.getElementById("hero-title").textContent =
        featured.title;

    document.getElementById("hero-description").textContent =
        `${featured.genre} • ${featured.year} • ${featured.type}`;

    if (featured.thumbnail_url) {

        heroBanner.style.backgroundImage = `
            linear-gradient(
                90deg,
                rgba(7, 12, 20, 0.98) 0%,
                rgba(7, 12, 20, 0.70) 40%,
                rgba(7, 12, 20, 0.10) 100%
            ),
            url("${featured.thumbnail_url}")
        `;

        heroBanner.style.backgroundSize = "cover";
        heroBanner.style.backgroundPosition = "center";

    } else {

        heroBanner.style.backgroundImage = "";

    }
}


// ========================================
// 4. CATEGORY FILTER
// ========================================

function renderCategories() {

    const container = document.getElementById("categories");

    container.replaceChildren();

    // Mengambil genre unik dari database
    const genres = [
        "All",
        ...new Set(allMedia.map(media => media.genre))
    ];

    genres.forEach(genre => {

        const button = document.createElement("button");

        button.textContent = genre;
        button.className = "category-btn";

        // Menambahkan thumbnail pada kategori
        const categoryMedia = allMedia.find(media =>

            media.genre === genre && media.thumbnail_url

        );

        if (categoryMedia) {

            button.style.backgroundImage = `
                linear-gradient(
                    rgba(9, 19, 29, 0.45),
                    rgba(9, 19, 29, 0.65)
                ),
                url("${categoryMedia.thumbnail_url}")
            `;

        }

        // Kategori aktif
        if (genre === selectedGenre) {

            button.classList.add("active");

        }

        button.setAttribute(
            "aria-pressed",
            String(genre === selectedGenre)
        );

        // Event ketika kategori diklik
        button.addEventListener("click", () => {

            selectedGenre = genre;

            renderCategories();
            filterMedia();

        });

        container.appendChild(button);

    });
}


// ========================================
// 5. PLACEHOLDER THUMBNAIL
// ========================================

function createPlaceholder() {

    const placeholder = document.createElement("div");

    placeholder.className = "media-placeholder";
    placeholder.textContent = "🎬";

    return placeholder;
}


// ========================================
// 6. RENDER MEDIA CARD
// ========================================

function renderMedia(mediaList) {

    const grid = document.getElementById("media-grid");

    grid.replaceChildren();

    if (mediaList.length === 0) {

        const message = document.createElement("p");

        message.textContent = "Media tidak ditemukan.";

        grid.appendChild(message);

        return;
    }

    mediaList.forEach(media => {

        // Membuat card
        const card = document.createElement("article");

        card.className = "media-card";

        // Thumbnail media
        if (media.thumbnail_url) {

            const image = document.createElement("img");

            image.src = media.thumbnail_url;
            image.alt = media.title;
            image.className = "media-thumbnail";
            image.loading = "lazy";

            // Jika gambar gagal dimuat
            image.addEventListener("error", () => {

                image.replaceWith(createPlaceholder());

            }, { once: true });

            card.appendChild(image);

        } else {

            card.appendChild(createPlaceholder());

        }

        // Judul
        const title = document.createElement("h3");

        title.textContent = media.title;

        // Genre dan tahun
        const info = document.createElement("p");

        info.textContent = `${media.genre} • ${media.year}`;

        // Jenis media
        const type = document.createElement("span");

        type.className = "media-type";
        type.textContent = media.type;

        card.append(title, info, type);

        grid.appendChild(card);

    });
}


// ========================================
// 7. SEARCH AND FILTER
// ========================================

function filterMedia() {

    const search = document
        .getElementById("search-input")
        .value
        .toLowerCase()
        .trim();

    const filtered = allMedia.filter(media => {

        const matchSearch =
            media.title.toLowerCase().includes(search);

        const matchGenre =
            selectedGenre === "All" ||
            media.genre === selectedGenre;

        return matchSearch && matchGenre;

    });

    renderMedia(filtered);
}

document.getElementById("search-input")
    .addEventListener("input", filterMedia);


// ========================================
// 8. INITIALIZATION
// ========================================

function init() {

    updateNavigation();
    loadMedia();

}

init();
