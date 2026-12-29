
// ===============================
// SESSION
// ===============================

function saveSession(data) {
    localStorage.setItem("flipplay_token", data.token);

    localStorage.setItem(
        "flipplay_user",
        JSON.stringify(data.user)
    );

    localStorage.setItem("flipplay_role", data.user.role);
}

function getUser() {
    return JSON.parse(
        localStorage.getItem("flipplay_user") || "null"
    );
}

function getRole() {
    return localStorage.getItem("flipplay_role");
}

function isLoggedIn() {
    return Boolean(getToken());
}

// ===============================
// ERROR HANDLING
// ===============================

function clearValidationErrors() {
    document.querySelectorAll(".field-error").forEach((element) => {
        element.textContent = "";
    });

    document.querySelectorAll(".invalid").forEach((element) => {
        element.classList.remove("invalid");
    });

    showAuthMessage("");
}

function showValidationErrors(errors) {
    Object.entries(errors).forEach(([field, messages]) => {
        const errorElement = document.getElementById(`${field}-error`);
        const input = document.getElementById(field);

        if (errorElement) {
            errorElement.textContent = messages[0];
        }

        if (input) {
            input.classList.add("invalid");
        }
    });
}

function showAuthMessage(message, type = "error") {
    const element = document.getElementById("auth-message");

    if (element) {
        element.textContent = message;
        element.className = type;
    }
}

function setLoading(isLoading, text) {
    const button = document.getElementById("submit-btn");

    if (button) {
        button.disabled = isLoading;
        button.textContent = text;
    }
}

// ===============================
// LOGIN
// ===============================

const loginForm = document.getElementById("login-form");

if (loginForm) {

    const message = sessionStorage.getItem("auth_message");

    if (message) {
        showAuthMessage(
            message,
            sessionStorage.getItem("auth_message_type") || "error"
        );

        sessionStorage.removeItem("auth_message");
        sessionStorage.removeItem("auth_message_type");
    }

    loginForm.addEventListener("submit", async (event) => {
        event.preventDefault();

        clearValidationErrors();
        setLoading(true, "Memproses login...");

        const payload = {
            email: document.getElementById("email").value,
            password: document.getElementById("password").value,
        };

        try {
            const { data } = await apiFetch("/auth/login", {
                method: "POST",
                body: JSON.stringify(payload),
            });

            saveSession(data);

            window.location.href = "index.html";

        } catch (error) {

            if (error.status === 422) {
                showValidationErrors(error.errors);
            } else {
                showAuthMessage(error.message);
            }

        } finally {
            setLoading(false, "Login");
        }
    });
}

// ===============================
// REGISTER
// ===============================

const registerForm = document.getElementById("register-form");

if (registerForm) {

    registerForm.addEventListener("submit", async (event) => {
        event.preventDefault();

        clearValidationErrors();
        setLoading(true, "Mendaftarkan akun...");

        const payload = {
            name: document.getElementById("name").value,
            email: document.getElementById("email").value,
            password: document.getElementById("password").value,
            password_confirmation: document.getElementById(
                "password_confirmation"
            ).value,
        };

        try {
            const { status } = await apiFetch("/auth/register", {
                method: "POST",
                body: JSON.stringify(payload),
            });

            if (status === 201) {

                sessionStorage.setItem(
                    "auth_message",
                    "Registrasi berhasil. Silakan login."
                );

                sessionStorage.setItem(
                    "auth_message_type",
                    "success"
                );

                window.location.href = "login.html";
            }

        } catch (error) {

            if (error.status === 422) {
                showValidationErrors(error.errors);
            } else {
                showAuthMessage(error.message);
            }

        } finally {
            setLoading(false, "Register");
        }
    });
}

// ===============================
// LOGOUT
// ===============================

async function logout() {
    try {
        await apiFetch("/auth/logout", {
            method: "POST",
        });

    } catch (error) {
        if (error.status !== 401) {
            sessionStorage.setItem(
                "auth_message",
                "Sesi lokal dihapus, tetapi logout server gagal."
            );

            clearSession();
            window.location.href = "login.html";
        }

        return;
    }

    clearSession();

    sessionStorage.setItem(
        "auth_message",
        "Logout berhasil."
    );

    sessionStorage.setItem(
        "auth_message_type",
        "success"
    );

    window.location.href = "login.html";
}

// ===============================
// CREATOR ROUTE GUARD
// ===============================

function requireCreator() {

    if (!isLoggedIn()) {
        sessionStorage.setItem(
            "auth_message",
            "Silakan login terlebih dahulu."
        );

        window.location.href = "login.html";
        return false;
    }

    if (getRole() !== "creator") {
        sessionStorage.setItem(
            "auth_message",
            "Akses Creator Studio hanya untuk creator."
        );

        window.location.href = "login.html";
        return false;
    }

    return true;
}
