
const mongoose = require("mongoose");

// Poll option schema
const optionSchema = new mongoose.Schema({
    text: {
        type: String,
        required: true,
        trim: true
    }
});

// Main poll schema
const pollSchema = new mongoose.Schema({

    title: {
        type: String,
        required: true,
        trim: true
    },

    description: {
        type: String,
        default: ""
    },

    options: {
        type: [optionSchema],
        validate: {
            validator: function(options) {
                return options.length >= 2;
            },
            message: "A poll must have at least two options"
        }
    },

    status: {
        type: String,
        enum: ["ACTIVE", "CLOSED"],
        default: "ACTIVE"
    },

    createdBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    }

}, {
    timestamps: true
});

// Create Poll model
const Poll = mongoose.model("Poll", pollSchema);

module.exports = Poll;
