
const Poll = require("../models/poll");
const Vote = require("../models/vote");

// ======================================
// CREATE POLL (ADMIN)
// ======================================
exports.createPoll = async (req, res) => {
    try {
        const { title, description, options } = req.body;

        if (!title || !options || options.length < 2) {
            return res.status(400).json({
                message: "Please provide a title and at least two options"
            });
        }

        const poll = await Poll.create({
            title,
            description,
            options: options.map(option => ({
                text: typeof option === "string"
                    ? option.trim()
                    : option.text.trim()
            })),
            createdBy: req.user.id
        });

        res.status(201).json({
            message: "Poll created successfully",
            poll
        });

    } catch (error) {
        console.error("CREATE POLL ERROR:", error);

        res.status(500).json({
            message: "Failed to create poll"
        });
    }
};


// ======================================
// GET ALL POLLS (ADMIN)
// ======================================
exports.getAllPolls = async (req, res) => {
    try {
        const polls = await Poll.find()
            .sort({ createdAt: -1 });

        res.status(200).json({
            message: "Polls retrieved successfully",
            polls
        });

    } catch (error) {
        console.error("GET POLLS ERROR:", error);

        res.status(500).json({
            message: "Failed to retrieve polls"
        });
    }
};


// ======================================
// GET ACTIVE POLLS (USER)
// ======================================
exports.getActivePolls = async (req, res) => {
    try {
        const polls = await Poll.find({
            status: "ACTIVE"
        }).sort({ createdAt: -1 });

        res.status(200).json({
            message: "Active polls retrieved successfully",
            polls
        });

    } catch (error) {
        console.error("GET ACTIVE POLLS ERROR:", error);

        res.status(500).json({
            message: "Failed to retrieve active polls"
        });
    }
};


// ======================================
// GET POLL RESULTS (ADMIN)
// ======================================
exports.getPollResults = async (req, res) => {
    try {
        const { id } = req.params;

        // Find poll
        const poll = await Poll.findById(id);

        if (!poll) {
            return res.status(404).json({
                message: "Poll not found"
            });
        }

        // Count votes for each option
        const results = await Promise.all(
            poll.options.map(async (option) => {
                const voteCount = await Vote.countDocuments({
                    pollId: poll._id,
                    optionId: option._id
                });

                return {
                    optionId: option._id,
                    option: option.text,
                    votes: voteCount
                };
            })
        );

        // Calculate total votes
        const totalVotes = results.reduce(
            (total, item) => total + item.votes,
            0
        );

        // Calculate percentage
        const finalResults = results.map(item => ({
            ...item,
            percentage: totalVotes === 0
                ? 0
                : Number(
                    ((item.votes / totalVotes) * 100).toFixed(2)
                )
        }));

        res.status(200).json({
            message: "Poll results retrieved successfully",
            poll: poll.title,
            totalVotes,
            results: finalResults
        });

    } catch (error) {
        console.error("GET POLL RESULTS ERROR:", error);

        res.status(500).json({
            message: "Failed to retrieve poll results",
            error: error.message
        });
    }
};
