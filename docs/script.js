
const API_URL = "http://localhost:5000/api/auth";

// Show login form
function showLogin() {
    document.getElementById("home").style.display = "none";
    document.getElementById("about").style.display = "none";
    document.getElementById("register").style.display = "none";
    document.getElementById("login").style.display = "block";
}

// Show registration form
function showRegister() {
    document.getElementById("home").style.display = "none";
    document.getElementById("about").style.display = "none";
    document.getElementById("login").style.display = "none";
    document.getElementById("register").style.display = "block";
}


// USER REGISTRATION
document.getElementById("registerForm").addEventListener("submit", async function(e) {

    e.preventDefault();

    const name = document.getElementById("registerName").value;
    const email = document.getElementById("registerEmail").value;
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
            setTimeout(showLogin, 1200);
        }

    } catch (error) {
        message.textContent = "Unable to connect to server";
        message.style.color = "red";
    }
});


// USER LOGIN
document.getElementById("loginForm").addEventListener("submit", async function(e) {

    e.preventDefault();

    const email = document.getElementById("loginEmail").value;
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
            message.textContent = data.message;
            message.style.color = "red";
            return;
        }

        localStorage.setItem("token", data.token);
        localStorage.setItem("user", JSON.stringify(data.user));

        message.textContent = "Login successful!";
        message.style.color = "green";

        if (data.user.role === "ADMIN") {
            window.location.href = "admin-dashboard.html";
        } else {
            window.location.href = "user-dashboard.html";
        }

    } catch (error) {
        message.textContent = "Unable to connect to server";
        message.style.color = "red";
    }
}); 
// 5. GET ALL POLLS
async function getAllPolls() {

    try {
        const response = await fetch(POLL_API_URL);

        const data = await response.json();

        if (!response.ok) {
            console.log("Error:", data.message);
            return;
        }

        console.log("All Polls:", data);

    } catch (error) {
        console.log("Error fetching polls:", error);
    }
}


// 6. SUBMIT VOTE
async function submitVote(pollId, optionId) {

    try {
        const token = localStorage.getItem("token");

        const response = await fetch(VOTE_API_URL, {
            method: "POST",

            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${token}`
            },

            body: JSON.stringify({
                pollId,
                optionId
            })
        });

        const data = await response.json();

        if (!response.ok) {
            console.log("Vote failed:", data.message);
            return;
        }

        console.log("Vote submitted:", data.message);

    } catch (error) {
        console.log("Error submitting vote:", error);
    }
}

