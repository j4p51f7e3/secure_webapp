const express = require("express");
const session = require("express-session");
const bodyParser = require("body-parser");
const bcrypt = require("bcrypt");
const path = require("path");

const connectDB = require("./config/db");
const User = require("./models/User");

const app = express();
const PORT = 3000;

connectDB();


// ---------------- MIDDLEWARE ----------------
app.use(express.static("public"));
app.use(bodyParser.urlencoded({ extended: false }));

app.use(session({
    secret: "secure_key",
    resave: false,
    saveUninitialized: false,
    cookie: { maxAge: 30 * 60 * 1000 }
}));


// ---------------- ROUTES ----------------

// FIX: Home route (solves Cannot GET /)
app.get("/", (req, res) => {
    res.redirect("/login.html");
});


// LOGIN PAGE
app.get("/login", (req, res) => {
    res.sendFile(path.join(__dirname, "public/login.html"));
});


// REGISTER PAGE
app.get("/register", (req, res) => {
    res.sendFile(path.join(__dirname, "public/register.html"));
});


// ---------------- REGISTER ----------------
app.post("/register", async (req, res) => {

    const { username, password } = req.body;

    if (!username || password.length < 8) {
        return res.send("Invalid input (password must be 8+ chars)");
    }

    try {
        const hashed = await bcrypt.hash(password, 10);

        await User.create({
            username,
            password: hashed
        });

        res.send("Registered successfully. Go to login.");

    } catch (err) {
        res.send("User already exists or DB error");
    }
});


// ---------------- LOGIN ----------------
app.post("/login", async (req, res) => {

    const { username, password } = req.body;

    const user = await User.findOne({ username });

    if (!user) return res.json({ success: false, message: "User not found" });

    const now = Date.now();

    // lock check
    if (user.lock_until && now < user.lock_until) {
        return res.json({ success: false, message: "Account locked. Try later." });
    }

    const match = await bcrypt.compare(password, user.password);

    if (match) {

        user.failed_attempts = 0;
        user.lock_until = null;
        await user.save();

        req.session.user = username;

        return res.json({ success: true });

    }

    // failed login
    user.failed_attempts += 1;

    if (user.failed_attempts >= 5) {
        user.lock_until = now + 15 * 60 * 1000;
    }

    await user.save();

    res.json({
        success: false,
        attempts: user.failed_attempts
    });
});


// ---------------- DASHBOARD ----------------
app.get("/dashboard", (req, res) => {

    if (!req.session.user) {
        return res.redirect("/login.html");
    }

    res.sendFile(path.join(__dirname, "public/dashboard.html"));
});


// ---------------- LOGOUT ----------------
app.get("/logout", (req, res) => {
    req.session.destroy(() => {
        res.redirect("/login.html");
    });
});


// ---------------- START SERVER ----------------
app.listen(PORT, () => {
    console.log(`Server running on http://localhost:3000`);
});