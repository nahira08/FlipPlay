
// Mengambil token JWT
function getToken() {
    return localStorage.getItem("flipplay_token");
}

// Menghapus sesi pengguna
function clearSession() {
    localStorage.removeItem("flipplay_token");
    localStorage.removeItem("flipplay_user");
    localStorage.removeItem("flipplay_role");
}

// Fungsi request API terpusat
async function apiFetch(endpoint, options = {}) {

    const token = getToken();

    const headers = {
        Accept: "application/json",
        ...options.headers,
    };

    if (token) {
        headers.Authorization = `Bearer ${token}`;
    }

    if (
        options.body &&
        !(options.body instanceof FormData)
    ) {
        headers["Content-Type"] = "application/json";
    }

    let response;

    try {
        response = await fetch(`${API_BASE_URL}${endpoint}`, {
            ...options,
            headers,
        });
    } catch (error) {
        throw new Error(
            "Tidak dapat terhubung ke server. Pastikan backend berjalan."
        );
    }

    const data = await response.json().catch(() => ({}));

    // Token tidak valid atau kedaluwarsa
    if (
        response.status === 401 &&
        endpoint !== "/auth/login" &&
        endpoint !== "/auth/register"
    ) {
        clearSession();

        sessionStorage.setItem(
            "auth_message",
            "Sesi berakhir. Silakan login kembali."
        );

        window.location.href = "login.html";
    }

    // Menangani seluruh error API
    if (!response.ok) {
        const error = new Error(
            response.status === 403
                ? "Anda tidak memiliki izin untuk mengakses fitur ini."
                : data.message || `HTTP ${response.status}`
        );

        error.status = response.status;
        error.errors = data.errors || {};

        throw error;
    }

    return {
        data,
        status: response.status,
    };
}
