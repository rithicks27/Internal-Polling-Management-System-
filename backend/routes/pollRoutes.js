
const express = require("express");
const router = express.Router();

const {
    createPoll,
    getAllPolls,
    getActivePolls,
    getPollResults
} = require("../controllers/pollController");

const {
    authMiddleware,
    authorizeAdmin
} = require("../middleware/authMiddleware");

// Admin creates poll
router.post("/", authMiddleware, authorizeAdmin, createPoll);

// Admin views all polls
router.get("/", authMiddleware, authorizeAdmin, getAllPolls);

// User views active polls
router.get("/active", authMiddleware, getActivePolls);

// Admin views poll results
router.get("/:id/results", authMiddleware, authorizeAdmin, getPollResults);

module.exports = router;
