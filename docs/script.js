const API_URL = "http://localhost:5000/api/auth";

let selectedRole = null;

function hideAllSections() {
    ["home", "about", "roleSelection", "login", "register"].forEach(id => {
        const section = document.getElementById(id);
        if (section) section.style.display = "none";
    });
}

function showHome() {
    hideAllSections();
    const section = document.getElementById("home");
    if (section) section.style.display = "block";
}

function showAbout() {
    hideAllSections();
    const section = document.getElementById("about");
    if (section) section.style.display = "block";
}

function showRoleSelection() {
    hideAllSections();
    const section = document.getElementById("roleSelection");
    if (section) section.style.display = "block";
}

function selectLoginRole(role) {
    if (!["ADMIN", "USER"].includes(role)) return;

    selectedRole = role;
    hideAllSections();

    const loginSection = document.getElementById("login");
    if (loginSection) loginSection.style.display = "block";

    const title = document.getElementById("loginTitle");
    if (title) title.textContent = role === "ADMIN" ? "Admin Login" : "Student Login";

    const message = document.getElementById("loginMessage");
    if (message) message.textContent = "";

    const form = document.getElementById("loginForm");
    if (form) form.reset();
}

function backToRoleSelection() {
    selectedRole = null;
    showRoleSelection();
}

function showLogin() {
    // Default login entry point: ask the user to choose a role first.
    showRoleSelection();
}

function showRegister() {
    hideAllSections();
    const section = document.getElementById("register");
    if (section) section.style.display = "block";
}

const registerForm = document.getElementById("registerForm");
if (registerForm) {
    registerForm.addEventListener("submit", async function (event) {
        event.preventDefault();

        const name = document.getElementById("registerName").value.trim();
        const email = document.getElementById("registerEmail").value.trim();
        const password = document.getElementById("registerPassword").value;
        const confirmPassword = document.getElementById("confirmPassword").value;
        const message = document.getElementById("registerMessage");

        if (password !== confirmPassword) {
            message.textContent = "Passwords do not match!";
            message.style.color = "red";
            return;
        }

        try {
            const response = await fetch(`${API_URL}/register`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ name, email, password })
            });

            const data = await response.json();
            message.textContent = data.message || "Registration request completed.";
            message.style.color = response.ok ? "green" : "red";

            if (response.ok) {
                registerForm.reset();
                setTimeout(showRoleSelection, 1200);
            }
        } catch (error) {
            message.textContent = "Unable to connect to server.";
            message.style.color = "red";
        }
    });
}

const loginForm = document.getElementById("loginForm");
if (loginForm) {
    loginForm.addEventListener("submit", async function (event) {
        event.preventDefault();

        const email = document.getElementById("loginEmail").value.trim();
        const password = document.getElementById("loginPassword").value;
        const message = document.getElementById("loginMessage");

        if (!selectedRole) {
            message.textContent = "Please select Admin Login or Student Login first.";
            message.style.color = "red";
            return;
        }

        try {
            const response = await fetch(`${API_URL}/login`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email, password })
            });

            const data = await response.json();

            if (!response.ok) {
                message.textContent = data.message || "Login failed.";
                message.style.color = "red";
                return;
            }

            if (!data.user || data.user.role !== selectedRole) {
                message.textContent = `This account is not registered for ${selectedRole === "ADMIN" ? "Admin" : "Student"} login.`;
                message.style.color = "red";
                return;
            }

            localStorage.setItem("token", data.token);
            localStorage.setItem("user", JSON.stringify(data.user));

            message.textContent = "Login successful!";
            message.style.color = "green";

            window.location.href = data.user.role === "ADMIN"
                ? "docs/admin-dashboard.html"
                : "docs/user-dashboard.html";
        } catch (error) {
            message.textContent = "Unable to connect to server.";
            message.style.color = "red";
        }
    });
}
