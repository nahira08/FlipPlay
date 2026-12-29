
// =====================================
// GLOBAL VARIABLES
// =====================================

let allMedia = [];
let selectedGenre = "All";


// =====================================
// NAVIGATION
// =====================================

function updateNavigation() {

    const user = getUser();

    const loginLink = document.getElementById("login-link");
    const logoutButton = document.getElementById("logout-btn");
    const userName = document.getElementById("user-name");
    const creatorMenu = document.getElementById("creator-menu");

    if (isLoggedIn()) {

        loginLink.hidden = true;
        logoutButton.hidden = false;

        userName.hidden = false;
        userName.textContent = user?.name || "Pengguna";

        if (getRole() === "creator") {
            creatorMenu.hidden = false;
        }

    }

    logoutButton.addEventListener("click", logout);

}


// =====================================
// LOAD MEDIA FROM API
// =====================================

async function loadMedia() {

    const loading = document.getElementById("loading");
    const errorElement = document.getElementById("fetch-error");

    loading.hidden = false;
    errorElement.textContent = "";

    allMedia = [];

    try {

        let page = 1;
        let lastPage = 1;

        do {

            const { data } = await apiFetch(`/media?page=${page}`);

            const mediaData = data.data || [];

            allMedia.push(...mediaData);

            lastPage = data.meta?.last_page || 1;

            page++;

        } while (page <= lastPage);

        renderHero();
        renderCategories();
        renderMedia(allMedia);

    } catch (error) {

        errorElement.textContent = error.message;

    } finally {

        loading.hidden = true;

    }

}


// =====================================
// RENDER HERO
// =====================================

function renderHero() {

    const heroTitle = document.getElementById("hero-title");
    const heroDescription = document.getElementById("hero-description");
    const heroBanner = document.getElementById("hero-banner");

    if (allMedia.length === 0) {

        heroTitle.textContent = "Explore FlipPlay";
        heroDescription.textContent =
            "Discover movies, anime, and more.";

        return;

    }

    const featured = allMedia[0];

    heroTitle.textContent = featured.title;

    heroDescription.textContent =
        `${featured.genre || "Media"} • ${featured.year || "-"}`;

    if (featured.thumbnail_url) {

        heroBanner.style.backgroundImage =
            `linear-gradient(rgba(0,0,0,.65), rgba(0,0,0,.65)), url("${featured.thumbnail_url}")`;

        heroBanner.style.backgroundSize = "cover";
        heroBanner.style.backgroundPosition = "center";

    }

}


// =====================================
// RENDER CATEGORIES
// =====================================

function renderCategories() {

    const categoriesElement =
        document.getElementById("categories");

    categoriesElement.innerHTML = "";

    const genres = [
        ...new Set(
            allMedia
                .map(media => media.genre)
                .filter(Boolean)
        )
    ];

    const allButton = document.createElement("button");

    allButton.textContent = "All";
    allButton.className = "category-btn active";

    allButton.addEventListener("click", () => {

        selectedGenre = "All";

        updateCategoryActive();

        renderMedia(allMedia);

    });

    categoriesElement.appendChild(allButton);

    genres.forEach(genre => {

        const button = document.createElement("button");

        button.textContent = genre;
        button.className = "category-btn";

        button.addEventListener("click", () => {

            selectedGenre = genre;

            updateCategoryActive();

            const filtered = allMedia.filter(
                media => media.genre === genre
            );

            renderMedia(filtered);

        });

        categoriesElement.appendChild(button);

    });

}


// =====================================
// UPDATE CATEGORY ACTIVE
// =====================================

function updateCategoryActive() {

    const buttons = document.querySelectorAll(".category-btn");

    buttons.forEach(button => {

        button.classList.toggle(
            "active",
            button.textContent === selectedGenre
        );

    });

}


// =====================================
// RENDER MEDIA
// =====================================

function renderMedia(mediaList) {

    const mediaGrid =
        document.getElementById("media-grid");

    mediaGrid.innerHTML = "";

    if (mediaList.length === 0) {

        mediaGrid.innerHTML =
            "<p>Media tidak ditemukan.</p>";

        return;

    }

    mediaList.forEach(media => {

        const card = document.createElement("article");

        card.className = "media-card";

        // THUMBNAIL
        if (media.thumbnail_url) {

            const image = document.createElement("img");

            image.src = media.thumbnail_url;
            image.alt = media.title || "Media thumbnail";

            image.loading = "lazy";

            card.appendChild(image);

        } else {

            const placeholder = document.createElement("div");

            placeholder.className = "media-placeholder";
            placeholder.textContent = "No Image";

            card.appendChild(placeholder);

        }

        // TITLE
        const title = document.createElement("h3");

        title.textContent = media.title || "Untitled";

        // INFO
        const info = document.createElement("p");

        info.textContent =
            `${media.genre || "-"} • ${media.year || "-"}`;

        // TYPE
        const type = document.createElement("span");

        type.textContent = media.type || "Media";

        // APPEND ELEMENTS
        card.append(
            title,
            info,
            type
        );

        // =================================
        // OPEN DETAIL PAGE
        // =================================

        card.style.cursor = "pointer";

        card.setAttribute("role", "link");
        card.setAttribute("tabindex", "0");

        card.addEventListener("click", () => {

            window.location.href =
                `detail.html?id=${encodeURIComponent(media.id)}`;

        });

        card.addEventListener("keydown", event => {

            if (
                event.key === "Enter" ||
                event.key === " "
            ) {

                event.preventDefault();

                window.location.href =
                    `detail.html?id=${encodeURIComponent(media.id)}`;

            }

        });

        mediaGrid.appendChild(card);

    });

}


// =====================================
// SEARCH MEDIA
// =====================================

const searchInput =
    document.getElementById("search-input");

searchInput.addEventListener("input", event => {

    const keyword = event.target.value
        .toLowerCase()
        .trim();

    let filtered = allMedia.filter(media =>
        (media.title || "")
            .toLowerCase()
            .includes(keyword)
    );

    if (selectedGenre !== "All") {

        filtered = filtered.filter(
            media => media.genre === selectedGenre
        );

    }

    renderMedia(filtered);

});


// =====================================
// INITIALIZATION
// =====================================

updateNavigation();

loadMedia();
