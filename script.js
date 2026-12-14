
const API_URL = "http://localhost:5000/api/auth";

// ======================================
// SHOW LOGIN FORM
// ======================================
function showLogin() {
    document.getElementById("home").style.display = "none";
    document.getElementById("about").style.display = "none";
    document.getElementById("register").style.display = "none";
    document.getElementById("login").style.display = "block";
}

// ======================================
// SHOW REGISTRATION FORM
// ======================================
function showRegister() {
    document.getElementById("home").style.display = "none";
    document.getElementById("about").style.display = "none";
    document.getElementById("login").style.display = "none";
    document.getElementById("register").style.display = "block";
}

// ======================================
// USER REGISTRATION
// ======================================
document.getElementById("registerForm").addEventListener("submit", async function(e) {

    e.preventDefault();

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
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                name,
                email,
                password
            })
        });

        const data = await response.json();

        message.textContent = data.message;
        message.style.color = response.ok ? "green" : "red";

        if (response.ok) {
            document.getElementById("registerForm").reset();

            setTimeout(function() {
                showLogin();
            }, 1200);
        }

    } catch (error) {
        console.error("Registration Error:", error);

        message.textContent = "Unable to connect to server";
        message.style.color = "red";
    }
});

// ======================================
// USER LOGIN
// ======================================
document.getElementById("loginForm").addEventListener("submit", async function(e) {

    e.preventDefault();

    const email = document.getElementById("loginEmail").value.trim();
    const password = document.getElementById("loginPassword").value;

    const message = document.getElementById("loginMessage");

    try {
        const response = await fetch(`${API_URL}/login`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                email,
                password
            })
        });

        const data = await response.json();

        if (!response.ok) {
            message.textContent = data.message || "Login failed";
            message.style.color = "red";
            return;
        }

        // Store JWT token and user details
        localStorage.setItem("token", data.token);
        localStorage.setItem("user", JSON.stringify(data.user));

        message.textContent = "Login successful!";
        message.style.color = "green";

        // Redirect according to user role
        if (data.user.role === "ADMIN") {

            window.location.href = "docs/admin-dashboard.html";

        } else {

            window.location.href = "docs/user-dashboard.html";

        }

    } catch (error) {
        console.error("Login Error:", error);

        message.textContent = "Unable to connect to server";
        message.style.color = "red";
    }
});
