
const API_URL = "http://localhost:5000/api/auth";

// Selected login role
let selectedRole = "";


// ======================================
// HIDE ALL SECTIONS
// ======================================
function hideAllSections() {

    document.getElementById("home").style.display = "none";
    document.getElementById("about").style.display = "none";
    document.getElementById("roleSelection").style.display = "none";
    document.getElementById("login").style.display = "none";
    document.getElementById("register").style.display = "none";

}


// ======================================
// SHOW HOME
// ======================================
function showHome() {

    hideAllSections();

    document.getElementById("home").style.display = "block";

}


// ======================================
// SHOW ABOUT
// ======================================
function showAbout() {

    hideAllSections();

    document.getElementById("about").style.display = "block";

}


// ======================================
// SHOW ROLE SELECTION
// ======================================
function showRoleSelection() {

    hideAllSections();

    document.getElementById("roleSelection").style.display = "block";

}


// ======================================
// SHOW LOGIN FORM
// ======================================
function showLogin() {

    showRoleSelection();

}


// ======================================
// SELECT ADMIN OR STUDENT
// ======================================
function selectLoginRole(role) {

    selectedRole = role;

    hideAllSections();

    document.getElementById("login").style.display = "block";

    // Change login heading
    if (role === "ADMIN") {

        document.getElementById("loginTitle").textContent = "Admin Login";

    } else {

        document.getElementById("loginTitle").textContent = "Student Login";

    }

    // Clear previous messages
    document.getElementById("loginMessage").textContent = "";

    // Clear old input values
    document.getElementById("loginForm").reset();

}


// ======================================
// BACK TO ROLE SELECTION
// ======================================
function backToRoleSelection() {

    showRoleSelection();

}


// ======================================
// SHOW REGISTRATION FORM
// ======================================
function showRegister() {

    hideAllSections();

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


    // Check password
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

        message.textContent = data.message || "Registration completed.";

        message.style.color = response.ok ? "green" : "red";


        if (response.ok) {

            document.getElementById("registerForm").reset();

            // Return to login role selection
            setTimeout(function() {

                showRoleSelection();

            }, 1200);

        }


    } catch (error) {

        console.error("Registration Error:", error);

        message.textContent = "Unable to connect to server";

        message.style.color = "red";

    }

});


// ======================================
// USER / ADMIN LOGIN
// ======================================
document.getElementById("loginForm").addEventListener("submit", async function(e) {

    e.preventDefault();

    const email = document.getElementById("loginEmail").value.trim();

    const password = document.getElementById("loginPassword").value;

    const message = document.getElementById("loginMessage");


    // Check role selection
    if (!selectedRole) {

        message.textContent = "Please select Admin or Student first.";

        message.style.color = "red";

        return;

    }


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


        // Check login response
        if (!response.ok) {

            message.textContent = data.message || "Login failed";

            message.style.color = "red";

            return;

        }


        // Check whether selected role matches database role
        if (data.user.role !== selectedRole) {

            message.textContent =
                "Wrong login type! Please select the correct role.";

            message.style.color = "red";

            return;

        }


        // Store JWT token and user details
        localStorage.setItem("token", data.token);

        localStorage.setItem("user", JSON.stringify(data.user));


        message.textContent = "Login successful!";

        message.style.color = "green";


        // Redirect according to role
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
