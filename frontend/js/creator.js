
const mediaForm = document.getElementById("media-form");
const thumbnailInput = document.getElementById("thumbnail_path");
const thumbnailPreview = document.getElementById("thumbnail-preview");
const cancelEditBtn = document.getElementById("cancel-edit-btn");

let previewUrl = null;
let editingId = null;
let currentThumbnail = null;
let isSaving = false;


// ========================================
// 1. MESSAGE
// ========================================

function showStudioMessage(message, type = "success") {

    const element = document.getElementById("studio-message");

    element.textContent = message;
    element.className = type;
}

function showFormMessage(message, type = "success") {

    const element = document.getElementById("form-message");

    element.textContent = message;
    element.className = type;
}


// ========================================
// 2. THUMBNAIL PREVIEW
// ========================================

function clearPreview() {

    if (previewUrl) {

        URL.revokeObjectURL(previewUrl);
        previewUrl = null;

    }

    thumbnailPreview.removeAttribute("src");
    thumbnailPreview.hidden = true;
}

thumbnailInput.addEventListener("change", () => {

    clearPreview();

    const file = thumbnailInput.files[0];

    if (file && file.type.startsWith("image/")) {

        previewUrl = URL.createObjectURL(file);

        thumbnailPreview.src = previewUrl;
        thumbnailPreview.hidden = false;

    } else if (currentThumbnail) {

        thumbnailPreview.src = currentThumbnail;
        thumbnailPreview.hidden = false;

    }

});


// ========================================
// 3. GET CREATOR MEDIA
// ========================================

async function loadCreatorMedia() {

    const loading = document.getElementById("loading");
    const errorElement = document.getElementById("fetch-error");
    const grid = document.getElementById("media-grid");

    loading.hidden = false;
    errorElement.textContent = "";
    grid.replaceChildren();

    try {

        let page = 1;
        let lastPage = 1;
        let mediaList = [];

        do {

            const { data } = await apiFetch(
                `/creator/media?page=${page}`
            );

            mediaList.push(...data.data);

            lastPage = data.meta?.last_page || 1;

            page++;

        } while (page <= lastPage);

        document.getElementById(
            "creator-form-panel"
        ).hidden = false;

        if (mediaList.length === 0) {

            grid.textContent = "Belum ada media.";

        } else {

            mediaList.forEach(renderCreatorMedia);

        }

    } catch (error) {

        errorElement.textContent = error.message;

        if (error.status === 403) {

            document.getElementById(
                "creator-form-panel"
            ).hidden = true;

        }

    } finally {

        loading.hidden = true;

    }
}


// ========================================
// 4. RENDER MEDIA CARD
// ========================================

