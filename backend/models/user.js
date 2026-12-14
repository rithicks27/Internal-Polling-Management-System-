
const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({

    // User name
    name: {
        type: String,
        required: true,
        trim: true
    },

    // User email
    email: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true
    },

    // User password (store the hashed password)
    password: {
        type: String,
        required: true
    },

    // User role
    role: {
        type: String,
        enum: ["USER", "ADMIN"],
        default: "USER"
    }

}, {
    timestamps: true
});

// Create User model
const User = mongoose.model("User", userSchema);

module.exports = User;
   