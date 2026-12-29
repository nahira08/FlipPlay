
const collectionGrid = document.getElementById("collection-grid");
const loadingElement = document.getElementById("collection-loading");
const errorElement = document.getElementById("collection-error");
const emptyElement = document.getElementById("empty-message");

// =====================================
// NAVIGATION
// =====================================

function updateCollectionNavigation() {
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
// LOAD COLLECTION
// =====================================

async function loadCollection() {
    if (!isLoggedIn()) {
        loadingElement.hidden = true;
        errorElement.textContent =
            "Silakan login untuk melihat koleksimu.";
        return;
    }

    const user = getUser();

    if (!user?.id) {
        loadingElement.hidden = true;
        errorElement.textContent =
            "Informasi pengguna tidak ditemukan.";
        return;
    }

    loadingElement.hidden = false;
    errorElement.textContent = "";

    try {
        const { data } = await apiFetch(
            `/users/${user.id}/collection`
        );

        const collection = data.data?.collection || [];

        renderCollection(collection);

    } catch (error) {
        errorElement.textContent = error.message;

    } finally {
        loadingElement.hidden = true;
    }
}

// =====================================
// RENDER COLLECTION
// Menggunakan class yang sama dengan Home
// =====================================

function renderCollection(collection) {
    collectionGrid.innerHTML = "";

    if (collection.length === 0) {
        emptyElement.hidden = false;
        return;
    }

    emptyElement.hidden = true;

    collection.forEach(media => {
        const card = document.createElement("article");

        // SAMA DENGAN HOME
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

        // DETAIL BUTTON
        const detailButton = document.createElement("button");

        detailButton.type = "button";
        detailButton.className = "primary-btn";
        detailButton.textContent = "Lihat Detail";

        detailButton.addEventListener("click", () => {
            window.location.href =
                `detail.html?id=${encodeURIComponent(media.id)}`;
        });

        // REMOVE BUTTON
        const removeButton = document.createElement("button");

        removeButton.type = "button";
        removeButton.className = "primary-btn";
        removeButton.textContent = "Hapus dari Koleksi";

        removeButton.addEventListener("click", () => {
            removeFromCollection(media.id, removeButton);
        });

        // APPEND ELEMENTS
        card.append(
            title,
            info,
            type,
            detailButton,
            removeButton
        );

        collectionGrid.appendChild(card);
    });
}

// =====================================
// REMOVE FROM COLLECTION
// =====================================

async function removeFromCollection(mediaId, button) {
    const user = getUser();

    if (!user?.id) {
        errorElement.textContent =
            "Silakan login kembali.";
        return;
    }

    button.disabled = true;

    try {
        await apiFetch(
            `/users/${user.id}/collection/${mediaId}`,
            {
                method: "DELETE"
            }
        );

        await loadCollection();

    } catch (error) {
        errorElement.textContent = error.message;
        button.disabled = false;
    }
}

// =====================================
// INITIALIZATION
// =====================================

updateCollectionNavigation();
loadCollection();
