
const express = require("express");
const cors = require("cors");
require("dotenv").config();

// Import MongoDB connection
const connectDB = require("./config/db");

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Test API
app.get("/", (req, res) => {
    res.send("Internal Polling Management System Server is Running!");
});

// Start server after MongoDB connection
const startServer = async () => {
    try {
        await connectDB();

        const PORT = process.env.PORT || 5000;

        app.listen(PORT, () => {
            console.log(`Server running on http://localhost:${PORT}`);
        });

    } catch (error) {
        console.log("Server failed to start:", error.message);
    }
};

startServer();
