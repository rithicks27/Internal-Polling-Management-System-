
const API_URL = "http://localhost:5000/api"; // Change to your Render backend URL when deploying.

const token = localStorage.getItem("token");
const user = JSON.parse(localStorage.getItem("user") || "null");

// ======================================
// CHECK LOGIN
// ======================================
if (!token || !user) {
    window.location.href = "../index.html";
}

// Display username
if (user) {
    document.getElementById("userName").textContent =
        "Welcome, " + user.name;
}

// ======================================
// LOGOUT
// ======================================
function logout() {
    localStorage.removeItem("token");
    localStorage.removeItem("user");

    window.location.href = "../index.html";
}

// ======================================
// READ API RESPONSE
// ======================================
async function readResponse(response) {
    const text = await response.text();

    let data;

    try {
        data = JSON.parse(text);
    } catch (error) {
        throw new Error(
            "Poll API is not available. Please check the backend routes."
        );
    }

    if (!response.ok) {
        throw new Error(data.message || "Request failed");
    }

    return data;
}

// ======================================
// LOAD AVAILABLE POLLS
// ======================================
async function loadPolls() {

    const pollList = document.getElementById("pollList");

    pollList.innerHTML = `
        <p class="text-muted text-center">Loading polls...</p>
    `;

    try {

        const response = await fetch(`${API_URL}/polls/active`, {   
            method: "GET",
            headers: {
                "Authorization": `Bearer ${token}`
            }
        });

        const data = await readResponse(response);

        const polls = Array.isArray(data) ? data : data.polls;

        if (!Array.isArray(polls)) {
            throw new Error("Invalid poll data received from server");
        }

        const activePolls = polls.filter(
            poll => poll.status === "ACTIVE"
        );

        if (activePolls.length === 0) {

            pollList.innerHTML = `
                <p class="text-center text-muted">
                    No active polls available.
                </p>
            `;

            updateSummary([]);
            return;
        }

        updateSummary(activePolls);

        pollList.innerHTML = activePolls.map(poll => `

            <div class="card border rounded-3 mb-3">

                <div class="card-body">

                    <h5 class="fw-bold">
                        ${escapeHTML(poll.title)}
                    </h5>

                    <p class="text-muted">
                        ${escapeHTML(poll.description || "")}
                    </p>

                    <p class="text-success fw-semibold">
                        Active Poll
                    </p>

                    <div>
                        ${(poll.options || []).map(option => `

                            <div class="form-check mb-2">

                                <input
                                    class="form-check-input"
                                    type="radio"
                                    name="poll-${poll._id}"
                                    value="${escapeHTML(option._id)}"
                                >

                                <label class="form-check-label">
                                    ${escapeHTML(
                                        option.text ||
                                        option.optionText ||
                                        option.name ||
                                        ""
                                    )}
                                </label>

                            </div>

                        `).join("")}
                    </div>

                    <button
                        class="btn btn-primary mt-2"
                        onclick="submitVote('${poll._id}')"
                    >
                        Submit Vote
                    </button>

                </div>

            </div>

        `).join("");

    } catch (error) {

        pollList.innerHTML = `
            <p class="text-danger">
                ${escapeHTML(error.message)}
            </p>
        `;

        console.error("Poll Loading Error:", error);
    }
}

// ======================================
// UPDATE DASHBOARD SUMMARY
// ======================================
function updateSummary(polls) {

    document.getElementById("availablePolls").textContent =
        polls.length;

    // These counts are placeholders until vote-history API is added.
    document.getElementById("votesSubmitted").textContent = "0";

    document.getElementById("pendingPolls").textContent =
        polls.length;
}

// ======================================
// SUBMIT VOTE
// ======================================
async function submitVote(pollId) {

    const selectedOption = document.querySelector(
        `input[name="poll-${pollId}"]:checked`
    );

    const message = document.getElementById("dashboardMessage");

    if (!selectedOption) {
        message.textContent =
            "Please select an option before voting.";

        message.className = "text-danger mt-3";
        return;
    }

    try {

        const response = await fetch(`${API_URL}/votes`, {

            method: "POST",

            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${token}`
            },

            body: JSON.stringify({
                pollId: pollId,
                optionId: selectedOption.value
            })

        });

        const data = await readResponse(response);

        message.textContent =
            data.message || "Vote submitted successfully!";

        message.className = "text-success mt-3";

        await loadPolls();

    } catch (error) {

        message.textContent = error.message;
        message.className = "text-danger mt-3";

        console.error("Voting Error:", error);
    }
}

// ======================================
// PREVENT HTML INJECTION
// ======================================
function escapeHTML(value) {

    return String(value).replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[character]);

}

// ======================================
// LOAD POLLS WHEN PAGE OPENS
// ======================================
if (token && user) {
    loadPolls();
}
