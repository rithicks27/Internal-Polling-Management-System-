
const Poll = require("../models/poll");

// ======================================
// CREATE POLL (ADMIN)
// ======================================
exports.createPoll = async (req, res) => {
    try {
        const { title, description, options } = req.body;

        // Validate poll details
        if (!title || !options || options.length < 2) {
            return res.status(400).json({
                message: "Please provide a title and at least two options"
            });
        }

        // Create poll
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
// GET ALL POLLS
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
