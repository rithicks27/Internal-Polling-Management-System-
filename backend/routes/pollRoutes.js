
const express = require("express");
const router = express.Router();

const {
    createPoll,
    getAllPolls,
    getActivePolls
} = require("../controllers/pollController");

const {
    authMiddleware,
    authorizeAdmin
} = require("../middleware/authMiddleware");

// Admin creates a poll
router.post("/", authMiddleware, authorizeAdmin, createPoll);

// Admin views all polls
router.get("/", authMiddleware, authorizeAdmin, getAllPolls);

// User views active polls
router.get("/active", authMiddleware, getActivePolls);

module.exports = router;
