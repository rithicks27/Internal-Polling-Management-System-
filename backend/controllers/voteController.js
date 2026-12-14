
const Vote = require("../models/vote");
const Poll = require("../models/poll");

// ======================================
// SUBMIT VOTE (USER)
// ======================================
exports.submitVote = async (req, res) => {
    try {

        const { pollId, optionId } = req.body;
        const userId = req.user.id;

        // Check required fields
        if (!pollId || !optionId) {
            return res.status(400).json({
                message: "Please select a poll and an option"
            });
        }

        // Find poll
        const poll = await Poll.findById(pollId);

        if (!poll) {
            return res.status(404).json({
                message: "Poll not found"
            });
        }

        // Check poll status
        if (poll.status !== "ACTIVE") {
            return res.status(400).json({
                message: "This poll is closed"
            });
        }

        // Check whether selected option belongs to this poll
        const selectedOption = poll.options.id(optionId);

        if (!selectedOption) {
            return res.status(400).json({
                message: "Invalid voting option"
            });
        }

        // Check whether user already voted
        const existingVote = await Vote.findOne({
            pollId,
            userId
        });

        if (existingVote) {
            return res.status(400).json({
                message: "You have already voted in this poll"
            });
        }

        // Save vote
        await Vote.create({
            pollId,
            userId,
            optionId
        });

        res.status(201).json({
            message: "Vote submitted successfully!"
        });

    } catch (error) {

        // Handle duplicate vote (unique database index)
        if (error.code === 11000) {
            return res.status(400).json({
                message: "You have already voted in this poll"
            });
        }

        console.error("SUBMIT VOTE ERROR:", error);

        res.status(500).json({
            message: "Failed to submit vote"
        });
    }
};
