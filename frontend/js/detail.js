
const mediaId = new URLSearchParams(window.location.search).get("id");

const loadingElement = document.getElementById("loading");
const errorElement = document.getElementById("detail-error");
const detailContent = document.getElementById("detail-content");
const collectionButton = document.getElementById("collection-btn");
const messageElement = document.getElementById("detail-message");

let currentMedia = null;
let isInCollection = false;

function updateDetailNavigation() {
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

function showMessage(message, type = "info") {
    messageElement.textContent = message;
    messageElement.style.color =
        type === "error" ? "red" :
        type === "success" ? "green" : "inherit";
}

async function loadMediaDetail() {
    if (!mediaId) {
        loadingElement.hidden = true;
        errorElement.textContent = "ID media tidak ditemukan.";
        return;
    }

    try {
        const { data } = await apiFetch(`/media/${mediaId}`);
        currentMedia = data.data;

        if (!currentMedia) {
            throw new Error("Data media tidak ditemukan.");
        }

        document.getElementById("media-title").textContent =
            currentMedia.title || "Tanpa Judul";

        document.getElementById("media-genre").textContent =
            `Genre: ${currentMedia.genre || "-"}`;

        document.getElementById("media-year").textContent =
            `Tahun: ${currentMedia.year || "-"}`;

        document.getElementById("media-type").textContent =
            `Jenis: ${currentMedia.type || "-"}`;

        const thumbnail = document.getElementById("media-thumbnail");

        if (currentMedia.thumbnail_url) {
            thumbnail.src = currentMedia.thumbnail_url;
        } else {
            thumbnail.alt = "Poster tidak tersedia";
        }

        detailContent.hidden = false;
        loadingElement.hidden = true;

        await checkCollection();

    } catch (error) {
        loadingElement.hidden = true;
        errorElement.textContent = error.message;
    }
}

async function checkCollection() {
    if (!isLoggedIn()) {
        collectionButton.textContent = "♡ Login untuk Menambahkan";
        return;
    }

    const user = getUser();

    if (!user?.id) {
        showMessage("Informasi pengguna tidak ditemukan.", "error");
        collectionButton.disabled = true;
        return;
    }

    try {
        const { data } = await apiFetch(`/users/${user.id}/collection`);

        const collection = data.data?.collection || [];

        isInCollection = collection.some(
            (media) => Number(media.id) === Number(mediaId)
        );

        updateCollectionButton();

    } catch (error) {
        showMessage(error.message, "error");
    }
}

function updateCollectionButton() {
    collectionButton.textContent = isInCollection
        ? "✓ Sudah di Koleksi"
        : "♡ Tambahkan ke Koleksi";
}

collectionButton.addEventListener("click", async () => {
    if (!isLoggedIn()) {
        window.location.href = "login.html";
        return;
    }

    const user = getUser();

    if (!user?.id) {
        showMessage("Informasi pengguna tidak ditemukan.", "error");
        return;
    }

    collectionButton.disabled = true;

    try {
        if (isInCollection) {
            await apiFetch(
                `/users/${user.id}/collection/${mediaId}`,
                { method: "DELETE" }
            );

            isInCollection = false;
            showMessage("Media berhasil dihapus dari koleksi.", "success");

        } else {
            await apiFetch(`/users/${user.id}/collection`, {
                method: "POST",
                body: JSON.stringify({
                    media_id: Number(mediaId)
                })
            });

            isInCollection = true;
            showMessage("Media berhasil ditambahkan ke koleksi.", "success");
        }

        updateCollectionButton();

    } catch (error) {
        showMessage(error.message, "error");
    } finally {
        collectionButton.disabled = false;
    }
});

updateDetailNavigation();
loadMediaDetail();
