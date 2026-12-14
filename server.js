
const express = require("express");
const cors = require("cors");
require("dotenv").config();

// Import database connection
const connectDB = require("./config/db");

// Import routes
const authRoutes = require("./backend/routes/authRoutes");
const pollRoutes = require("./backend/routes/pollRoutes");
const voteRoutes = require("./backend/routes/voteRoutes");

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Test server
app.get("/", (req, res) => {
    res.send("Internal Polling Management System Server is Running!");
});

// Test authentication route
app.get("/api/auth/test", (req, res) => {
    res.json({
        message: "Authentication routes are connected successfully!"
    });
});

// Authentication routes
app.use("/api/auth", authRoutes);

// Poll routes
app.use("/api/polls", pollRoutes);
app.use("/api/votes", voteRoutes);

// Start server
const startServer = async () => {
    try {
        await connectDB();

        const PORT = process.env.PORT || 5000;

        app.listen(PORT, () => {
            console.log("--------------------------------");
            console.log("MongoDB Connected Successfully!");
            console.log(`Server running on http://localhost:${PORT}`);
            console.log("Authentication routes: /api/auth");
            console.log("Poll routes: /api/polls");
            console.log("--------------------------------");
        });

    } catch (error) {
        console.error("Server failed to start:", error.message);
        process.exit(1);
    }
};

startServer();