function renderCreatorMedia(media) {

    const card = document.createElement("article");

    card.className = "media-card";

    // Thumbnail
    if (media.thumbnail_url) {

        const image = document.createElement("img");

        image.src = media.thumbnail_url;
        image.alt = media.title;
        image.className = "media-thumbnail";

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

    // Tipe media
    const type = document.createElement("span");

    type.className = "media-type";
    type.textContent = media.type;

    // Tombol Edit
    const editButton = document.createElement("button");

    editButton.className = "edit-btn";
    editButton.textContent = "Edit Media";

    editButton.addEventListener("click", () => {

        editMedia(media);

    });

    // Tombol Delete
    const deleteButton = document.createElement("button");

    deleteButton.className = "delete-btn";
    deleteButton.textContent = "Delete Media";

    deleteButton.addEventListener("click", () => {

        deleteMedia(media.id, media.title, deleteButton);

    });

    const actions = document.createElement("div");

    actions.className = "card-actions";

    actions.append(editButton, deleteButton);

    card.append(title, info, type, actions);

    document.getElementById("media-grid")
        .appendChild(card);
}


// ========================================
// 5. PLACEHOLDER
// ========================================

function createPlaceholder() {

    const placeholder = document.createElement("div");

    placeholder.className = "media-placeholder";
    placeholder.textContent = "🎬";

    return placeholder;
}


// ========================================
// 6. EDIT MEDIA
// ========================================

function editMedia(media) {

    if (isSaving) return;

    clearValidationErrors();
    clearPreview();
    showFormMessage("");

    editingId = media.id;
    currentThumbnail = media.thumbnail_url;

    document.getElementById("title").value = media.title;
    document.getElementById("genre").value = media.genre;
    document.getElementById("year").value = media.year;

    const typeSelect = document.getElementById("type");

    // Menjaga tipe media lama jika belum tersedia di dropdown
    if (!Array.from(typeSelect.options).some(
        option => option.value === media.type
    )) {

        typeSelect.add(new Option(media.type, media.type));

    }

    typeSelect.value = media.type;

    thumbnailInput.value = "";

    // Menampilkan thumbnail lama
    if (currentThumbnail) {

        thumbnailPreview.src = currentThumbnail;
        thumbnailPreview.hidden = false;

    }

    document.getElementById("form-title").textContent =
        `Edit Media — ${media.title}`;

    document.getElementById("submit-btn").textContent =
        "Save Changes";

    cancelEditBtn.hidden = false;

    // Scroll otomatis menuju form
    document.getElementById("creator-form-panel")
        .scrollIntoView({

            behavior: "smooth",
            block: "start",

        });
}


// ========================================
// 7. RESET FORM
// ========================================

function resetMediaForm() {

    editingId = null;
    currentThumbnail = null;

    mediaForm.reset();

    clearPreview();
    clearValidationErrors();

    document.getElementById("form-title").textContent =
        "Add New Media";

    document.getElementById("submit-btn").textContent =
        "+ Add Media";

    cancelEditBtn.hidden = true;
}


// ========================================
// 8. CANCEL EDIT
// ========================================

cancelEditBtn.addEventListener("click", () => {

    if (isSaving) return;

    resetMediaForm();
    showFormMessage("");

});


// ========================================
// 9. ADD AND UPDATE MEDIA
// ========================================

mediaForm.addEventListener("submit", async (event) => {

    event.preventDefault();

    if (isSaving) return;

    clearValidationErrors();
    showFormMessage("");

    isSaving = true;
    cancelEditBtn.disabled = true;

    const isEditing = editingId !== null;

    setLoading(

        true,

        isEditing
            ? "Saving changes..."
            : "Uploading media..."

    );

    const formData = new FormData(mediaForm);

    // Thumbnail bersifat opsional
    if (!thumbnailInput.files.length) {

        formData.delete("thumbnail_path");

    }

    let endpoint = "/creator/media";

    // Update menggunakan Laravel method spoofing
    if (isEditing) {

        endpoint = `/creator/media/${editingId}`;

        formData.append("_method", "PATCH");

    }

    try {

        const { status } = await apiFetch(endpoint, {

            method: "POST",
            body: formData,

        });

        if (status === 201 || status === 200) {

            const message = isEditing

                ? "Media berhasil diperbarui!"
                : "Media berhasil ditambahkan!";

            resetMediaForm();

            showFormMessage(message);

            await loadCreatorMedia();

        }

    } catch (error) {

        if (error.status === 422) {

            showValidationErrors(error.errors);

        } else {

            showFormMessage(error.message, "error");

        }

    } finally {

        isSaving = false;
        cancelEditBtn.disabled = false;

        setLoading(

            false,

            editingId !== null
                ? "Save Changes"
                : "+ Add Media"

        );

    }

});


// ========================================
// 10. DELETE MEDIA
// ========================================

async function deleteMedia(id, title, button) {

    if (isSaving) return;

    const confirmed = confirm(
        `Yakin ingin menghapus "${title}"?`
    );

    if (!confirmed) return;

    button.disabled = true;
    button.textContent = "Deleting...";

    try {

        const { data } = await apiFetch(

            `/creator/media/${id}`, {

                method: "DELETE",

            }

        );

        // Reset form jika media yang diedit dihapus
        if (editingId === id) {

            resetMediaForm();
            showFormMessage("");

        }

        showStudioMessage(

            data.message || "Media berhasil dihapus!"

        );

        await loadCreatorMedia();

    } catch (error) {

        showStudioMessage(error.message, "error");

    } finally {

        button.disabled = false;
        button.textContent = "Delete Media";

    }
}


// ========================================
// 11. LOGOUT
// ========================================

document.getElementById("logout-btn")
    .addEventListener("click", logout);


// ========================================
// 12. ROUTE GUARD
// ========================================

async function initCreator() {

    if (!requireCreator()) return;

    const user = getUser();

    document.getElementById("creator-name").textContent =
        user ? user.name : "Creator";

    document.getElementById("creator-app").hidden = false;

    await loadCreatorMedia();
}

initCreator();
