const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({
    username: { type: String, unique: true },
    password: String,
    failed_attempts: { type: Number, default: 0 },
    lock_until: { type: Number, default: null }
});

module.exports = mongoose.model("User", userSchema);