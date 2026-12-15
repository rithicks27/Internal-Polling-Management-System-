
const API_URL = "http://localhost:5000/api"; // Change to your Render backend URL when deploying.

const token = localStorage.getItem("token");
const user = JSON.parse(localStorage.getItem("user") || "null");

// Check whether the user is logged in as ADMIN
if (!token || !user) {
    window.location.href = "../index.html";
} else if (user.role !== "ADMIN") {
    window.location.href = "user-dashboard.html";
}


// Display admin name
if (user && user.role === "ADMIN") {
    document.getElementById("adminName").textContent =
        "Welcome, " + user.name;
}


// Logout function
function logout() {
    localStorage.removeItem("token");
    localStorage.removeItem("user");

    window.location.href = "../index.html";
}


// Add another poll option
function addOption() {

    const container = document.getElementById("optionsContainer");

    const optionCount =
        container.querySelectorAll(".poll-option").length + 1;

    const input = document.createElement("input");

    input.type = "text";
    input.className = "form-control mb-2 poll-option";
    input.placeholder = "Option " + optionCount;
    input.required = true;

    container.appendChild(input);
}


// Create a new poll
document.getElementById("createPollForm").addEventListener(
    "submit",
    async function (event) {

        event.preventDefault();

        const title = document.getElementById("pollTitle").value.trim();

        const description =
            document.getElementById("pollDescription").value.trim();

        const options = Array.from(
            document.querySelectorAll(".poll-option")
        )
        .map(input => input.value.trim())
        .filter(option => option !== "");

        const message = document.getElementById("createPollMessage");

        if (options.length < 2) {
            message.textContent = "Enter at least two poll options.";
            message.className = "text-danger mt-3";
            return;
        }

        if (new Set(options.map(option => option.toLowerCase())).size !== options.length) {
            message.textContent = "Poll options must be different.";
            message.className = "text-danger mt-3";
            return;
        }

        try {

            const response = await fetch(`${API_URL}/polls`, {

                method: "POST",

                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${token}`
                },

                body: JSON.stringify({
                    title,
                    description,
                    options
                })

            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Unable to create poll.");
            }

            message.textContent = "Poll created successfully!";
            message.className = "text-success mt-3";

            document.getElementById("createPollForm").reset();

            // Restore the first two option fields
            document.getElementById("optionsContainer").innerHTML = `
                <input type="text"
                    class="form-control mb-2 poll-option"
                    placeholder="Option 1" required>

                <input type="text"
                    class="form-control mb-2 poll-option"
                    placeholder="Option 2" required>
            `;

            loadPolls();

        } catch (error) {

            message.textContent = error.message;
            message.className = "text-danger mt-3";

        }

    }
);


// Load all polls
async function loadPolls() {

    const pollList = document.getElementById("adminPollList");

    pollList.innerHTML = `
        <p class="text-muted">Loading polls...</p>
    `;

    try {

        const response = await fetch(`${API_URL}/polls`, {

            headers: {
                "Authorization": `Bearer ${token}`
            }

        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Unable to load polls.");
        }

        const polls = Array.isArray(data) ? data : data.polls;

        if (!Array.isArray(polls)) {
            throw new Error("Unexpected poll data format.");
        }

        // Update dashboard counts
        const active = polls.filter(poll => poll.status === "ACTIVE").length;
        const closed = polls.filter(poll => poll.status === "CLOSED").length;

        document.getElementById("totalPolls").textContent = polls.length;
        document.getElementById("activePolls").textContent = active;
        document.getElementById("closedPolls").textContent = closed;

        if (polls.length === 0) {

            pollList.innerHTML = `
                <p class="text-center text-muted">
                    No polls have been created yet.
                </p>
            `;

            return;
        }

        pollList.innerHTML = polls.map(poll => `

            <div class="card border rounded-3 mb-3">

                <div class="card-body">

                    <div class="d-flex justify-content-between align-items-start">

                        <div>
                            <h5 class="fw-bold">
                                ${escapeHTML(poll.title)}
                            </h5>

                            <p class="text-muted">
                                ${escapeHTML(poll.description || "")}
                            </p>
                        </div>

                        <span class="badge ${
                            poll.status === "ACTIVE"
                            ? "bg-success"
                            : "bg-secondary"
                        }">
                            ${escapeHTML(poll.status || "UNKNOWN")}
                        </span>

                    </div>

                    <p class="fw-semibold mb-2">Poll Options:</p>

                    <ul>
                        ${(poll.options || []).map(option => `
                            <li>
                                ${escapeHTML(
                                    typeof option === "string"
                                    ? option
                                    : option.text || option.optionText || option.name || ""
                                )}
                            </li>
                        `).join("")}
                    </ul>

                    <div class="d-flex gap-2 flex-wrap">

                        <button
                            class="btn btn-sm ${
                                poll.status === "ACTIVE"
                                ? "btn-warning"
                                : "btn-success"
                            }"
                            onclick="changePollStatus('${poll._id}', '${
                                poll.status === "ACTIVE" ? "CLOSED" : "ACTIVE"
                            }')"
                        >
                            ${poll.status === "ACTIVE" ? "Close Poll" : "Activate Poll"}
                        </button>

                        <button
                            class="btn btn-sm btn-outline-primary"
                            onclick="viewResults('${poll._id}')"
                        >
                            View Results
                        </button>

                    </div>

                </div>

            </div>

        `).join("");

    } catch (error) {

        pollList.innerHTML = `
            <p class="text-danger">${escapeHTML(error.message)}</p>
        `;

    }
}


// Activate or close a poll
async function changePollStatus(pollId, status) {

    try {

        const response = await fetch(
            `${API_URL}/polls/${pollId}/status`,
            {
                method: "PATCH",

                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${token}`
                },

                body: JSON.stringify({ status })
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Unable to update poll status.");
        }

        document.getElementById("adminMessage").textContent =
            data.message || "Poll status updated successfully.";

        document.getElementById("adminMessage").className =
            "text-success mt-3";

        loadPolls();

    } catch (error) {

        document.getElementById("adminMessage").textContent =
            error.message;

        document.getElementById("adminMessage").className =
            "text-danger mt-3";

    }
}


// View poll results
async function viewResults(pollId) {

    try {

        const response = await fetch(
            `${API_URL}/polls/${pollId}/results`,
            {
                headers: {
                    "Authorization": `Bearer ${token}`
                }
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Unable to load results.");
        }

        const results = Array.isArray(data) ? data : data.results;

        if (!Array.isArray(results)) {
            throw new Error("Unexpected results format.");
        }

        const resultText = results.map(item => {
            const optionName = typeof item.option === "string"
                ? item.option
                : item.option?.text || item.option?.optionText || "Option";

            return `${optionName}: ${item.votes ?? item.voteCount ?? 0} votes`;
        }).join("\n");

        alert("Poll Results:\n\n" + (resultText || "No results available."));

    } catch (error) {

        alert(error.message);

    }
}


// Prevent HTML injection in displayed text
function escapeHTML(value) {

    return String(value).replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[character]);

}


// Load polls when page opens
if (token && user && user.role === "ADMIN") {
    loadPolls();
}
