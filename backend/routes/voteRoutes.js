
const express = require("express");
const router = express.Router();

const { submitVote } = require("../controllers/voteController");

const { authMiddleware } = require("../middleware/authMiddleware");

// Submit vote (only logged-in users)
router.post("/", authMiddleware, submitVote);

module.exports = router;
